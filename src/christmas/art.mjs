const illustrations = {
  portrait: '<path d="M53 125V30h134v95M44 39V21h25m102 0h25v18M44 115v18h25m102 0h25v-18"/><circle cx="120" cy="63" r="21"/><path d="M80 113c4-22 20-31 40-31s36 9 40 31"/>',
  postcard: '<rect x="39" y="31" width="162" height="94" rx="3"/><path d="M120 41v74m16-31h45m-45 14h45m-45 14h31M49 107l20-34 14 13 12-19 15 40z"/><rect x="161" y="44" width="24" height="25" rx="1"/><path d="M165 57h16m-8-8v16"/>',
  window: '<path d="M65 123V57a55 40 0 0 1 110 0v66zm-12 0h134m-67-105v105M65 63h110M65 94h110"/><path d="M75 108l20-23 14 15m20 1 17-29 18 23"/><circle cx="98" cy="44" r="8"/><path d="M147 43h5m-2.5-2.5v5m10 4h5m-2.5-2.5v5"/>',
  letter: '<path d="M48 49h144v78H48zm1 1 71 55 71-55M49 126l43-43m99 43-43-43"/><path d="M73 49V24h95v25M88 35h63"/><circle cx="120" cy="101" r="13" fill="#74303b" stroke="#74303b"/><path d="m115 100 4 4 7-8" stroke="#f6ecd8"/>',
  map: '<path d="m42 45 52-19 50 20 54-19v87l-54 19-50-19-52 19zm52-19v88m50-68v87"/><path d="M58 108c27 4 25-42 48-39 12 2 22 43 41 34 10-4 12-31 30-42" stroke-dasharray="3 5"/><circle cx="58" cy="108" r="5" fill="#faeed4"/><path d="m171 52 13 13m0-13-13 13m-91-14-7-10-6 10m96 67 7-10 7 8"/>',
  mistletoe: '<path d="M120 18c-8 30-9 50-5 69m5-67c8 29 17 52 36 65m-36-64c18 18 8 34 14 68m-15-67c-18 14-24 38-38 58"/><path d="M115 80c-28 12-42-1-53-19 22-3 41 1 53 19Zm18 9c-26 7-33 22-29 38 14-9 24-21 29-38Zm13-12c19-12 32-6 42 4-18 7-29 5-42-4Zm12 10c23 4 32 16 35 34-18-7-30-17-35-34Z" fill="#53704e"/><path d="M119 22c-24-25-29-3-17 2l17-2c19-22 29-9 19-1zm0 0-12 22m12-22 12 19" stroke="#74303b" stroke-width="3"/><g fill="#f6ecd8" stroke="#8b7451"><circle cx="126" cy="74" r="6"/><circle cx="136" cy="78" r="6"/><circle cx="128" cy="84" r="5"/></g>',
};

export function illustration(kind) {
  return `<svg viewBox="0 0 240 154" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${illustrations[kind]}</svg>`;
}
