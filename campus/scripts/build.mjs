import { front, publishLibrary } from './library.mjs'
import { orbitLab } from './orbit.mjs'
import { openDoor } from './open-door.mjs'
import { portfolio } from './portfolio.mjs'
import {replay} from './replay.mjs'
import {explorer} from './explore.mjs'
import {paddock,garage,course,labs} from './paddock.mjs'
import {
  cpSync as cp,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  readdirSync,
} from 'node:fs'
import { notes, places, profiles } from '../content/catalog.mjs'
import { renderMarkdown } from './markdown.mjs'
import { page, reading, readingSettings, home, directory, place } from './templates.mjs'
import { formula } from './formula.mjs'

rmSync('dist', { recursive: true, force: true })
cp('src', 'dist', { recursive: true, filter: file => !file.endsWith('/portrait.webp') })
const katex = 'node_modules/katex/dist/'
mkdirSync('dist/katex/fonts', { recursive: true })
for (const f of readdirSync(katex + 'fonts'))
  if (f.endsWith('.woff2')) cp(katex + 'fonts/' + f, 'dist/katex/fonts/' + f)
const css = readFileSync(katex + 'katex.min.css', 'utf8').replace(
  /,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g,
  '',
)
writeFileSync('dist/katex/katex.min.css', css)
cp('node_modules/katex/LICENSE', 'dist/katex/LICENSE.txt')
for (const [font, target] of [
  ['dm-sans', 'sans'],
  ['cormorant-garamond', 'serif'],
]) {
  const base = 'node_modules/@fontsource-variable/' + font
  cp(
    base + '/files/' + font + '-latin-wght-normal.woff2',
    'dist/assets/' + target + '.woff2',
  )
  cp(base + '/LICENSE', 'dist/assets/' + target + '-license.txt')
}
// Keep older reading links stable without enabling arbitrary HTML in Markdown.
const anchors = {
  research: { h2: ['scope', 'study-path', 'lattice', 'evidence-heading', 'future'] },
  writing: { h2: ['available', 'mission', 'learn', 'books'] },
  'research/cryptographic-migration': {
    h2: ['security-lifetime', 'primitives', 'reproduce', 'references'],
    p: [null, 'retention-horizon', 'quantum-assumptions', 'primitive-roles', 'reproduction-scope'],
  },
}
function preserveLinks(key, html) {
  for (const [tag, ids] of Object.entries(anchors[key] || {})) {
    let index = 0
    html = html.replaceAll('<' + tag + '>', (opening) => {
      const id = ids[index++]
      return id ? '<' + tag + ' id="' + id + '">' : opening
    })
    if (index < ids.length) throw Error('Missing section in ' + key)
  }
  return html
}
const search = []
function emit(key, title, summary, html, opts = {}, text = '') {
  const destination = 'dist/' + (key ? key + '/' : '')
  mkdirSync(destination, { recursive: true })
  writeFileSync(
    destination + 'index.html',
    page(key, title, summary, html, opts),
  )
  const scopes = Object.keys(places).filter(
    (k) => k === key || places[k][3].includes(key),
  )
  if (['paddock','explore'].includes(key)) scopes.push('laboratory','academy')
  if (key === 'formula-physics' || key === 'lap-replay') scopes.push('academy','laboratory')
  if (key === 'orbit-lab') scopes.push('academy','laboratory','observatory')
  if(key.startsWith('learn/'))scopes.push('academy')
  const label = key.startsWith('library/') ? (opts.article?'Article':'Topic') : key.startsWith('books/')?'Book':key === 'orbit-lab' ? 'Daily challenge' : key.startsWith('learn/')?'Race challenge':
    notes[key]?.[1] ||
    profiles[key]?.[0] ||
    (places[key] ? 'Destination' : 'Navigation')
  search.push({ key, title, summary, scopes, label, text })
}
emit('', 'Family library, books and portfolio', 'Devon Akins writes about the brain, fatherhood and everyday life at home. Explore free articles, books and interactive science lessons.', front(),{kind:'edition-index'})
publishLibrary(emit, readingSettings)
emit('studio', 'Formula Physics · Portfolio and free lessons', 'Drive the Alpine Circuit, explore interactive math and physics labs, and read independent research by Devon Akins.', portfolio(), {kind:'portfolio'})
emit('open-door','The Open Door','Contact Devon, explore student resources and get involved in your community.',openDoor(),{kind:'door'},'UCF student advocacy tutoring volunteering accessibility criticism accommodations appeals feedback')
emit('paddock', 'Formula Physics', 'Race the Alpine Circuit and explore the physics of speed.',paddock(),{kind:'paddock'})
emit('lap-replay','Lap replay','Replay a simulated lap, compare sector times and test the effect of wing settings.',replay(),{kind:'replay'},'speed telemetry aerodynamics drag downforce physics ghost')
emit('orbit-lab', 'Orbit Lab', 'Match a daily orbit, vary a probe’s speed and export a full period of data.', orbitLab(), {kind:'orbit'}, 'Kepler astronomy physics ellipse orbital mechanics CSV eccentricity gravity periapsis apoapsis simulation')
emit('explore','Down the rabbit hole','Explore coordinate systems, orbits, polar roses and modular arithmetic.',explorer(),{kind:'explore'},'math art cryptography astronomy Cartesian polar')
emit('garage','Garage','Set up the car for your time trial.',garage(),{kind:'pitpage'})
emit('campus','Campus','Explore six learning halls in 3D.',home(),{kind:'home'})
emit('directory','Library','Explore lessons, research and writing.',directory())
emit('formula-physics','Race · Alpine Circuit','Race against a ghost on an original alpine circuit.',formula(),{kind:'formula'},'formula physics racing game')
labs.forEach((lab,i)=>emit('learn/'+lab[0],lab[1],lab[2],course(lab,i),{kind:'pitpage'},lab.slice(3,6).join(' ')))
for (const [key, [title, summary]] of Object.entries(places))
  emit(key, title, summary, place(key))
