import { winterBar, winterHead } from "../seasonal/florida-winter.mjs";
import { chapters, wishes, publicWishes } from "./content.mjs";
import { publicChapters, inscription } from "./public-content.mjs";
import { illustration } from "./art.mjs";
import { renderGiftTrack, renderPrivateSoundtrack } from "./soundtrack.mjs";

const chapterURL = (chapter) => "#" + chapter.id;
const text = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const star = '<span class="stamp" aria-hidden="true">✧</span>';
const outArrow = '<svg class="out-arrow" viewBox="0 0 14 14" width="12" height="12" aria-hidden="true" focusable="false"><path d="M3 11l8-8M5 3h6v6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const lights = '<div class="lights" aria-hidden="true"></div>';
const privateSnow = `<div class="family-snow-setting"><label for="family-snow-enabled">Animated snowfall</label><input type="checkbox" id="family-snow-enabled" checked></div><div class="family-snow" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--x:${(i*37+11)%100}%;--delay:-${i*1.9}s;--duration:${12+i%7*2}s;--flake:${2+i%4}px"></i>`).join("")}</div>`;
const summary = "Synthetic development preview. Selections and bookmarks stay in this browser.";

function frame({ title, kind, content, privateEdition, publicEdition }) {
  const relative = kind === "entry" ? "." : "..";
  const source = kind === "entry" ? "../../src/christmas" : "../../../src/christmas";
  const style = privateEdition ? relative + "/assets/christmas-theme.css" : source + "/theme.css";
  const module = privateEdition ? relative + "/assets/" + kind + ".js" : source + "/" + kind + ".ts";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1${publicEdition ? ", viewport-fit=cover" : ""}">
  ${publicEdition && kind === "entry"
    ? '<meta name="description" content="Unwrap a Florida Christmas ’93 gift and open Our Adventure Book.">'
    : '<meta name="robots" content="noindex, nofollow, noarchive">'}
  ${publicEdition ? `<link rel="canonical" href="https://devonakins.com/christmas/${kind === "book" ? "book/" : ""}">` : ""}
  <meta name="theme-color" content="#162a22">
  <meta name="referrer" content="no-referrer">
  <title>${text(title)} · Christmas ’93</title>
  <link rel="stylesheet" href="${style}">
  ${publicEdition ? `<link rel="stylesheet" href="${source}/adventure.css">` : !privateEdition && kind === "entry" ? `<link rel="stylesheet" href="${source}/fallback-room.css">` : ""}
  <script type="module" src="${module}"></script>
  ${publicEdition ? winterHead(kind === "entry" ? "../../src/seasonal" : "../../../src/seasonal") : ""}
</head>
<body class="${kind}"${publicEdition ? ' data-christmas-gift' : ""}>
  <a class="skip" href="#main">Skip to content</a>
  ${publicEdition ? winterBar({ arcade: true }) : privateSnow}
  ${content}
</body>
</html>`;
}

function header({ book = false } = {}) {
  return `<header class="mast">
    <a class="identity" href="${book ? "../" : "#main"}">
      <span class="monogram" aria-hidden="true">D</span>
      <span>Devon Akins<small>Christmas ’93</small></span>
    </a>
    <nav class="mast-links" aria-label="Site">
      ${book ? '<a href="../#main" data-close-book>Close book</a>' : ""}
      <a href="https://devonakins.com/">DevonAkins.com ${outArrow}</a>
    </nav>
  </header>`;
}

const countdown = `<section class="christmas-countdown" data-countdown aria-labelledby="countdown-title">
  <div class="countdown-heading">
    <h2 id="countdown-title">Christmas countdown</h2>
    <time datetime="12-25">December 25</time>
  </div>
  <div class="countdown-grid" role="timer" aria-label="Time until Christmas" data-countdown-grid hidden>
    ${["Days", "Hours", "Minutes", "Seconds"].map((name) => `<div class="countdown-cell"><b data-unit>00</b><span>${name}</span></div>`).join("")}
  </div>
  <p class="christmas-greeting" data-christmas-greeting hidden>Merry Christmas!</p>
</section>`;

