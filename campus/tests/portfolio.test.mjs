import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'

const doc = (route) => parseHTML(readFileSync('dist/' + route + '/index.html', 'utf8')).document
const links = (el) => Array.from(el.querySelectorAll('a'), a => a.getAttribute('href'))

test('family library is the front door and both navigation layouts expose core sections', () => {
  const d = doc('')
  assert.match(d.querySelector('h1').textContent, /Understanding ourselves.*Raising better generations/)
  const routes = ['/library/', '/books/', '/laboratory/', '/about/']
  assert.deepEqual(links(d.querySelector('nav[aria-label="Main"]')), ['/', ...routes])
  assert.deepEqual(links(d.querySelector('nav[aria-label="Site sections"]')), ['/', ...routes, '/research/'])
  for (const path of ['/academy/', '/about/', '/resume/', '/clock/', '/paddock/', '/campus/'])
    assert.ok(links(d.querySelector('main')).includes(path), path)
  assert.equal(d.querySelector('canvas,script[src="/start.js"],script[src="/formula.js"],script[src="/world.js"]'), null)
  assert.match(d.querySelector('meta[property="og:image"]').content, /study.webp$/)
})

test('free lessons come first and both immersive destinations remain opt-in', () => {
  const academy = doc('academy')
  assert.equal(academy.querySelector('main h1').textContent, 'The Academy')
  const entries = links(academy.querySelector('.rows'))
  assert.equal(entries[0], '/clock/')
  assert.ok(entries.indexOf('/paddock/') > entries.indexOf('/tangent/'))
  assert.ok(doc('laboratory').querySelector('main a[href="/paddock/"]'))
  assert.equal(doc('paddock').querySelectorAll('main [data-lab]').length, 4)
  assert.ok(doc('paddock').querySelector('main a[href="/formula-physics/"]'))
  assert.ok(doc('formula-physics').querySelector('main a[href="/paddock/"]'))
  assert.ok(doc('campus').querySelector('#world'))
  assert.equal(doc('clock').querySelector('.prose').nextElementSibling.className, 'pitnote')
})

test('search and installation identify the same site', () => {
  const manifest = JSON.parse(readFileSync('dist/manifest.webmanifest'))
  assert.equal(manifest.short_name, 'Devon Akins')
  const index = JSON.parse(readFileSync('dist/search.json'))
  assert.equal(index.find(x => x.key === 'paddock').title, 'Formula Physics')
  assert.match(index.find(x => x.key === '').title, /portfolio/)
  for (const row of index) assert.ok(doc(row.key).querySelector('.signature[href="/"]'))
})
