// Public Laboratory and Arcade shells share one seasonal layer.
export function winterHead(source = "/src/seasonal") {
  return '<link rel="stylesheet" href="' + source + '/florida-winter.css">' +
    '<script type="module" src="' + source + '/snow.ts"></script>';
}

export function winterBar({ arcade = false } = {}) {
  return '<div class="florida-winter-bar"><div class="florida-winter-row">' +
    '<p><a href="/christmas/">' + (arcade ? 'Christmas ’93' : 'Christmas ’93 Arcade') + '</a>' +
    '<span>Central Florida</span></p>' +
    '<button class="florida-snow-control" type="button" aria-pressed="false" data-florida-snow-toggle hidden>' +
    '<span aria-hidden="true">✦</span> Snowfall</button></div></div>' +
    '<div class="florida-snow" data-florida-snow aria-hidden="true" hidden></div>';
}

export function floridaPostcard() {
  return '<section class="florida-postcard" aria-labelledby="florida-postcard-title">' +
    '<div class="florida-postcard-inner">' +
    '<p class="florida-postcard-place">Central Florida · Christmas ’93</p>' +
    '<h2 id="florida-postcard-title">Snow under<br>the palm trees.</h2>' +
    '<p>Disney storybook lights, Universal-style movie magic and the glow of a CRT after the park closes. A little Florida Christmas, with room for the garage, the game shelf and a good story.</p>' +
    '<a href="/christmas/">Step into the Arcade <span aria-hidden="true">→</span></a></div></section>';
}
