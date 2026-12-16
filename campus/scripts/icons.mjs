const glyphs = {
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  replay:'<path d="M4 9a8.5 8.5 0 1 1 0 6M4 4v5h5"/><path d="M10 8v8l6-4z"/>',
  camera:'<path d="M4 7h3l1.5-3h7L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 3-3 2.5-3 5m0 3h.01"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18M5 6q7 3 14 0M5 18q7-3 14 0"/>',

  book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14"/>',
  flask:
    '<path d="M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14q2-1 4 0t4 0"/>',
  scope:
    '<path d="m3 10 13-7 4 8-14 5zm13-7 2-1 4 9-2 1M4 12l-2 1 1 3 2-1m7-1-5 8m6-8 5 8m-5-8v5"/>',
  archive: '<path d="M2 9 12 3l10 6zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10m-4-14 8-4M7 5l10 5v4"/>',
  feather:
    '<path d="M3 21 15 9m-9 9v-6l8-8a4.4 4.4 0 0 1 6 6l-2 2h-4l2 2-4 4z"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  map: '<path d="m2 5 7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" stroke-width="2"/>',
  wave: '<path d="M2 11v3m4-7v11m4-15v18m4-13v9m4-12v14m4-9v4"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  focus:
    '<path d="M8 4H4v4m12-4h4v4m0 8v4h-4M8 20H4v-4"/><circle cx="12" cy="12" r="3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  motion: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  play: '<path d="m7 4 12 8-12 8z"/>',
  settings:
    '<path d="M4 8h7m4 0h5M4 16h2m4 0h10"/><circle cx="13" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>',
}
export function icon(id) {
  if (!glyphs[id]) throw Error('Unknown icon ' + id)
  return (
    '<svg aria-hidden="true" class="icon i-' +
    id +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    glyphs[id] +
    '</svg>'
  )
}