for (const key of [...Object.keys(notes), ...Object.keys(profiles)]) {
  const [, , title, summary, tags = '', model] = notes[key] || [
    '',
    ...profiles[key],
  ]
  const markdown = readFileSync('content/' + key + '.md', 'utf8')
  const html = renderMarkdown(markdown, model)
  emit(
    key,
    profiles[key]?.[0] || title,
    summary,
    reading(key, preserveLinks(key, html)),
    { kind: 'reading', math: html.includes('class="katex'), model },
    tags + ' ' + markdown,
  )
}
writeFileSync('dist/search.json', JSON.stringify(search))
writeFileSync(
  'dist/404.html',
  page(
    '404',
    'Page unavailable',
    'Page unavailable',
    '<div class="wrap"><h1>Page unavailable</h1><p>Try the <a href="/">homepage</a> or <a href="/directory/">browse all destinations</a>.</p></div>',
  ),
)
const origin = 'https://devonakins.com/'
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /owner/\n\nSitemap: ' + origin + 'sitemap.xml\n')
const locations = search.map(({ key }) =>
  '  <url><loc>' + origin + (key ? key + '/' : '') + '</loc></url>')
writeFileSync('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...locations, '</urlset>', '',
].join('\n'))
console.log('Built ' + search.length + ' searchable pages and a 404 page.')

// Bundle the 3D runtime locally. Other pages never need a WebGL dependency.
const { build } = await import('esbuild')
await build({
  entryPoints: ['world/visit.js'],
  outfile: 'dist/world.js',
  bundle: true,
  format: 'esm',
  target: 'es2021',
  minify: true,
  legalComments: 'none',
})
cp('node_modules/three/LICENSE', 'dist/assets/three-license.txt')

await build({entryPoints:['games/showroom.js'],outfile:'dist/showroom.js',bundle:true,format:'esm',target:'es2021',minify:true,legalComments:'none'})
await build({entryPoints:['games/replay.js'],outfile:'dist/replay.js',bundle:true,format:'esm',target:'es2021',minify:true,legalComments:'none'})
await build({entryPoints:['games/formula.js'],outfile:'dist/formula.js',bundle:true,format:'esm',target:'es2021',minify:true,legalComments:'none'})

// A reproducible release marker for tabs left open between races.
import {createHash} from 'node:crypto'
const grid='dist/formula-physics/index.html'
const hash=createHash('sha256')
for(const file of [grid,'dist/formula.js','dist/formula.css','dist/site.css','dist/paddock.css','dist/portfolio.css','dist/assets/sky.webp']){
  hash.update(file).update(readFileSync(file))
}
const id=hash.digest('hex').slice(0,16)
writeFileSync(grid,readFileSync(grid,'utf8').replace('RACE_RELEASE_ID',id))
writeFileSync('dist/race-release.json',JSON.stringify({id})+'\n')
