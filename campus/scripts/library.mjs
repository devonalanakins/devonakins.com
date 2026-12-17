import { subjects, articles, books, publication } from '../content/library.mjs'
import { escape as e, renderMarkdown } from './markdown.mjs'
import { icon } from './icons.mjs'
import { readFileSync } from 'node:fs'
const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const routes = Object.keys(articles)
const articleURL = (id) => '/library/' + id + '/'
const label = (id) => e(subjects[id][0])
const shelf = (id) => (id === 'writing' ? '/books/' : '/library/' + id + '/')
const bookKeys = Object.keys(books)
function card(id) {
  return `<a class="subject" href="${shelf(id)}"><img src="/assets/${id}.webp" width="758" height="502" alt=""><span>${label(id)}</span><i>${arrow}</i></a>`
}
function row(id) {
  const [subject, title, summary] = articles[id]
  return `<a class="essay" href="${articleURL(id)}"><span class="cap">${label(subject)}</span><div><h2>${e(title)}</h2><p>${e(summary)}</p></div>${arrow}</a>`
}
function heading(title, href, more) {
  return `<div class="section-head"><h2>${title}</h2><a href="${href}">${more} ${arrow}</a></div>`
}
function cover(id) {
  return `<div aria-hidden="true" class="cover ${id}"><small>Devon Alan Akins</small><span>${books[id][0]}</span><div class="ornament"></div></div>`
}
export function bookShelf() {
  return `<section class="book-list">${bookKeys.map((id) => `<a href="/books/${id}/">${cover(id)}<span class="cap">${id === bookKeys[0] ? 'Working title' : 'In development'}</span><h2>${books[id][0]} ${arrow}</h2><p>${books[id][1]}</p></a>`).join('')}</section>`
}
export function front() {
  return `<section class="intro"><img class="study" src="/assets/study.webp" width="1984" height="794" alt="" fetchpriority="high"><div class="bounds">
  <div class="cap">Father <b>·</b> Author <b>·</b> Educator</div>
  <h1>Understanding ourselves.<br><em>Raising better generations.</em></h1>
  <p>I’m Devon Akins. I write about the brain, fatherhood and the everyday work of building a healthier home.</p>
  <div class="choices"><a class="primary" href="/library/">Explore the library ${arrow}</a><a class="secondary" href="/about/">About me</a></div>
 </div></section>
 <div class="bounds">
  <section class="shelves">${heading('Explore by topic', '/library/', 'View all articles')}<div class="topics">${Object.keys(subjects).map(card).join('')}</div></section>
  <section class="features">${heading('From the library', '/library/', 'Full library')}${routes.slice(0, 3).map(row).join('')}</section>
  <section class="lab-teaser"><img width="758" height="502" loading="lazy" alt="" src="/assets/mind.webp">
   <div><div class="cap">Interactive lesson</div><h2>How do you feel a key in your pocket?</h2><p>Trace touch, movement and automatic responses through the nervous system, one signal at a time.</p><a class="primary" href="/library/the-nervous-system/#explorer">Follow a signal ${arrow}</a></div>
  </section>
  <section class="desk">${heading('On my writing desk', '/books/', 'Books &amp; essays')}${bookShelf()}</section>
  <section class="features">${heading('The Laboratory', '/laboratory/', 'All experiments')}
   <div class="projects">${[
     [
       'studio',
       'velocity',
       'Formula Physics',
       'Drive the Alpine Circuit and explore the 3D studio.',
     ],
     [
       'orbit-lab',
       'sky',
       'Orbit Lab',
       'Find an orbit and try the daily challenge.',
     ],
     [
       'campus',
       'campus',
       'Visit the campus',
       'Step inside the six learning halls in 3D.',
     ],
   ]
     .map(
       ([k, img, title, desc]) =>
         `<a href="/${k}/"><img src="/assets/${img}.webp" alt="" loading="lazy"><h3>${title} ${arrow}</h3><p>${desc}</p></a>`,
     )
     .join('')}</div>
   <div class="further"><a href="/academy/">Free lessons</a><a href="/clock/">Clock arithmetic</a><a href="/paddock/">Racing labs</a><a href="/workshop/">Software</a><a href="/resume/">Résumé</a></div>
  </section>
 </div>`
}
function library(filter = '') {
  return `<div class="bounds collection"><div class="cap">Devon Akins</div><h1>${filter ? label(filter) : 'The Library'}</h1>
 <p class="lede">${filter ? subjects[filter][1] : 'Free articles and hands-on lessons for parents and curious readers.'}</p>
 <nav class="filters" aria-label="Filter articles">${['', 'mind', 'parenthood', 'regulation'].map((id) => `<a href="${id ? shelf(id) : '/library/'}" ${id === filter ? 'aria-current="page"' : ''}>${id ? label(id) : 'All articles'}</a>`).join('')}<a href="/books/">Books &amp; Essays</a></nav>
 <div class="features">${routes
   .filter((id) => !filter || articles[id][0] === filter)
   .map(row)
   .join('')}</div>
 <div class="further"><a href="/directory/">Campus directory</a><a href="/academy/">Math &amp; science lessons</a><a href="/journal/">Journal</a><a href="/laboratory/">Experiments</a></div></div>`
}
const paths = [
  [
    'Touch',
    ['Fingertip', 'Sensory nerves', 'Spinal cord', 'Brain'],
    'Pressure from the key activates receptors in the skin. Sensory signals travel through peripheral nerves into the spinal cord and up to the brain. Different brain areas help you recognize a familiar shape.',
  ],
  [
    'Movement',
    ['Brain', 'Spinal cord', 'Motor nerves', 'Hand muscles'],
    'You decide to pick up the key. Signals from the brain influence motor neurons in the spinal cord. Their axons carry signals out to muscles that close your hand. Touch continues to guide your grip.',
  ],
  [
    'Automatic response',
    ['Brainstem', 'Vagus nerve', 'Cardiac ganglia', 'Heart'],
    'As activity settles, parasympathetic signals can slow the heartbeat. One route starts in the brainstem and travels through the vagus nerve to small clusters of nerve cells near or in the heart. Other pathways also influence heart rate.',
  ],
]
function explorer() {
  return `<section class="signal" id="explorer" aria-label="Interactive signal explorer"><div class="cap">Nervous system explorer</div>
 <h2>Follow a signal</h2><p>Choose a pathway to see where the signal travels.</p>
 <div class="switches" role="group" aria-label="Signal pathway" hidden>${paths.map(([title], i) => `<button aria-pressed="${i === 0}" aria-controls="path-${i}">${title}</button>`).join('')}</div>
 <div aria-live="polite">${paths
   .map(
     (
       [title, list, desc],
       i,
     ) => `<div id="path-${i}" class="pathway"><h3>${title}</h3>
 <ol>${list.map((item) => `<li>${item}</li>`).join('')}</ol><p>${desc}</p></div>`,
   )
   .join('')}</div>
 <small>Simplified pathways. Each step can involve many cells and connections.</small></section>`
}
export function publishLibrary(emit, settings) {
  emit(
    'library',
    'The Library',
    'Free articles on parenting, behavior and the brain.',
    library(),
    { kind: 'edition-index' },
  )
  for (const [id, [title, summary]] of Object.entries(subjects)) {
    if (id !== 'writing')
      emit('library/' + id, title, summary, library(id), {
        kind: 'edition-index',
        photo: id,
      })
  }
  for (const [id, [category, title, summary]] of Object.entries(articles)) {
    const key = 'library/' + id
    const text = readFileSync('content/' + key + '.md', 'utf8')
    const body = text
      .split(':::pathway')
      .map((s) => renderMarkdown(s))
      .join(explorer())
    const next = routes.find((x) => x !== id && articles[x][0] === category)
    emit(
      key,
      title,
      summary,
      `<article class="article piece"><div class="article-tools space-between"><a href="/library/">${icon('book')} The Library</a>${settings}</div>
   <a class="cap" href="${shelf(category)}">${label(category)}</a><h1>${e(title)}</h1>
   <p class="lede">${e(summary)}</p><div class="byline">By Devon Alan Akins <span>·</span> <time datetime="${publication}">December 17, 2026</time> <button data-share hidden>${icon('copy')} Copy link</button><span role="status"></span></div>
   <img class="opening" src="/assets/${category}.webp" width="758" height="502" alt="">
   <div class="prose">${body}</div>
   <aside>Independent educational writing with illustrative examples. For individual care, consult a qualified professional. <a href="/contact/">Suggest a correction</a></aside>
   <div class="cap">Read next</div>${row(next)}</article>`,
      { kind: 'reading', photo: category, article: true },
      text,
    )
  }
  for (const [id, [title, summary]] of Object.entries(books)) {
    const key = 'books/' + id,
      text = readFileSync('content/' + key + '.md', 'utf8')
    emit(
      key,
      title,
      summary,
      `<article class="article"><div class="article-tools space-between"><a href="/books/">${icon('book')} All books</a>${settings}</div>
   <div class="book-head">${cover(id)}<div><div class="cap">${id === bookKeys[0] ? 'Working title' : 'In development'}</div><h1>${title}</h1><p class="lede">${summary}</p></div></div>
   <div class="prose">${renderMarkdown(text)}</div></article>`,
      { kind: 'reading', photo: 'writing' },
      text,
    )
  }
}
