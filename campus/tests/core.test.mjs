import test from 'node:test'
import assert from 'node:assert/strict'
import {
  readFileSync as read,
  existsSync,
  statSync,
  readdirSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { parseHTML } from 'linkedom'
import { models, point } from '../src/models.js'
import { renderMarkdown } from '../scripts/markdown.mjs'
import { findPages } from '../src/search.js'
import { places, notes, profiles } from '../content/catalog.mjs'
const files = [
  '', 'studio','library','library/mind','library/parenthood','library/regulation','library/one-step','library/the-pause','library/after-the-storm','library/the-nervous-system','library/listening','library/working-memory','books/a-man-worth-becoming','books/the-green-city',
  'open-door','orbit-lab','paddock','explore','directory','campus','garage','learn/aerodynamics','learn/braking','learn/cornering','learn/telemetry',
  'formula-physics','lap-replay',
  ...Object.keys(places),
  ...Object.keys(notes),
  ...Object.keys(profiles),
]
const index = JSON.parse(read('dist/search.json'))
const doc = (key) =>
  parseHTML(read('dist/' + key + '/index.html', 'utf8')).document
const matches = (q, scope) => findPages(index, q, scope).map((i) => i.key)
test('browser scripts parse and the build contains no preview fixtures or credentials', () => {
  for (const f of readdirSync('dist', { recursive: true })) {
    assert.doesNotMatch(
      f,
      /viewport-review|node_modules|\.env|\.git|\.openai|\.map$/,
    )
    if (/\.js$/.test(f))
      execFileSync(process.execPath, ['--check', 'dist/' + f])
    if (/\.(js|css|html|json)$/.test(f))
      assert.doesNotMatch(
        read('dist/' + f, 'utf8'),
        /ghp_\w{16}|Bearer [\w-]{16}|-----BEGIN .*PRIVATE KEY|appgprj_|libfile_|127\.0\.0\.1/,
      )
  }
})
test('index contains every published route exactly once', () => {
  assert.deepEqual(index.map((r) => r.key).sort(), files.slice().sort())
  assert.equal(new Set(files).size, files.length)
  assert.equal(Object.keys(places).length, 6)
  for (const id of Object.keys(notes))
    assert.ok(
      Object.values(places).some((p) => p[3].includes(id)),
      id,
    )
})
test('all local links and resources exist, titles and controls have names', () => {
  for (const key of files) {
    const d = doc(key)
    assert.equal(d.querySelectorAll('h1').length, 1, key)
    assert.ok(d.querySelector('title').textContent.includes('Devon Alan Akins'))
    assert.ok(
      d.querySelector('meta[name="robots"]').content === 'index,follow',
    )
    assert.equal(d.documentElement.lang, 'en')
    const ids = [...d.querySelectorAll('[id]')].map((n) => n.id)
    assert.equal(new Set(ids).size, ids.length, key)
    for (const el of d.querySelectorAll('a,button,summary'))
      assert.ok(
        el.textContent.trim() || el.getAttribute('aria-label'),
        el.outerHTML,
      )
    for (const el of d.querySelectorAll('input'))
      assert.ok(
        el.getAttribute('aria-label') ||
          d.querySelector('label[for="' + el.id + '"]'),
      )
    for (const el of d.querySelectorAll('img'))
      assert.ok(el.hasAttribute('alt'))
    for (const el of d.querySelectorAll('[href],[src],[srcset]')) {
      const ref =
        el.getAttribute('href') ||
        el.getAttribute('src') ||
        el.getAttribute('srcset')
      if (ref.startsWith('#')) {
        assert.ok(d.getElementById(ref.slice(1)))
        continue
      }
      if (/^(mailto:|https:\/\/)/.test(ref)) {
        if (el.getAttribute('rel') === 'canonical') {
          assert.equal(ref, 'https://devonakins.com/' + (key ? key + '/' : ''))
        } else assert.equal(el.localName, 'a')
        continue
      }
      assert.ok(/^\/(?!\/)/.test(ref), ref)
      const [relative, fragment] = ref.split('#')
      const path = 'dist' + relative + (relative.endsWith('/') ? 'index.html' : '')
      if (fragment) assert.ok(parseHTML(read(path, 'utf8')).document.getElementById(fragment), ref)
      assert.ok(existsSync(path) && statSync(path).size > 0, key + ' ' + path)
    }
  }
  for (const dir of ['site.css', 'katex/katex.min.css'])
    for (const [, url] of read('dist/' + dir, 'utf8').matchAll(
      /url\(([^)]+)\)/g,
    )) {
      const path = url.startsWith('/') ? 'dist' + url : 'dist/katex/' + url
      assert.ok(existsSync(path), path)
    }
})
test('map, directory, and conventional navigation reach the same places', () => {
  const expected = Object.keys(places)
    .map((k) => '/' + k + '/')
    .sort()
  for (const [key, selector] of [
    ['campus', '.pin'],
    ['directory', '.row'],
    ['', '.dropdown a'],
  ]) {
    assert.deepEqual(
      [...doc(key).querySelectorAll(selector)]
        .map((a) => a.getAttribute('href'))
        .sort(),
      expected,
    )
  }
})
test('search matches accents, multiple words, scoped resources and no-match cases', () => {
  assert.equal(matches('resume')[0], 'resume')
  assert.equal(matches('RÉSUMÉ')[0], 'resume')
  assert.equal(matches('the bat signal')[0], 'bat-signal')
  assert.equal(matches('clock', 'academy')[0], 'clock')
  assert.ok(matches('sine physics', 'academy').includes('waves'))
  assert.deepEqual(
    matches('', 'academy').sort(),
    [...places.academy[3], 'orbit-lab','paddock','explore', 'formula-physics','lap-replay','learn/aerodynamics','learn/braking','learn/cornering','learn/telemetry'].sort(),
  )
  assert.deepEqual(matches('merit', 'academy'), [])
  assert.deepEqual(matches('<script>alert(123456789)</script>'), [])
  assert.deepEqual(matches('[]*'), [])
})
test('Markdown rendering supports math, protects code and rejects unsafe markup', () => {
  const result = renderMarkdown(
    '**Math** $x^2$ and `$x$`\n\n$$\\frac{1}{2}$$\n\n<script>alert(1)</script> [bad](javascript:alert(1))',
  )
  assert.match(result, /<strong>Math<\/strong>/)
  assert.match(result, /<math /)
  assert.match(result, /katex-display/)
  assert.match(result, /<code>\$x\$<\/code>/)
  assert.doesNotMatch(result, /<script|href="javascript:/)
  assert.throws(() => renderMarkdown('$\\notarealcommand{n}$'))
  for (const key of Object.keys(models)) {
    const d = doc(key)
    assert.ok(
      d.querySelector('math') &&
        d.querySelector('link[href="/katex/katex.min.css"]'),
      key,
    )
    assert.ok(d.querySelector('figure svg').childNodes.length > 2, key)
    assert.equal(
      d.querySelectorAll('input[type=range]').length,
      models[key].controls.length,
    )
    assert.ok(!d.querySelector('.prose').textContent.includes(':::demo'))
  }
})
test('every clock configuration returns for the first time after a full cycle', () => {
  for (let n = 3; n <= 24; n++)
    for (let s = 1; s <= 24; s++) {
      const { sequence, cycle } = models.clock.plot([n, s])
      let k = 1
      while ((k * s) % n !== 0) k++
      assert.equal(cycle, k)
      assert.equal(sequence.at(-1), 0)
      assert.equal(new Set(sequence.slice(0, -1)).size, k)
    }
})
test('secant slopes agree with finite differences over the control range', () => {
  for (let i = -20; i <= 20; i++)
    for (let j = 1; j <= 30; j++) {
      const x = i / 10,
        h = j / 20
      assert.ok(
        Math.abs(models.tangent.plot([x, h]).m - ((x + h) ** 2 - x * x) / h) <
          1e-10,
      )
    }
})
test('lattice handles negative, parallel and equivalent bases', () => {
  assert.equal(models.lattice.plot([3, 1]).det, 0)
  assert.equal(models.lattice.plot([0, -1]).det, -3)
  const a = models.lattice.plot([0, 2]),
    b = models.lattice.plot([3, 3])
  assert.equal(a.det, 6)
  assert.equal(a.det, b.det)
  assert.equal(a.svg.split('<polyline')[0], b.svg.split('<polyline')[0])
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++)
      assert.doesNotMatch(models.lattice.plot([i, j]).svg, /NaN|Infinity/)
})
test('oscillators share the reported period, and 1:1 quadrature stays circular', () => {
  for (let i = 1; i <= 8; i++)
    for (let j = 1; j <= 8; j++) {
      const { period } = models.waves.plot([i, j, 90, 0])
      for (const f of [i, j])
        assert.ok(Math.abs(Math.cos(period * f) - 1) < 1e-10)
    }
  for (let i = 0; i < 30; i++) {
    const [x, y] = point(i * 0.2, 1, 1, Math.PI / 2)
    assert.ok(Math.abs(Math.hypot(x - 220, y - 148) - 126) < 1e-9)
  }
  assert.equal(models.waves.plot([4, 6, 90, 100]).period, Math.PI)
})