const gameShelf = `<section class="game-shelf" aria-labelledby="game-shelf-title">
  <div class="shelf-heading">
    <h2 id="game-shelf-title">My game shelf</h2>
    <p>A few of the worlds I keep coming back to.</p>
  </div>
  <div class="save-files">
    <details class="save-file save-blue">
      <summary><span>Hammer Editor</span><small>Half-Life maps and modding</small></summary>
      <p>Building in Hammer is part of why I love making digital places you can walk into. Look over by the chair for the wireframe level on the wall.</p>
    </details>
    <details class="save-file save-purple">
      <summary><span>Skyrim, WoW &amp; D&amp;D</span><small>Roleplaying worlds</small></summary>
      <p>Skyrim, World of Warcraft, and D&amp;D all deserve a spot on my shelf. There’s a purple d20 on the end table if you look close.</p>
    </details>
    <details class="save-file save-red">
      <summary><span>Donkey Kong</span><small>Arcade nights</small></summary>
      <p>The glowing CRT and little controller are my nod to Donkey Kong. The platform level on the screen is an original miniature.</p>
    </details>
  </div>
</section>`;

export function renderEntry(edition, { publicEdition = false } = {}) {
  if (edition && publicEdition) throw new Error("A private edition cannot be published");
  const bookChapters = edition?.chapters ?? (publicEdition ? publicChapters : chapters);
  const dedication = edition?.dedication ?? (publicEdition ? "Through M87 and back." : "For my favorite adventure.");
  return frame({
    privateEdition: !!edition, publicEdition,
    title: "Our Adventure Book",
    kind: "entry",
    content: `
    ${header()}
    <main class="entry-main" id="main" tabindex="-1">
      ${lights}
      <section class="gift-scene" aria-labelledby="entry-title"${publicEdition ? " data-public-arcade" : ""}>
        <div class="room" aria-hidden="true">
          <div class="window-flurry">${Array.from({ length: 10 }, (_, index) => `<i style="--snow:${index}"></i>`).join("")}</div>
        </div>
        <div class="diorama" data-diorama-stage aria-hidden="true"></div>
        <div class="gift-copy">
          <p class="eyebrow">${publicEdition ? "CHRISTMAS ’93 · CENTRAL FLORIDA" : "A Christmas save file"}</p>
          <h1 id="entry-title">${publicEdition ? "Our Adventure<br> <em>Book</em>" : "Our<br> Adventure <em>Book</em>"}</h1>
          <p class="dedication">${text(dedication)}</p>
          ${publicEdition ? "" : '<p class="intro-copy">A little piece of my life in six chapters. There’s a letter tucked into the last page.</p>'}
          <div class="entry-actions">
            <button class="button primary" data-unwrap type="button" hidden${publicEdition ? ' aria-describedby="gift-track-description"' : ""}>Unwrap the gift <span aria-hidden="true">→</span></button>
            <a class="button secondary" href="./book/${chapterURL(bookChapters[0])}">Open the book</a>
            ${publicEdition ? "" : '<button class="button quiet" data-unwrap-music type="button" hidden>Unwrap with music</button>'}
          </div>
          <a class="letter-link" data-resume hidden>Resume bookmarked page</a>
          <a class="letter-link" href="./book/${chapterURL(bookChapters.at(-1))}">Go straight to the letter ${outArrow}</a>
          ${publicEdition ? '<details class="scene-options"><summary>Scene effects</summary>' : ""}
          <div class="effect-controls" hidden>
            ${publicEdition ? "" : '<button class="button quiet" data-sound type="button" aria-pressed="false">Sound</button>'}
            <button class="button quiet" data-motion type="button" aria-pressed="false">Pause effects</button>
            <button class="button quiet" data-render-mode type="button" aria-pressed="false" hidden>3D scene</button>
          </div>
          ${publicEdition ? "</details>" : ""}
          <p id="gift-track-description" class="${publicEdition ? "sr-only" : "gift-track-note"}">${publicEdition ? "Unwrap to open the soundtrack with the book. Apple Music may require Play." : "Gift soundtrack: If You Can’t Hang · Sleeping With Sirens. Choose music to load the Apple Music player after the reveal."}</p>
          <p class="sr-only" role="status" data-opening-status></p>
        </div>
        ${countdown}
        <div class="gift-art" aria-hidden="true">
          <div class="burst">
            ${Array.from({ length: 18 }, (_, index) => `<i style="--i:${index}"></i>`).join("")}
          </div>
          <div class="gift-cover miniature"><span>Our Adventure<br>Book</span>${star}</div>
          <div class="present">
            <div class="present-base"></div>
            <div class="present-lid"></div>
            <div class="ribbon"><i></i><b></b></div>
            <div class="gift-tag">For you</div>
          </div>
        </div>
      </section>
      ${publicEdition ? "" : gameShelf}
      ${edition || publicEdition ? "" : '<p class="preview-foot">Synthetic development preview</p>'}
    </main>`,
  });
}

