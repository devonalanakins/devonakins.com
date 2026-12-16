import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { Raycaster, Vector3 } from 'three'
import { places, notes } from '../content/catalog.mjs'
import { building } from '../world/buildings.js'
import { plaza } from '../world/landscape.js'
import {
  at,
  distance,
  doorRadius,
  flight,
  local,
  move,
  norm,
  sites,
  spawn,
  stairs,
  surface,
  zone,
} from '../world/layout.js'

const epsilon = 1e-6
const close = (a, b) =>
  assert.ok(Math.abs(a - b) < epsilon, a + ' should approach ' + b)
const markup = (key) => readFileSync('dist/' + key, 'utf8')
test('world links, standard routes and the six buildings use one catalog', () => {
  const { document } = parseHTML(markup('campus/index.html'))
  const ids = sites.map((s) => s.id).sort()
  assert.deepEqual(ids, Object.keys(places).sort())
  assert.deepEqual(
    [...document.querySelectorAll('#beacons a')]
      .map((n) => n.dataset.place)
      .sort(),
    ids,
  )
  for (const id of ids) {
    const a = document.querySelector('[data-place="' + id + '"]')
    assert.equal(a.getAttribute('href'), '/' + id + '/')
    assert.ok(a.textContent.includes(places[id][0]))
    for (const key of places[id][3]) {
      assert.ok(notes[key] && statSync('dist/' + key + '/index.html').size > 0)
    }
  }
  assert.ok(document.querySelector('#world[hidden]'))
  assert.ok(document.querySelector('.map-window:not([hidden])'))
  for (const f of [
    'world.js',
    'start.js',
    'assets/sky.webp',
    'assets/three-license.txt',
  ])
    assert.ok(statSync('dist/' + f).size > 0)
  assert.ok(!markup('academy/index.html').includes('world.js'))
  assert.ok(statSync('dist/world.js').size < 650000)
})

test('walking all six paths reaches each doorstep, respects railings and returns to the plaza', () => {
  for (const site of sites) {
    let p = { ...spawn(), x: 0, z: 0 }
    const d = at(site, 0.25)
    for (let i = 0; i < 162; i++) {
      p = move(p, d.x, d.z)
      assert.ok(zone(p))
      if (i > 80) assert.equal(zone(p), site)
      assert.ok(surface(p) >= 0 && surface(p) <= stairs)
    }
    close(surface(p), stairs)
    assert.ok(local(site, p.x, p.z).along > 37.75)
    assert.ok(local(site, p.x, p.z).along < doorRadius)
    const sideways = at(site, 0, 0.75)
    for (let i = 0; i < 12; i++) p = move(p, sideways.x, sideways.z)
    assert.ok(Math.abs(local(site, p.x, p.z).side) <= 2.3)
    for (let i = 0; i < 144; i++) p = move(p, -d.x, -d.z)
    assert.equal(zone(p), 'plaza')
  }
})

test('cinematic approaches stay on the routes, clear stairs and open doors before crossing', () => {
  const starts = [
    spawn(),
    ...sites.flatMap((site) =>
      [23, 34, 37.9].map((r, i) => {
        const p = at(site, r, [3.99, -3.8, 1.99][i])
        return {
          ...p,
          yaw: site.angle + 2.12,
          pitch: -0.22,
          y: surface(p) + 2.12,
        }
      }),
    ),
  ]
  for (const site of sites)
    for (const start of starts)
      for (const portrait of [false, true]) {
        const path = flight(start, site, portrait)
        let prev = start
        for (let i = 0; i <= 160; i++) {
          const p = path.sample(i / 160)
          assert.ok(Object.values(p).every(Number.isFinite))
          const a = local(site, p.x, p.z)
          if (i === 0) {
            close(distance(p, start), 0)
            close(p.door, 0)
            close(p.yaw, start.yaw)
          }
          if (a.along < 38.14)
            assert.ok(zone(p), site.id + ' ' + JSON.stringify(p))
          if (a.along >= 38.7) {
            assert.ok(Math.abs(a.side) < 1.65 && p.door > 0.95)
            assert.ok(p.y < 7.25 && p.y > stairs + 0.35)
          }
          assert.ok(p.y > surface(p) + 0.65)
          assert.ok(Math.abs(norm(p.yaw - prev.yaw)) < 0.23)
          prev = p
        }
        close(distance(prev, at(site, 42.2)), 0)
        close(prev.inside, 1)
        close(prev.door, 1)
        close(norm(prev.yaw - site.angle), portrait ? 0 : -0.29)
      }
})

test('actual meshes leave a clear path through each open door and to every exhibit', () => {
  for (const site of sites) {
    const hall = building(site)
    const forward = new Vector3(Math.sin(site.angle), 0, -Math.cos(site.angle))
    function obstruction(r, far, side) {
      const p = at(site, r, side)
      const ray = new Raycaster(new Vector3(p.x, 4.52, p.z), forward, 0, far)
      hall.group.updateMatrixWorld(true)
      return ray
        .intersectObject(hall.group, true)
        .filter(
          (hit) =>
            hit.object !== hall.hit &&
            !hit.object.material.transparent &&
            !hall.exhibit.children.includes(hit.object),
        )
    }
    for (const side of [-0.85, 0.85])
      assert.ok(
        obstruction(36, 5, side).length > 0,
        site.id + ' should have closed doors',
      )
    hall.open(1)
    for (const side of [-0.85, 0, 0.85])
      assert.equal(
        obstruction(36, 11.9, side).length,
        0,
        site.id + ' obstructed',
      )
    assert.ok(hall.exhibit.children.length > 0)
  }
})

test('procedural scene has finite indexed geometry with bounded mesh and triangle counts', () => {
  let count = 0,
    triangles = 0
  for (const group of [plaza(), ...sites.map((s) => building(s).group)]) {
    group.traverse((o) => {
      if (!o.isMesh) return
      ++count
      const g = o.geometry
      for (const attr of Object.values(g.attributes))
        assert.ok(attr.array.every(Number.isFinite))
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
      triangles += g.index.count / 3
    })
  }
  assert.ok(count < 85 && triangles < 190000)
})
