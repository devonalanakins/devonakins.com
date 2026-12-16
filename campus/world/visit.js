import * as T from 'three'
import { places, notes } from '../content/catalog.mjs'
import {
  sites,
  spawn,
  at,
  move,
  zone,
  flight,
  surface,
  clamp,
  local,
} from './layout.js'
import { building } from './buildings.js'
import { firmament, plaza, courtyard } from './landscape.js'

const $ = (s) => document.querySelector(s)
const body = document.body
export async function visit(canvas, gl, reduced, fail) {
  const stage = $('#world'),
    status = $('#map-status'),
    room = $('#room'),
    fly = $('#travel')
  const renderer = new T.WebGLRenderer({ canvas, context: gl })
  const sky = await new T.TextureLoader().loadAsync('/assets/sky.webp')
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(61, 1, 0.065, 320)
  const small = () =>
    (canvas.clientWidth < 751 || canvas.clientWidth <= canvas.clientHeight) &&
    !(canvas.clientHeight <= 550 && canvas.clientWidth > canvas.clientHeight)
  const day = new T.DirectionalLight(0xbbddff, 2.15)
  day.position.set(14, 32, 19)
  const rim = new T.DirectionalLight(0x6aa9ff, 2.6)
  rim.position.set(-12, 14, -28)
  const torch = new T.PointLight(0xffda99, 32, 17, 1.6)
  const skyLight = new T.HemisphereLight(0x8cc5ff, 0x687a96, 1.25)
  const reflective =
    window.innerWidth >= 850 &&
    gl.getExtension('EXT_color_buffer_float') !== null
  const floor = courtyard(reflective),
    matte = reflective ? courtyard(false) : null
  const square = plaza(),
    skyDome = firmament(sky)
  scene.add(day, rim, torch, skyLight, skyDome, floor, square)
  if (matte) scene.add(matte)
  scene.fog = new T.FogExp2(0x1f5385, 0.0058)
  const halls = sites.map((site) => {
    const hall = building(site)
    scene.add(hall.group)
    hall.label = $('[data-place="' + site.id + '"]')
    return hall
  })
  let active = true,
    pose = spawn(),
    journey = null,
    selected = null,
    prev = 0
  let running = 0,
    held = new Set(),
    drag,
    stick,
    dirty = false
  const start = spawn(),
    ray = new T.Raycaster(),
    probe = new T.Vector3()
  const visibleLinks = $('#beacons'),
    joystick = $('#stick')
  let pixels = 1,
    slow = false,
    pendingRestore = 0,
    fence = null,
    submitted = 0
  const pause = () => document.hidden || !active
  const block = () =>
    !!document.querySelector('dialog[open],.top details[open]')
  const targetFov = () => {
    const aspect = cam.aspect
    return clamp((2 * Math.atan(0.98 / aspect) * 180) / Math.PI, 48, 76)
  }
  const look = () => {
    body.classList.add('roaming')
  }
  function sync() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!active || !width || !height) return
    skyDome.material.uniforms.shift.value = clamp(
      (0.98 - width / height) * 0.26,
      0,
      0.14,
    )
    cam.aspect = width / height
    pixels = Math.min(
      1.8,
      window.devicePixelRatio || 1,
      Math.sqrt(1590000 / (width * height)),
    )
    renderer.setPixelRatio(pixels)
    renderer.setSize(width, height, false)
    if (selected && !journey)
      pose = flight(start, selected.site, small()).sample(1)
    render()
  }
  function labels() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const reserved = []
    const ordered = halls
      .map((hall) => {
        const p = at(hall.site, 36.8),
          d = Math.hypot(p.x - pose.x, p.z - pose.z)
        probe.set(p.x, 2.05, p.z).project(cam)
        const x = (probe.x * 0.5 + 0.5) * w,
          y = (-probe.y * 0.5 + 0.5) * h
        return { hall, d, x, y, z: probe.z }
      })
      .sort((a, b) => a.d - b.d)
    for (const { hall, d, x, y, z } of ordered) {
      const link = hall.label,
        rw = small() ? 89 : 105
      const py = Math.min(
        h * 0.78,
        Math.max(y + Math.min(54, h * 0.055), h * 0.19),
      )
      const px = clamp(x, rw + 4, w - rw - 4)
      const show =
        z >= -1 &&
        z <= 1 &&
        x > w * 0.025 &&
        x < w * 0.975 &&
        y < h * 1.15 &&
        y > 0 &&
        !reserved.some(
          (r) => Math.abs(r.x - px) < rw * 1.87 && Math.abs(r.y - py) < 65,
        )
      link.hidden = !show
      if (show) {
        reserved.push({ x: px, y: py })
        link.style.left = px + 'px'
        link.style.top = py + 'px'
        link.classList.toggle('near', d < 10)
      }
    }
  }
  // Spend fewer pixels in motion on devices missing the frame budget.
  // A stationary scene renders exactly once at its full resolution.
  function render(moving = false) {
    if (!active) return
    // Keep physics and input running even when the GPU lags behind.
    if (
      moving &&
      fence &&
      gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED
    ) {
      if (performance.now() - submitted > 64) slow = true
      dirty = true
      wake()
      return
    }
    dirty = false
    const save = moving && slow
    const ratio = save
      ? Math.min(
          pixels,
          Math.sqrt(280000 / (canvas.clientWidth * canvas.clientHeight)),
        )
      : pixels
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    clearTimeout(pendingRestore)
    if (save)
      pendingRestore = setTimeout(() => {
        if (!journey && !pause() && !stick && !held.size) render()
      }, 240)
    cam.position.set(pose.x, pose.y, pose.z)
    cam.rotation.set(pose.pitch, -pose.yaw, 0, 'YXZ')
    const fov = targetFov()
    const inside = pose.inside || 0
    cam.fov = fov + (small() ? 4 : 0) + inside * (small() ? 10 : -4)
    // A lens shift leaves room for the bottom sheet without tilting the sculpture.
    if (small() && inside > 0)
      cam.setViewOffset(
        canvas.clientWidth,
        canvas.clientHeight,
        0,
        canvas.clientHeight * 0.25 * inside,
        canvas.clientWidth,
        canvas.clientHeight,
      )
    else if (cam.view?.enabled) cam.clearViewOffset()
    else cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    torch.position.set(pose.x, pose.y + 0.75, pose.z)
    if (selected) {
      const pos = at(selected.site, 45.8)
      torch.position.set(pos.x, 7.4, pos.z)
      torch.color.set(selected.site.accent)
      torch.intensity = 95
      selected.open(pose.door || 0)
    } else {
      torch.color.set(0xffdfae)
      torch.intensity = 16
    }
    const outdoors = inside < 1
    square.visible = outdoors
    floor.visible = outdoors && !(save && matte)
    if (matte) matte.visible = outdoors && save
    for (const h of halls) {
      h.group.visible = outdoors || h === selected
      h.exhibit.visible = h === selected
    }
    if (!journey && !selected) labels()
    $('#recenter svg').style.transform = 'rotate(' + -pose.yaw + 'rad)'
    renderer.render(scene, cam)
    if (fence) gl.deleteSync(fence)
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    submitted = performance.now()
  }
  function updateRoom(hall) {
    const [name, summary, , list] = places[hall.site.id]
    canvas.setAttribute('aria-label', 'Drag to rotate the exhibit')
    $('#room-title').textContent = name
    $('#room p').textContent = summary
    $('#browse').href = '/' + hall.site.id + '/'
    $('#resources').replaceChildren(
      ...list.map((id) => {
        const a = document.createElement('a')
        a.href = '/' + id + '/'
        const label = document.createElement('span')
        label.textContent = notes[id][1]
        a.append(label, notes[id][2])
        return a
      }),
    )
    const race = document.createElement('a')
    race.href=hall.site.id==='workshop'?'/garage/':'/academy/'
    race.textContent=hall.site.id==='workshop'?'Set up your car':'Driver academy'
    if(['academy','workshop','laboratory'].includes(hall.site.id))$('#resources').prepend(race)
    room.hidden = false
    room.querySelector('.room-content').scrollTop = 0
    body.classList.add('inside')
    $('#room-title').focus({ preventScroll: true })
  }
  function clearKeys() {
    held.clear()
    drag = null
    stick = null
    joystick.firstElementChild.style.transform = ''
    canvas.classList.remove('grab')
  }
  function reset(focus = true) {
    canvas.setAttribute('aria-label', 'Walk around the campus')
    clearKeys()
    selected?.open(0)
    journey = null
    selected = null
    pose = spawn()
    room.hidden = true
    fly.hidden = true
    visibleLinks.hidden = false
    body.classList.remove('inside', 'flying', 'roaming')
    if (focus) canvas.focus({ preventScroll: true })
    render()
  }
  function finish() {
    if (!journey) return
    const { reverse } = journey
    journey = null
    fly.hidden = true
    body.classList.remove('flying')
    if (reverse) {
      reset()
      return
    }
    pose = flight(start, selected.site, small()).sample(1)
    selected.exhibit.rotation.set(0, 0.34, 0)
    render()
    updateRoom(selected)
  }
  function arrive(hall, instant = false) {
    if (!hall || journey || selected) return
    document.querySelectorAll('.top details').forEach((el) => (el.open = false))
    clearKeys()
    look()
    selected = hall
    const path = flight(pose, hall.site, small())
    prev = 0
    journey = { path, began: performance.now(), reverse: false }
    visibleLinks.hidden = true
    if (instant || reduced.matches) {
      finish()
      return
    }
    body.classList.add('flying')
    fly.hidden = false
    fly.querySelector('span').textContent = places[hall.site.id][0]
    $('#skip').focus({ preventScroll: true })
    wake()
  }
  function enter(hall) {
    if (!hall || journey || selected || block() || !active) return
    history.pushState({ visit: hall.site.id }, '', '#inside-' + hall.site.id)
    arrive(hall)
  }
  function outside() {
    if (!selected) return
    if (journey || reduced.matches) {
      reset()
      return
    }
    room.hidden = true
    body.classList.remove('inside')
    body.classList.add('flying')
    fly.hidden = false
    fly.querySelector('span').textContent = 'The plaza'
    $('#skip').focus({ preventScroll: true })
    // The exit shot follows the same safe bridge in reverse before settling at the plaza.
    const path = flight(start, selected.site, small())
    prev = 0
    journey = { path, began: performance.now(), reverse: true }
    wake()
  }
  function leave() {
    if (!selected) return
    if (history.state?.visit) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      outside()
    }
  }
  function fromHash() {
    return halls.find((h) => location.hash === '#inside-' + h.site.id)
  }
  window.addEventListener('popstate', () => {
    if (!active) return
    const target = fromHash()
    if (!target) outside()
    else {
      reset(false)
      arrive(target, true)
    }
  })
  function tick(now) {
    running = 0
    if (pause()) return
    const elapsed = (now - prev) / 1000
    if (prev > 0 && elapsed > 0.078 && elapsed < 0.8) slow = true
    const dt = clamp(prev ? elapsed : 1 / 60, 0, 0.12)
    prev = now
    if (journey) {
      const { began, path, reverse } = journey
      const t = clamp(
        (now - began) / 1000 / (reverse ? 2.35 : path.duration),
        0,
        1,
      )
      if (t === 1 || reduced.matches) {
        finish()
        return
      }
      pose = path.sample(reverse ? 1 - t : t)
      if (!reverse)
        selected.exhibit.rotation.set(0, 0.34 - (1 - pose.inside) * 0.7, 0)
      render(true)
      wake()
      return
    }
    if (selected || block() || (!held.size && !stick)) {
      if (dirty) render(true)
      else if (renderer.getPixelRatio() !== pixels) render()
      return
    }
    const is = (k) => Number(held.has(k))
    const dx = is('d') - is('a') + (stick?.x || 0),
      dz = is('w') + is('arrowup') - is('s') - is('arrowdown') + (stick?.z || 0)
    const turn = is('arrowright') - is('arrowleft')
    if (!dx && !dz && !turn) {
      if (dirty) render(true)
      else if (renderer.getPixelRatio() !== pixels) render()
      return
    }
    look()
    pose.yaw += turn * dt * 1.56
    if (dx || dz) {
      const step =
        (dt * (held.has('shift') ? 12 : 7.6)) / Math.max(1, Math.hypot(dx, dz))
      const c = Math.cos(pose.yaw),
        s = Math.sin(pose.yaw)
      pose = move(pose, (c * dx + s * dz) * step, (s * dx - c * dz) * step)
      pose.y += (surface(pose) + 2.12 - pose.y) * (1 - Math.exp(-dt * 3.5))
      atDoor()
    }
    render(true)
    wake()
  }
  function atDoor() {
    const where = zone(pose)
    if (
      where &&
      where !== 'plaza' &&
      local(where, pose.x, pose.z).along > 37.75
    )
      enter(halls.find((h) => h.site === where))
  }
  function wake() {
    if (!running && !pause()) {
      if (performance.now() - prev > 225 && !journey && !dirty) prev = 0
      running = requestAnimationFrame(tick)
    }
  }
  function picked(e) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      ),
      cam,
    )
    const hit = ray.intersectObjects(
      halls.map((h) => h.hit),
      false,
    )[0]
    return hit && halls.find((h) => h.hit === hit.object)
  }
  canvas.onpointerdown = (e) => {
    if (journey || e.button !== 0 || drag || block()) return
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: selected ? selected.exhibit.rotation.y : pose.yaw,
      pitch: selected ? selected.exhibit.rotation.x : pose.pitch,
      tilt: 0,
    }
  }
  canvas.onpointermove = (e) => {
    if (journey) return
    if (!drag) {
      if (selected) return
      if (e.pointerType === 'mouse')
        canvas.style.cursor = picked(e) ? 'pointer' : 'grab'
      return
    }
    if (drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.tilt && Math.hypot(dx, dy) < 5) return
    look()
    drag.tilt = 1
    canvas.classList.add('grab')
    if (selected) {
      selected.exhibit.rotation.y = drag.yaw + dx * 0.012
      selected.exhibit.rotation.x = clamp(drag.pitch + dy * 0.007, -1.3, 1.3)
    } else {
      pose.yaw = drag.yaw - dx * Math.max(0.0036, 2.5 / canvas.clientWidth)
      pose.pitch = clamp(drag.pitch + dy * 0.003, -0.66, 0.77)
    }
    dirty = true
    wake()
  }
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.tilt && !selected) enter(picked(e))
    drag = null
    canvas.classList.remove('grab')
  }
  canvas.onlostpointercapture = () => {
    drag = null
    canvas.classList.remove('grab')
  }
  joystick.onpointerdown = (e) => {
    if (selected || stick || e.button !== 0) return
    e.preventDefault()
    joystick.setPointerCapture(e.pointerId)
    stick = { id: e.pointerId, x: 0, z: 0.85 }
    joystick.firstElementChild.style.transform = 'translateY(-18px)'
    wake()
  }
  joystick.onclick = (e) => {
    if (e.detail === 0 && !selected) {
      pose = move(pose, Math.sin(pose.yaw), -Math.cos(pose.yaw))
      pose.y = surface(pose) + 2.12
      look()
      atDoor()
      render()
    }
  }
  joystick.onpointermove = (e) => {
    if (!stick || stick.id !== e.pointerId) return
    const r = joystick.getBoundingClientRect(),
      x = e.clientX - r.x - r.width / 2,
      z = r.y + r.height / 2 - e.clientY
    const base = Math.max(26, Math.hypot(x, z))
    stick.x = x / base
    stick.z = z / base
    joystick.firstElementChild.style.transform =
      'translate(' + stick.x * 24 + 'px,' + -stick.z * 24 + 'px)'
  }
  joystick.onlostpointercapture = () => {
    stick = null
    joystick.firstElementChild.style.transform = ''
  }
  window.addEventListener('blur', clearKeys)
  window.addEventListener('keydown', (e) => {
    if (
      !active ||
      e.defaultPrevented ||
      block() ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.matches('input,select,textarea')
    )
      return
    const k = e.key.toLowerCase()
    if (k === 'escape' && selected) {
      if (journey?.reverse) finish()
      else leave()
      return
    }
    if (selected) return
    if (k === 'e') {
      const here = zone(pose)
      if (here !== 'plaza' && here) enter(halls.find((h) => h.site === here))
      return
    }
    if (
      [
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
        'a',
        'w',
        's',
        'd',
        'shift',
      ].includes(k)
    ) {
      e.preventDefault()
      held.add(k)
      wake()
    }
  })
  window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearKeys()
    else {
      if (journey) wake()
      else render()
    }
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      clearKeys()
      sync()
      wake()
    }
  })
  document.addEventListener('click', (e) => {
    const link = e.target.closest('#beacons a,.top details a')
    if (
      !link ||
      !active ||
      selected ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey
    )
      return
    const hall = halls.find((h) => link.pathname === '/' + h.site.id + '/')
    if (!hall) return
    e.preventDefault()
    document.querySelectorAll('.top details').forEach((d) => (d.open = false))
    enter(hall)
  })
  $('#recenter').onclick = () => {
    reset()
    status.textContent = 'Back at the plaza.'
  }
  $('#guide').onclick = () => {
    clearKeys()
    $('#guidebook').showModal()
  }
  $('#rotate').onclick = () => {
    if (selected) {
      selected.exhibit.rotation.y += Math.PI / 6
      render()
    }
  }
  $('#leave').onclick = leave
  $('#skip').onclick = finish
  canvas.addEventListener('webglcontextlost', () => {
    active = false
    clearKeys()
    fail()
  })
  stage.hidden = false
  $('.map-window').hidden = true
  $('.world-tools').hidden = false
  $('.zoom').hidden = true
  body.classList.add('walking')
  sync()
  window.addEventListener('resize', sync)
  const initial = fromHash()
  if (initial) arrive(initial, true)
}
