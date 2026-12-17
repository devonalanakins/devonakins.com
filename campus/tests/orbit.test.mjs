import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import {
  MU, INITIAL, RADIUS, TAU, stateAt, orbit, challenge, assessment,
  encodeRun, readRun, samples, validSetup, utcDay,
} from '../src/orbit-model.js'

function close(actual, expected, tol=1e-8) {
  assert.ok(Math.abs(actual-expected) < tol, actual+' vs '+expected)
}

test('the circular limit has constant speed and radius, and a quarter turn reaches +y', () => {
  const model = orbit(10000,100)
  close(model.period,2*Math.PI*10000/Math.sqrt(10))
  const {x,y,speed} = stateAt(model,.25)
  close(x,0)
  close(y,10000)
  close(speed,Math.sqrt(10))
  for (let n=0;n<40;n++) close(stateAt(model,n/40).r,10000)
})

test('all 1,326 input pairs satisfy energy, angular momentum, closure and the apsides', () => {
  for (let near=6000;near<=11000;near+=100) for (let k=100;k<=125;k++) {
    const m = orbit(near,k)
    const startV = Math.sqrt(MU/near)*k/100
    const energy = startV**2/2-MU/near
    const expectedA = -MU/(2*energy)
    close(m.a,expectedA)
    close(m.period,TAU*expectedA**1.5/Math.sqrt(MU))
    close(stateAt(m,1).x,near)
    close(stateAt(m,1).y,0)
    close(stateAt(m,.5).x,near-2*expectedA)
    for (let n=0;n<=30;n++) {
      const s=stateAt(m,n/30)
      assert.ok(s.r>RADIUS && s.r>=near-1e-7 && s.r<=m.far+1e-7)
      close(s.speed**2/2-MU/s.r,energy)
      close(s.x*s.vy-s.y*s.vx,near*startV)
    }
  }
})

test('elapsed time drives both the derivative and the exported velocity', () => {
  const m=orbit(11000,125)
  const rows=samples(m).trim().split('\r\n')
  assert.equal(rows.length,362)
  assert.match(rows[0],/^t_s,x_km,y_km,vx_km_s,vy_km_s,/)
  for (const [i,row] of rows.slice(1).entries()) {
    const data=row.split(',').map(Number)
    assert.equal(data.length,10)
    assert.ok(data.every(Number.isFinite))
    const [t,x,y,vx,vy,r,speed,mu,near,k]=data
    close(t,m.period*i/360)
    close(Math.hypot(x,y),r)
    close(Math.hypot(vx,vy),speed)
    assert.deepEqual([mu,near,k],[100000,11000,125])
    const before=stateAt(m,i/360-.01/m.period), after=stateAt(m,i/360+.01/m.period)
    close(vx,(after.x-before.x)/.02)
    close(vy,(after.y-before.y)/.02)
  }
})

test('940 consecutive days offer distinct attainable challenges with shareable answers', () => {
  const challenges = new Set()
  for (let i=0;i<940;i++) {
    const day=utcDay(new Date(Date.UTC(2026,11,16+i)))
    const goal=challenge(day)
    const pair=[goal.near,goal.percent]
    assert.ok(validSetup(pair))
    assert.deepEqual(readRun(encodeRun(day,pair)),{day,pair})
    assert.ok(assessment(orbit(...pair),goal).matched)
    assert.ok(!assessment(orbit(...INITIAL),goal).matched)
    challenges.add(pair.join('/'))
  }
  assert.equal(challenges.size,940)
  assert.equal(utcDay(new Date('2026-12-16T22:30:00-05:00')),'2026-12-17')
  const goal = {far:100,period:100}
  assert.ok(assessment({far:101,period:99},goal).matched)
  assert.ok(!assessment({far:101.001,period:100},goal).matched)
})

test('setup links reject invalid dates, out-of-range numbers, and extra fields', () => {
  for (const bad of ['#v1/2026-02-29/8000/110','#v1/2026-13-01/8000/110',
    '#v1/2026-12-16/8001/110','#v1/2026-12-16/8000/126','#v1/2026-12-16/8000/110/extra',
    '<img src=x>',null,{},'#v1/2026-12-16/8000/NaN']) assert.equal(readRun(bad),null)
  assert.throws(()=>orbit(8000,Infinity), RangeError)
  assert.throws(()=>challenge('bad day'), RangeError)
})

test('daily experiment is linked to the three collections and has no required account or tracking', () => {
  const doc = route => parseHTML(readFileSync('dist/'+route+'/index.html','utf8')).document
  for (const slug of ['','academy','observatory','laboratory']) {
    assert.ok(doc(slug).querySelector('main a[href="/orbit-lab/"]'))
  }
  const row=JSON.parse(readFileSync('dist/search.json')).find(x=>x.key==='orbit-lab')
  assert.deepEqual(row.scopes.sort(),['academy','laboratory','observatory'])
  assert.equal(doc('orbit-lab').querySelectorAll('input[type="range"]').length,3)
  for (const f of ['orbit','orbit-view','orbit-model']) {
    assert.doesNotMatch(readFileSync('dist/'+f+'.js','utf8'),/fetch\(|sendBeacon|WebSocket|\.innerHTML/)
  }
})
