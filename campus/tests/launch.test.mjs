import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { createCampus } from '../cloudflare/handler.mjs'
const root = 'https://devonakins.com'
const read = f => readFileSync('dist/' + f, 'utf8')
const index = JSON.parse(read('search.json'))
const files = readdirSync('dist', { recursive: true }).filter(f => statSync('dist/' + f).isFile()).map(f => '/' + f)
const old = {
  research: ['study-path', 'lattice', 'evidence-heading'],
  'research/cryptographic-migration': ['security-lifetime', 'retention-horizon', 'primitives', 'quantum-assumptions', 'primitive-roles', 'reproduce', 'reproduction-scope', 'references'],
  'fieldnotes/periodic-signals': [],
  'fieldnotes/public-evidence': [],
  books: [],
  writing: ['learn'],
  'books/the-genius-idiot': [],
}
test('original URLs contain the actual texts and stable deep links', () => {
  for (const [key, ids] of Object.entries(old)) {
    const {document} = parseHTML(read(key + '/index.html'))
    assert.ok(index.find(row => row.key === key), key)
    const body = document.querySelector('.prose')
    assert.ok(body.textContent.length > 100)
    for (const id of ids) assert.ok(body.querySelector('#' + id), id)
    for (const a of body.querySelectorAll('a'))
      assert.notEqual(new URL(a.getAttribute('href'), root).pathname, '/' + key + '/')
  }
  assert.match(read('fieldnotes/periodic-signals/index.html'), /greatest common divisor/)
  assert.match(read('fieldnotes/public-evidence/index.html'), /keyboard walkthrough/)
  assert.match(read('research/cryptographic-migration/index.html'), /id="primitive-roles">NIST/)
  assert.match(read('research/cryptographic-migration/index.html'), /id="reproduction-scope">My starting point/)
  assert.equal(index.filter(r => r.text.includes('](https:\/\/devonakins.com/')).length, 0)
})
test('the public sitemap, canonicals, preview cards and search agree', () => {
  assert.match(read('robots.txt'), /Allow: \/\n/)
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
  assert.equal(new Set(urls).size, index.length)
  for (const {key} of index) {
    const url = root + '/' + (key ? key + '/' : '')
    const {document:d} = parseHTML(read((key ? key + '/' : '') + 'index.html'))
    assert.ok(urls.includes(url))
    assert.equal(d.querySelector('link[rel=canonical]').getAttribute('href'),url)
    assert.equal(d.querySelector('meta[property="og:url"]').content,url)
    assert.ok(files.includes(new URL(d.querySelector('meta[property="og:image"]').content).pathname))
  }
  assert.match(read('404.html'), /noindex/)
})
test('the edge serves exactly the built files and keeps queries out of asset lookups', async () => {
  const site = createCampus(files, 'test', () => assert.fail('unexpected fallback'))
  for (const file of files) {
    const path = file.replace(/index\.html$/, '')
    for (const method of ['GET','HEAD']) {
      const request = new Request(root + path + '?view=map', {method, headers: { cookie: 'sample=1', authorization: 'test' }})
      const response = await site.fetch(request, {ASSETS:{fetch:r => {
        assert.equal(r.url,root + file)
        assert.equal(r.method,method)
        assert.equal(r.headers.has('cookie') || r.headers.has('authorization'), false)
        return new Response(null)
      }}})
      assert.equal(response.status,200)
      assert.equal(response.headers.get('X-Campus-Release'),'test')
      if (file.endsWith('/index.html')) {
        const direct = await site.fetch(new Request(root + file + '?q=a'))
        assert.equal(direct.status,308)
        assert.equal(direct.headers.get('location'),root + path + '?q=a')
      }
    }
  }
  const bare = await site.fetch(new Request(root + '/research?term=math'))
  assert.equal(bare.headers.get('location'), root + '/research/?term=math')
})
test('legacy endpoints and non-reading requests go through unchanged', async () => {
  const site = createCampus(files,'test',r=>r)
  for (const [path,method] of [['/feed.xml','GET'],['/feeds/research.xml','GET'],['/professional/devon-akins-resume.pdf','HEAD'],['/api/example?x=1','POST'],['/','POST'],['/unknown','GET'],['/assets/legacy.png','GET']]) {
    const r = new Request(root+path,{method})
    assert.equal(await site.fetch(r),r)
  }
})
