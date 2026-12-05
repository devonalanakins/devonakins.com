const marks = {
  orbit: '<path d="M3 20C4 9 11 4 22 5M7 21C9 11 15 4 23 3M3 3v6m-3-3h6"/>',
  home: '<path d="m2 11 10-8 10 8M5 10v11h5v-6h4v6h5V10"/>',
  layers: '<path d="m12 3 10 5-10 5-10-5 10-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  flask: '<path d="M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/>',
  code: '<path d="m7 6-5 6 5 6m10-12 5 6-5 6m-3-15-4 18"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 18h4"/>',
  audio: '<path d="M3 11v2m4-5v8m5-13v18m5-13v8m4-5v2"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M3 21v-2a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>',
  system: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m10 6-6 6 6 6M4 12h16"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  document: '<path d="M6 2h8l5 5v15H6ZM14 2v6h5M9 12h7m-7 4h7"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
};

export function portfolioIcon(name) {
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + marks[name] + '</svg>';
}

const primary = [
  ["/", "Home", "home"], ["/work/", "Work", "layers"], ["/research/", "Research", "flask"],
  ["/developer/", "Developer", "code"], ["/studio/", "Studio", "audio"], ["/about/", "About", "person"],
];
const compactPrimary = new Set(["/", "/work/", "/research/", "/studio/"]);
const extra = [
  ["/resume/", "Résumé"], ["/watch/", "Watch"], ["/podcast/", "Podcast"], ["/live/", "Live"],
  ["/setup/", "Studio setup"], ["/learn/", "Learn"], ["/courses/", "Courses"], ["/writing/", "Writing"],
  ["/activity/", "Activity"], ["/systems/", "Systems"], ["/fieldnotes/", "Fieldnotes"],
  ["/listening/", "Listening"], ["/index/", "Search"], ["/contact/", "Contact"], ["/christmas/", "Christmas ’93 Arcade"],
];
const studioPaths = ["/watch/", "/podcast/", "/live/", "/setup/", "/workshop/"];

function currentSection(path) {
  if (path === "/resume/" || path === "/portfolio/" || path === "/systems/") return "/work/";
  if (studioPaths.some(route => path.startsWith(route))) return "/studio/";
  return primary.find(([route]) => route === path || (route !== "/" && path.startsWith(route)))?.[0];
}

export function portfolioAppearance() {
  return '<label class="pf-appearance" data-pf-appearance hidden><span class="pf-visually-hidden">Appearance</span>' +
    ['system','light','dark'].map(mode => '<span class="pf-mode pf-mode-' + mode + '">' + portfolioIcon(mode === 'light' ? 'sun' : mode === 'dark' ? 'moon' : 'system') + '</span>').join('') +
    '<select data-lab-theme-select data-portfolio-appearance><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>';
}

export function renderPortfolioHeader(path, {settings = ""} = {}) {
  const current = currentSection(path);
  function links(items, icons) {
    return items.map(([href,label,icon]) => '<a href="' + href + '"' +
      (icons && compactPrimary.has(href) ? ' data-pf-compact' : '') +
      (href === path ? ' aria-current="page"' : icons && href === current ? ' aria-current="location"' : '') +
      '>' + (icons ? portfolioIcon(icon) : '') + '<span>' + label + '</span></a>').join("");
  }
  return '<header class="pf-header"><a class="pf-brand" href="/" aria-label="DevonAkins.com home">' +
    portfolioIcon("orbit") + '<span>DevonAkins.com</span></a><nav class="pf-primary" aria-label="Primary navigation">' +
    links(primary,true) + '</nav>' + portfolioAppearance() +
    '<details class="pf-menu mobile-menu"><summary>' + portfolioIcon("menu") +
    '<span class="pf-visually-hidden">Menu</span></summary><nav aria-label="Site menu">' +
    links(primary,false) + links(extra,false) + settings + '</nav></details></header>';
}

export function renderPortfolioFooter(extraContent = "") {
  return '<footer class="pf-footer"><strong>Devon Alan Akins</strong><nav aria-label="Footer navigation">' +
    extra.filter(([route]) => !["/courses/","/setup/","/listening/","/fieldnotes/"].includes(route))
      .map(([href,label])=>'<a href="' + href + '">' + label + '</a>').join('') +
    '<a href="https://github.com/devonalanakins">GitHub</a></nav>' + extraContent + '</footer>';
}