function keepsake(chapter) {
  return `<details class="keepsake-note">
    <summary>${star}<span>Discover a keepsake</span></summary>
    <div class="keepsake-inside">
      <strong>${text(chapter.keepsake.name)}</strong>
      <p>${text(chapter.keepsake.note)}</p>
      <button class="button paper-button" type="button" data-collect="${chapter.id}" aria-pressed="false" hidden>Keep ${text(chapter.keepsake.name.toLowerCase())}</button>
    </div>
  </details>`;
}

function photoFigure({ key, alt, width, height, caption }) {
  return `<figure class="photo">
    <div class="photo-inset">
      <img src="../media/${text(key)}" alt="${text(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">
    </div>
    <figcaption>${text(caption)}</figcaption>
  </figure>`;
}

const motifPaths = {
 orbit: '<circle cx="16" cy="16" r="5"/><ellipse cx="16" cy="16" rx="14" ry="7" transform="rotate(-34 16 16)"/><path d="M25 3v6m-3-3h6"/>',
 star: '<path d="m16 3 4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/>',
 castle: '<path d="M4 28V13h5V7h5v8h4V7h5v6h5v15H4zm9 0v-7h6v7M9 7l2.5-4L14 7m4 0 2.5-4L23 7"/>',
 ticket: '<path d="M3 9h26v6a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6zM21 11v3m0 4v3"/>',
 screen: '<rect x="3" y="5" width="26" height="19" rx="3"/><path d="M12 28h8m-4-4v4M11 10l10 5-10 5z"/>',
 heart: '<path d="M16 27C5 21 1 15 5 9c3-5 8-5 11 0 3-5 8-5 11 0 4 6 0 12-11 18z"/>',
 paw: '<ellipse cx="16" cy="22" rx="8" ry="6"/><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="20" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="12" rx="3" ry="4"/>',
 record: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="1"/><path d="M7 12a10 10 0 0 1 8-6m10 14a10 10 0 0 1-8 6"/>',
 book: '<path d="M16 7Q9 2 3 6v20q6-4 13 1 7-5 13-1V6q-6-4-13 1zm0 0v20"/>',
 game: '<path d="M10 8h12c5 0 8 5 8 12 0 7-5 8-9 1H11c-4 7-9 6-9-1 0-7 3-12 8-12zm-3 8h9m-4.5-4.5v9m10-6h1m3 4h1"/>',
};
function motifShelf(chapter) {
  return `<aside class="adventure-motifs" aria-label="Chapter details">${chapter.motifs.map(([kind,label,description])=>`<div class="adventure-motif"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${motifPaths[kind]}</svg><div><strong>${text(label)}</strong><span>${text(description)}</span></div></div>`).join("")}</aside>`;
}
function cosmicInscription(finale = false) {
  return `<aside class="${finale ? "final-inscription" : "cosmic-inscription"}" aria-label="A dedication from Devon Alan Akins">
    ${finale ? "" : `<svg class="galaxy-mark" viewBox="0 0 180 120" aria-hidden="true"><defs><radialGradient id="m87-glow"><stop stop-color="#fff4c4"/><stop offset=".25" stop-color="#f5b969"/><stop offset=".65" stop-color="#9e4c3b"/><stop offset="1" stop-color="#15233b" stop-opacity="0"/></radialGradient></defs><g transform="translate(89 60) rotate(-23)"><ellipse rx="82" ry="35" fill="url(#m87-glow)"/><ellipse rx="55" ry="23" fill="none" stroke="#e8b777" stroke-width="7" opacity=".65"/><ellipse rx="22" ry="13" fill="#111c32"/><ellipse rx="65" ry="29" fill="none" stroke="#e8d3a4" stroke-width=".8" stroke-dasharray="2 6"/></g><g fill="#f5e9c6"><circle cx="18" cy="17" r="1.8"/><circle cx="150" cy="23" r="1.3"/><circle cx="145" cy="92" r="1.7"/><circle cx="36" cy="104" r="1"/><circle cx="163" cy="67" r="1"/></g></svg>`}
    <div><p class="cosmic-kicker">A Christmas dedication · M87</p><blockquote><p>${text(inscription)}</p><cite>Devon Alan Akins</cite></blockquote></div>
  </aside>`;
}
const popups = [
  ["constellation", "A constellation for you"],
  ["gate", "A ticket to somewhere magical"],
  ["home", "Christmas at home"],
  ["record", "A record for the quiet evenings"],
  ["islands", "A map of possibilities"],
  ["galaxy", "The galaxy at the end of the book"],
];
const roman = ["I", "II", "III", "IV", "V", "VI"];

