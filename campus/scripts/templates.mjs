import { masthead } from './navigation.mjs'
import { photos } from '../content/library.mjs'
import { bookShelf } from './library.mjs'
import {pitNotes} from './paddock.mjs'
import { notes, places, profiles, gaps } from '../content/catalog.mjs'
import { icon } from './icons.mjs'
import { escape as e } from './markdown.mjs'
const link = (slug, text, here = '') =>
  `<a href="/${slug ? slug + '/' : ''}"${slug === here ? ' aria-current="page"' : ''}>${text}</a>`
const button = (id, label, attr = '') =>
  `<button type="button" aria-label="${label}" title="${label}" ${attr}>${icon(id)}</button>`
const destinations = Object.entries(places)
  .map(([k, [title, , ic]]) => link(k, icon(ic) + title))
  .join('')
function header(slug, editorial) {
  const primary = [['','Home'],['library','Library'],['books','Books'],['laboratory','Laboratory'],['about','About']]
  const current = slug.startsWith('library/')?'library':slug.startsWith('books/')?'books':['studio','paddock','formula-physics','lap-replay','garage','explore','orbit-lab'].includes(slug) || slug.startsWith('learn/') ? 'laboratory' : slug
  const links = primary.map(([key,name]) => link(key,name,current)).join('')
  return `<a class="skip" href="#main">Skip to content</a>
  ${editorial?masthead(links):`<header class="bar">
  <a class="signature" href="/" aria-label="Devon Alan Akins home"><img src="/assets/mark.svg" alt="">Devon Akins</a>
  <nav aria-label="Main">${links}</nav>
  <div class="actions-bar"><a class="door-link" href="/open-door/" aria-label="Open Door, contact Devon" ${slug==='open-door'?'aria-current="page"':''}><span>Open Door</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 4h18v13H10l-6 4v-4H3zM7 9h10m-10 4h6"/></svg></a><a data-search href="/directory/" aria-label="Search">${icon('search')}</a>${button('menu','Open navigation','id="open-nav" aria-haspopup="dialog" aria-controls="navigator"')}</div></header>`}
  <dialog id="navigator" aria-label="Navigation">
    <div class="nav-drawer">
      <div class="line"><h2>Explore</h2>${button('close','Close navigation','data-close autofocus')}</div>
      <a class="direct" href="/open-door/">The Open Door · Contact Devon</a><nav aria-label="Site sections" class="shortcuts">${links}${link("research","Research",slug)}</nav>
      <div class="line"><a href="/directory/" class="nav-library">Directory</a><a href="/campus/">${icon('map')}3D campus</a></div>
      <nav aria-label="Collections" class="dropdown">${destinations}</nav>
      <nav aria-label="Racing lab" class="shortcuts">${link('studio','Formula Physics',slug)}${link('lap-replay','Lap replay',slug)}${link('garage','Garage',slug)}${link('explore','Visual math',slug)}${link('orbit-lab','Orbit Lab',slug)}</nav>
      <div class="nav-bio"><img alt="" src="/assets/${editorial?"bookmark":"mark"}.svg" width="54" height="54" loading="lazy"><div><strong>Devon Alan Akins</strong><div>${link('resume','Résumé',slug)}${link('contact','Contact',slug)}</div></div></div>
      <button id="install" class="go" hidden>Install Devon Akins</button><details><summary>Install on your phone</summary><p>On iPhone, open in Safari and use Share, then Add to Home Screen. On Android, use the browser’s Install app or Add to Home screen option.</p></details>
    </div>
  </dialog>
  <dialog id="search-dialog" aria-label="Site search"><div class="lookup">${icon('search')}<input type="search" autocomplete="off" aria-label="Search all pages" placeholder="Search the site" autofocus maxlength="100">${button('close', 'Close search', 'data-close')}</div><p role="status"></p><div class="hits"></div></dialog>`
}
export function page(
  slug,
  title,
  desc,
  html,
  { kind = '', math = false, model = false, photo, article = false } = {},
) {
  const racing = ['portfolio','formula','paddock','replay','pitpage'].includes(kind)
  const editorial = !racing && ['edition-index','reading',''].includes(kind)
  const image = photo || (racing?'velocity':editorial?(slug==='books'?'writing':'study'):'library')
  const alt = photos[image] || (racing?'Red race car on an alpine circuit':'Globe beneath the glass dome of a library')
  const url = 'https://devonakins.com/' + (slug ? slug + '/' : '')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(title)} · Devon Alan Akins</title>
<meta name="description" content="${e(desc)}"><meta name="referrer" content="no-referrer">
${slug === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow">
<meta property="og:site_name" content="Devon Alan Akins"><meta property="og:type" content="${notes[slug] || article ? 'article' : 'website'}">
<meta property="og:title" content="${e(title)} · Devon Alan Akins"><meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="https://devonakins.com/assets/${image}.webp">
<meta property="og:image:alt" content="${alt}"><meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="${editorial?'#0d241f':'#080c12'}"><link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials"><link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="icon" href="/assets/${editorial?"bookmark":"mark"}.svg">
<link rel="stylesheet" href="/site.css">${math ? '<link rel="stylesheet" href="/katex/katex.min.css">' : ''}
${editorial ? '<script src="/preferences.js" data-edition></script><script type="module" src="/library.js"></script>' : ''}
<script type="module" src="/app.js"></script>
${kind === 'home' ? '<link rel="stylesheet" href="/world.css"><script type="module" src="/map.js"></script><script type="module" src="/start.js"></script>' : ''}
${kind === 'explore' ? '<script type="module" src="/explore.js"></script>' : ''}
${kind === 'formula' ? '<link rel="stylesheet" href="/formula.css"><script type="module" src="/formula.js"></script>' : ''}
<link rel="stylesheet" href="/paddock.css"><link rel="stylesheet" href="/portfolio.css">
${kind==='portfolio'?'<script type="module" src="/grid.js"></script>':''}
${kind==='orbit'?'<link rel="stylesheet" href="/orbit.css"><script type="module" src="/orbit.js"></script>':''}
${kind==='door'?'<link rel="stylesheet" href="/open-door.css">':''}
${kind==='replay'?'<link rel="stylesheet" href="/replay.css"><script type="module" src="/replay.js"></script>':''}
${model ? '<script type="module" src="/demos.js"></script>' : ''}${editorial?'<link rel="stylesheet" href="/library.css">':''}</head>
<body class="${kind}${editorial?" edition":""}">${header(slug,editorial)}<main tabindex="-1" id="main">${html}</main>
${['home','paddock','formula','pitpage'].includes(kind) ? '' : `<footer>${link('', 'Devon Alan Akins')}<div>${link('library','Library')}${link('directory', 'Directory')}${link('about', 'About')}${link('resume', 'Résumé')}${link('open-door', 'The Open Door')}</div></footer>`}</body></html>`
}
export function home() {
  return `<div class="map-window">
    <div class="scene">
      <picture><source media="(max-aspect-ratio: 1/1), (max-width: 700px) and (orientation: portrait)" srcset="/assets/mobile.webp"><img class="art" src="/assets/campus.webp" alt="" fetchpriority="high"></picture>
      <div class="stars" aria-hidden="true"></div>
      <nav class="landmarks" aria-label="Knowledge map">
      ${Object.entries(places)
        .map(
          ([key, [title, desc, ic]]) =>
            `<a class="pin ${key}" href="/${key}/" aria-description="${e(desc)}"><i class="building" aria-hidden="true"></i><span>${icon(ic)}${title}</span></a>`,
        )
        .join('')}
      </nav>
    </div>
  </div>
  <div class="identity"><h1>Campus</h1></div>
  <div class="dock">
    <button id="sound" aria-pressed="false">${icon('wave')}<span>Sound off</span></button>
    <nav class="switch" aria-label="Explore by"><a href="/campus/" data-world hidden>${icon('globe')}3D<span>world</span></a><a data-flat href="/campus/" aria-current="page">${icon('map')}Map</a><a href="/directory/">${icon('list')}List</a></nav>
    <div class="world-tools" hidden>${button('compass', 'Return to the plaza', 'id="recenter"')}${button('help', 'Movement controls', 'id="guide"')}</div>
    <div class="zoom">${button('minus', 'Zoom out', 'data-zoom="-1" disabled')}${button('plus', 'Zoom in', 'data-zoom="1"')}${button('focus', 'Reset map', 'data-zoom="0"')}</div>
  </div>
  <section id="world" aria-label="Explore the campus" hidden>
    <canvas id="view" tabindex="0" aria-label="Walk around the campus" aria-describedby="instructions"></canvas>
    <nav id="beacons" aria-label="Visit a building">
    ${Object.entries(places)
      .map(
        ([key, [title, desc, ic]]) =>
          `<a href="/${key}/" data-place="${key}" aria-description="${e(desc)}">${icon(ic)}${title}</a>`,
      )
      .join('')}
    </nav>
    <button id="stick" aria-label="Move forward or drag to walk"><i></i></button>
    <div id="instructions"><span class="desktop-instructions"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move <em></em> Drag to look</span><span class="touch-instructions">Drag to look <em></em> Tap to enter</span></div>
    <div id="travel" hidden><span role="status"></span><button id="skip">Skip</button></div>
    <section id="room" aria-labelledby="room-title" hidden>
      <button id="rotate" aria-label="Rotate exhibit">${icon('globe')}Rotate exhibit</button>
      <div class="room-content"><button id="leave">${icon('compass')}Back to campus</button><h2 id="room-title" tabindex="-1"></h2>
      <p></p><div id="resources"></div><a class="pill" id="browse" href="/">Browse collection</a></div>
    </section>
  </section>
  <dialog id="guidebook" aria-label="Exploring the campus"><div class="space-between"><h2>Explore the campus</h2>${button('close', 'Close guide', 'data-close')}</div>
    <p>Drag to look around. Walk with W A S D or the touch joystick. The up and down keys move, and left and right turn.</p>
    <p>Select a landmark, tap a building, or walk up its steps to enter. Press E near a door. The navigation menu can take you to all six halls.</p>
    <p>Drag an exhibit to turn it. Skip jumps to the end of a flight. Escape cancels it or returns you outside. Use the compass to return to the plaza.</p>
    <p>Map and List open the lighter views. In reduced motion, the map opens first and 3D visits are instant.</p>
  </dialog>
  <span class="sr" id="map-status" role="status"></span>`
}
const row = (key, [title, summary, ic]) =>
  `<a href="/${key}/" class="row ${key}">${ic ? icon(ic) : ''}<div><h2>${e(title)}</h2><p>${e(summary)}</p></div></a>`
