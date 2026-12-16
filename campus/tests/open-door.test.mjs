import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseHTML} from 'linkedom'
import {createCampus} from '../cloudflare/handler.mjs'

const page = key => parseHTML(readFileSync('dist/'+key+'/index.html','utf8')).document
const door = page('open-door')
test('Open Door is searchable and keyboard reachable across the campus',()=>{
  const index = JSON.parse(readFileSync('dist/search.json'))
  assert.ok(index.some(x=>x.key==='open-door'))
  for(const {key} of index){
    const d=page(key)
    assert.ok(d.querySelector('a.door-link[href="/open-door/"][aria-label]'),key)
    assert.ok(d.querySelector('a.direct[href="/open-door/"]'),key)
  }
  for(const id of ['students','join','contact']){
    assert.ok(door.querySelector('a[href="#'+id+'"]'))
    assert.ok(door.querySelector('#'+id+'[tabindex="-1"]'))
  }
})
test('public contact is ordinary email only and official resources are direct links',()=>{
  assert.equal(door.querySelector('form,textarea,input:not([type="search"]),iframe,script[src^="http"]'),null)
  assert.match(door.querySelector('#contact').textContent,/Anonymous messaging is closed/)
  assert.match(door.querySelector('#students').textContent,/I don’t represent UCF/)
  assert.equal(door.querySelectorAll('#students details').length,5)
  assert.equal(door.querySelectorAll('#students a[href^="https://"]').length,10)
  for(const fmt of ['pdf','svg']){
    const path='/assets/open-door.'+fmt
    assert.ok(door.querySelector('a[href="'+path+'"]'))
    assert.ok(readFileSync('dist'+path).length>500)
  }
})
test('reserved intake, review and write requests cannot reach fallback or static assets',async()=>{
  const handler=createCampus([], 'test',()=>assert.fail('unexpected fallback'))
  for(const path of ['/api/open-door','/api/open-door/messages','/owner/open-door/','/open-door/','/contact']){
    for(const method of path.startsWith('/api')||path.startsWith('/owner')?['GET','HEAD','POST','DELETE']:['POST','PUT']){
      const r=await handler.fetch(new Request('https://devonakins.com'+path,{method}),{})
      assert.equal(r.status,404)
      assert.equal(r.headers.get('cache-control'),'no-store')
    }
  }
})