function paperTheater(index) {
  const [scene, label] = popups[index];
  return `<figure class="paper-theater" data-scene="${scene}">
    <div class="paper-scene" aria-hidden="true"></div>
    <figcaption>${label}</figcaption>
    <button type="button" class="theater-turn" data-theater-turn hidden>Rotate ${scene === "galaxy" ? "the galaxy" : "the pop-up"}</button>
  </figure>`;
}
function wishMap(publicEdition) {
  return `<div class="wishes${publicEdition ? " adventure-map" : ""}">
    <h3>${publicEdition ? "Where shall we go next?" : "Ideas to bookmark"}</h3>
    <ul>${(publicEdition ? publicWishes : wishes).map(({ id, label }) => `<li><span data-wish-fallback>${text(label)}</span><button type="button" class="button paper-button" data-wish="${id}" aria-pressed="false" hidden>${text(label)}</button></li>`).join("")}</ul>
  </div>`;
}

function chapterPage(chapter, index, privateEdition, publicEdition) {
  const folio = index * 2 + 1;
  const photos = chapter.photos?.map(photoFigure).join("") ?? "";
  return `<article class="spread" id="${chapter.id}" aria-labelledby="${chapter.id}-heading">
    <div class="page verso">
      <p class="eyebrow page-label">Chapter ${publicEdition ? roman[index] : "0" + (index + 1)} <span aria-hidden="true">/</span> ${text(chapter.subtitle)}</p>
      <h2 id="${chapter.id}-heading" tabindex="-1">${text(chapter.title)}</h2>
      <div class="flourish" aria-hidden="true">✧</div>
      <p class="lead">${text(chapter.lead)}</p>
      ${chapter.paragraphs.map((line) => `<p>${text(line)}</p>`).join("")}
      ${chapter.note ? `<p class="note">${text(chapter.note)}</p>` : ""}
      ${publicEdition && index === 0 ? cosmicInscription() : ""}
      ${publicEdition && index === 5 ? cosmicInscription(true) : ""}
      ${publicEdition ? motifShelf(chapter) : ""}
      ${chapter.timeline ? `<ol class="timeline">${chapter.timeline.map((label) => `<li>${text(label)}${privateEdition ? "" : " <small>Memory placeholder</small>"}</li>`).join("")}</ol>` : ""}
      <span class="folio" aria-hidden="true">${folio}</span>
    </div>
    <div class="page recto">
      ${publicEdition && index > 2 ? paperTheater(index) : ""}
      ${chapter.letter ? `<div class="envelope">
        <div class="letter-snow" aria-hidden="true">
          ${Array.from({ length: 8 }, (_, index) => `<i style="--i:${index}"></i>`).join("")}
        </div>
        ${illustration("mistletoe")}
        <div class="letter-paper"><p class="eyebrow">${publicEdition ? "Christmas dedication" : privateEdition ? "Christmas letter" : "Sample letter"}</p>${chapter.letter.map((line) => `<p>${text(line)}</p>`).join("")}</div>
      </div>` : photos && chapter.art !== "map" ? photos : `<figure class="photo ${chapter.art}"${publicEdition ? ` data-public-photo-slot="${chapter.id}"` : ""}>
        <div class="photo-inset">
          ${illustration(chapter.art)}
          <span class="photo-label">${chapter.art === "map" ? "Adventure map" : publicEdition ? "Illustrated keepsake" : "Illustrated placeholder"}</span>
        </div>
        <figcaption>${text(chapter.caption)}</figcaption>
      </figure>`}
      ${chapter.letter || chapter.art === "map" ? photos : ""}
      ${publicEdition && index < 3 ? paperTheater(index) : ""}
      ${chapter.art === "map" ? wishMap(publicEdition) : ""}
      ${publicEdition && index === 2 ? `<details class="game-cabinet">
        <summary>The game cabinet</summary>
        <p>A CRT and a controller for an old-school arcade night, a d20 for Dungeons &amp; Dragons, and a sketch of a Half-Life level from Hammer Editor. Skyrim and World of Warcraft sit beside the Donkey Kong cartridge.</p>
      </details>` : ""}
      ${keepsake(chapter)}
      <span class="folio" aria-hidden="true">${folio + 1}</span>
    </div>
  </article>`;
}

