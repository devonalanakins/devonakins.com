import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { articles, books, publication } from '../content/library.mjs'
import { findPages } from '../src/search.js'
const doc = (slug) =>
  parseHTML(readFileSync('dist/' + slug + '/index.html', 'utf8')).document
const index = JSON.parse(readFileSync('dist/search.json', 'utf8'))
test('six complete sourced articles are discoverable by subject and in the first-party search', () => {
  assert.equal(Object.keys(articles).length, 6)
  assert.equal(doc('library').querySelectorAll('main .essay').length, 6)
  for (const [key, [category, title]] of Object.entries(articles)) {
    const slug = 'library/' + key,
      d = doc(slug)
    assert.equal(findPages(index, title)[0].key, slug)
    assert.ok(
      doc('library/' + category).querySelector('main a[href="/' + slug + '/"]'),
    )
    assert.equal(d.querySelector('time').getAttribute('datetime'), publication)
    assert.equal(d.querySelector('meta[property="og:type"]').content, 'article')
    assert.ok(d.querySelector('.prose').textContent.length > 1100)
    assert.ok(d.querySelectorAll('.prose a[href^="https://"]').length >= 2)
    assert.ok(
      d.querySelector('.byline').textContent.includes('Devon Alan Akins'),
    )
    assert.equal(
      d.querySelector('iframe,form,textarea,script[src^="http"]'),
      null,
    )
  }
})
test('all three signal paths can be read even without JavaScript', () => {
  const d = doc('library/the-nervous-system')
  assert.equal(d.querySelectorAll('.pathway:not([hidden])').length, 3)
  for (const button of d.querySelectorAll('.switches button')) {
    const panel = d.getElementById(button.getAttribute('aria-controls'))
    assert.equal(panel.querySelector('h3').textContent, button.textContent)
    assert.equal(panel.querySelectorAll('li').length, 4)
  }
})
test('both current book projects and the preserved science studio have real destinations', () => {
  const home = doc(''),
    lab = doc('laboratory')
  for (const id of Object.keys(books)) {
    for (const d of [home, doc('books')])
      assert.ok(d.querySelector('main a[href="/books/' + id + '/"]'))
    assert.equal(
      doc('books/' + id).querySelector('h1').textContent,
      books[id][0],
    )
  }
  for (const d of [home, lab])
    assert.ok(d.querySelector('main a[href="/studio/"]'))
  assert.ok(doc('studio').querySelector('#studio'))
  assert.equal(home.querySelector('script[src="/grid.js"]'), null)
})
