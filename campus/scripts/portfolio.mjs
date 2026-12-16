import { icon } from './icons.mjs'

const projects = [
  ['clock', 'Math for families', 'Arithmetic on a clock', 'Start at 12 and jump four hours at a time. How many jumps bring you back?', 'clock'],
  ['paddock', 'Physics lab', 'Formula Physics', 'Drive a lap, then use your speed trace to see where you started braking.', 'alpine'],
  ['research/cryptographic-migration', 'Research note', 'How long must a secret last?', 'Why the lifetime of a message matters when choosing how to protect it.', 'room-0'],
]

// The three vertices are 12, 4 and 8 on a standard clock.
function clock() {
  const marks = Array.from({ length: 60 }, (_, i) =>
    '<path transform="rotate(' + i * 6 + ')" d="M0 -98v' + (i % 5 ? 4 : 9) + '"/>').join('')
  return `<svg viewBox="-180 -102 360 204" aria-hidden="true" class="dial">
    <g fill="none" stroke="#8fcce2" stroke-width="1">
      <circle r="102"/><circle r="86" opacity=".5"/>${marks}
      <path d="M0 -67L58.024 33.5H-58.024Z" stroke="#ffda91" stroke-width="2"/>
    </g><g fill="#fce6b6"><circle cy="-67" r="4"/><circle cx="58.024" cy="33.5" r="4"/><circle cx="-58.024" cy="33.5" r="4"/></g>
    <g text-anchor="middle" fill="#fff"><text y="-73">12</text><text x="69" y="44">4</text><text x="-69" y="44">8</text></g></svg>`
}

export function portfolio() {
  return `<section class="intro" aria-labelledby="name">
    <img src="/assets/library.webp" alt="" fetchpriority="high">
    <div class="intro-copy">
      <h1 id="name">Devon Akins</h1>
      <p class="roles"><span>Software developer</span><span class="separator"> · </span><span>Independent researcher · Writer</span></p>
      <p class="hello">I build software and write about mathematics. Here you can try my experiments, read my research, or work through a free lesson with your kids.</p>
      <div class="paths"><a href="/academy/">${icon('book')}Free lessons</a><a href="/about/">About my work</a></div>
    </div>
  </section>
  <a class="orbit-invite" href="/orbit-lab/">
    <img src="/assets/room-3.webp" alt="">
    <div><small>Daily challenge</small><h2>Orbit Lab</h2>
    <p>Can you match a spacecraft’s orbit with just two controls? Try a new target each day.</p></div>
    <strong>${icon('scope')}Try today’s orbit</strong>
  </a>
  <section class="selections" aria-labelledby="featured">
    <div class="section-head"><h2 id="featured">Selected work</h2><a href="/directory/">Browse the library</a></div>
    <div class="features">${projects.map(([slug, label, title, description, src]) =>
      `<a href="/${slug}/"><div class="visual">${src === 'clock' ? clock() : `<img src="/assets/${src}.webp" alt="">`}</div>
       <span>${label}</span><h3>${title}</h3><p>${description}</p></a>`).join('')}</div>
  </section>
  <section class="work-links" aria-labelledby="more">
    <div><h2 id="more">Beyond the lab</h2>
      <p>I lead operations and technology at Nona Neuropsychology. My independent research and teaching are separate from the practice.</p>
      <a href="/resume/">View my résumé</a>
    </div>
    <nav aria-label="More work"><a href="/workshop/">${icon('box')}Open-source software</a>
    <a href="/journal/">${icon('feather')}Essays and fieldnotes</a>
    <a href="/books/">${icon('archive')}Books in progress</a>
    <a href="/open-door/">${icon('feather')}The Open Door · Ask or get involved</a>
    <a href="/campus/">${icon('map')}Visit the 3D campus</a></nav>
  </section>`
}