export function renderBook(edition, { publicEdition = false } = {}) {
  if (edition && publicEdition) throw new Error("A private edition cannot be published");
  const bookChapters = edition?.chapters ?? (publicEdition ? publicChapters : chapters);
  const dedication = edition?.dedication ?? (publicEdition ? "A Florida Christmas · through M87 and back" : "For my favorite adventure.");
  return frame({
    privateEdition: !!edition, publicEdition,
    title: "Our Adventure Book",
    kind: "book",
    content: `
    ${header({ book: true })}
    <main id="main" tabindex="-1" class="book-main"${publicEdition ? ' data-personal-adventure' : ""}>
      ${lights}
      <header class="book-header">
        <div>
          <p class="eyebrow">Christmas ’93</p>
          <h1${publicEdition ? ' tabindex="-1"' : ""}>Our Adventure Book</h1>
          <p class="dedication">${text(dedication)}</p>
        </div>
        <div class="book-tools">
          <button class="button quiet" data-bookmark type="button" aria-pressed="false" hidden>Bookmark page</button>
          <button class="button quiet" data-open-collection type="button" aria-haspopup="dialog" hidden>Keepsakes <span data-count>0</span></button>
        </div>
      </header>
      ${publicEdition ? '<span class="reader-notice sr-only">Bookmark pages and ideas on this device.</span>' : renderGiftTrack()}
      ${edition ? renderPrivateSoundtrack(edition) : ""}
      <nav class="contents" aria-label="Chapters">
        <ol>${bookChapters.map((chapter, index) => `<li><a href="${chapterURL(chapter)}" data-chapter-link aria-label="${publicEdition ? roman[index] : "0" + (index + 1)} ${text(chapter.title)}">${publicEdition ? roman[index] : "0" + (index + 1)} <span>${text(chapter.title)}</span></a></li>`).join("")}</ol>
      </nav>
      <div class="bookbinding">
        ${bookChapters.map((chapter, index) => chapterPage(chapter, index, !!edition, publicEdition)).join("")}
        <div class="turn-effect" aria-hidden="true" hidden><i></i><i></i><i></i></div>
      </div>
      <nav class="page-turns" aria-label="Page controls">
        <a class="button secondary" data-previous hidden>← Previous</a>
        <a class="letter-link" href="${chapterURL(bookChapters.at(-1))}" data-letter-link>${publicEdition ? "M87 dedication" : "Read the letter"} ${outArrow}</a>
        <a class="button primary" data-next hidden>Next page →</a>
      </nav>
      ${publicEdition ? renderGiftTrack({publicEdition:true}) : ""}
      <p class="preview-foot"${publicEdition ? ' hidden' : ""}>${publicEdition ? "Illustrated Christmas gift. Bookmarks and selections stay in this browser." : edition ? "Bookmarks and selections stay in this browser." : summary}</p>
      <p role="status" class="sr-only" data-book-status></p>
    </main>
    ${publicEdition ? `<dialog class="photo-viewer" aria-label="Photograph">
      <button class="button quiet" type="button" data-close-photo>Close photograph</button>
      <figure><img alt=""><figcaption></figcaption></figure>
    </dialog>` : ""}
    <dialog class="collection" aria-labelledby="collection-title">
      <div class="collection-header"><div><p class="eyebrow">${"Our Adventure Book"}</p><h2 id="collection-title">Keepsakes</h2></div>
      <button class="button quiet" type="button" data-close-collection>Close</button></div>
      <p data-empty-collection>Any keepsakes you save will be here.</p>
      <ul class="collection-list">${bookChapters.map((chapter) => `<li data-found="${chapter.id}" hidden>${star}<div><strong>${text(chapter.keepsake.name)}</strong><p>${text(chapter.keepsake.note)}</p></div></li>`).join("")}</ul>
    </dialog>`,
  });
}
