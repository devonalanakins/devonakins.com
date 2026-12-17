import { icon } from './icons.mjs'
export function masthead(links) {
  return `<header class="masthead"><div class="bounds">
<a class="signature" href="/" aria-label="Devon Alan Akins home"><img src="/assets/bookmark.svg" alt="" width="44" height="42">Devon Akins</a>
<nav aria-label="Main">${links}</nav>
<div class="tools-ed">
<a data-search href="/directory/" aria-label="Search">${icon('search')}</a>
<button id="appearance" aria-label="Change appearance" hidden>
<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></g></svg>
</button>
<a class="door-link" href="/open-door/" aria-label="Contact Devon">Contact</a>
<button aria-label="Open navigation" id="open-nav" aria-haspopup="dialog" aria-controls="navigator">${icon('menu')}</button>
</div></div></header>`
}