export function directory() {
  return `<div class="wrap"><div class="space-between"><p class="eyebrow">Devon Akins</p><a class="pill" href="/campus/">${icon('map')}3D campus</a></div><h1>Campus directory</h1><a class="pill" href="/library/">Open the family library</a>
 <div class="rows directory">${Object.entries(places)
   .map(([k, v]) => row(k, v))
   .join('')}</div></div>`
}
export function place(key) {
  const [title, desc, ic, ids] = places[key]
  const items = ids
    .map((id) => {
      const [, type, title, summary] = notes[id]
      return `<a class="entry" href="/${id}/"><span class="kind">${e(type)}</span><div><h2>${e(title)}</h2><p>${e(summary)}</p></div>${icon(notes[id][5] ? 'settings' : 'book')}</a>`
    })
    .join('')
  return `<div class="wrap place ${key}"><div class="banner"><div><a href="/directory/" class="eyebrow">${icon("book")} Campus directory</a><h1>${title}</h1><p class="lede">${desc}</p></div><div class="campus-crop" aria-hidden="true"></div></div>
 ${key==='academy' ? '<div class="first-lesson"><strong>Learning together?</strong> Start with <a href="/clock/">clock arithmetic</a> for addition practice. For graphing, try <a href="/tangent/">the slope of a curve</a>. Both lessons let you change the numbers and check your prediction.</div>' : ''}<div class="space-between"><h2 class="eyebrow">${icon(ic)} ${key === 'academy' ? 'Learning resources' : 'Collection'}</h2><a href="/directory/" class="pill" data-search data-scope="${key}">${icon('search')}Search collection</a></div>
 ${key==="laboratory"?'<div class="further lab-index"><a href="/studio/">Formula Physics &amp; 3D studio</a><a href="/library/the-nervous-system/#explorer">Nervous system explorer</a></div>':""}
 <div class="rows">${key === 'academy' ? items : ''}${['academy','laboratory','observatory'].includes(key) ?
   `<a class="entry" href="/orbit-lab/"><span class="kind">Daily challenge</span><div><h2>Orbit Lab</h2><p>Match an orbit, watch the probe change speed and export the data.</p></div>${icon('scope')}</a>` : ''}${['academy','laboratory'].includes(key) ? [
   ['paddock','Racing lab','Formula Physics','Set up the car, drive the circuit or try four short physics challenges.'],
   ['lap-replay','Data analysis','Lap replay','Read a simulated speed trace and experiment with wing settings.'],
   ['explore','Visual math','Down the rabbit hole','Follow a bend in the track into polar coordinates, orbits and patterns.']
 ].map(([path,label,name,summary])=>`<a class="entry" href="/${path}/"><span class="kind">${label}</span><div><h2>${name}</h2><p>${summary}</p></div>${icon('flask')}</a>`).join('') : ''}${key === 'academy' ? '' : items}</div>${gaps[key] ? `<p class="note">${gaps[key]}</p>` : ''}
 <p class="door-note"><a href="/open-door/">Ask a question or suggest a resource</a></p><nav class="nearby" aria-label="Other destinations">${Object.entries(places)
   .filter(([k]) => key !== k)
   .map(([k, [t, , i]]) => link(k, icon(i) + t))
   .join('')}</nav></div>`
}
export const readingSettings = `<button class="pill" id="reading" aria-haspopup="dialog">${icon('settings')} Reading</button>
<dialog id="reader-dialog" aria-label="Reading preferences"><div class="space-between"><h2>Reading preferences</h2>${button('close', 'Close reading preferences', 'data-close')}</div>
${[
  ['theme', 'Page', ['Paper', 'Night', 'Contrast']],
  ['size', 'Text size', ['Standard', 'Large', 'Larger']],
  ['width', 'Line width', ['Standard', 'Narrow', 'Wide']],
  ['font', 'Typeface', ['Serif', 'Sans']],
]
  .map(
    ([id, label, items]) =>
      `<label>${label}<select name="${id}">${items.map((x) => `<option value="${x.toLowerCase()}">${x}</option>`).join('')}</select>${icon('down')}</label>`,
  )
  .join('')}
<div class="space-between"><button class="pill" data-default>Reset</button><button class="pill" data-close>Done</button></div></dialog>`
export function reading(key, body) {
  const profile = profiles[key],
    [placeId, type, title, summary] = notes[key] || ['', ...profile]
  const crumb = placeId
    ? link(placeId, icon(places[placeId][2]) + places[placeId][0])
    : link('', icon('compass') + 'Home')
  return `<article class="article ${key.replaceAll("/", "-")}">
 <div class="article-tools space-between">${crumb}${readingSettings}</div>

 <p class="eyebrow">${e(type)}</p><h1>${e(title)}</h1><p class="lede">${e(summary)}</p>
 ${key === 'contact' ? `<div class="actions"><a class="pill" href="mailto:hello@devonakins.com">Email Devon</a><button id="copy" class="pill">${icon('copy')}Copy address</button><span role="status"></span></div>` : ''}
 ${key==='books'?bookShelf():''}<div class="prose">${body}</div>${pitNotes(key)}
 ${notes[key]?'<p class="door-note"><a href="/open-door/">Have a question or a correction? Contact Devon.</a></p>':''}
 ${key==='about'?'<section class="workbench"><h2>Selected work</h2><a href="/formula-physics/">3D game development · Formula Physics</a><a href="/explore/">Interactive math visualizations · Down the rabbit hole</a><a href="/merit/">Software development · Merit</a><a href="/knowledge/">Information systems · Knowledge</a><a href="/research/">Cryptography and secure computing · Research</a><a href="/resume/">Professional experience · Résumé</a></section>':''}<div class="end">${crumb}</div></article>`
}
