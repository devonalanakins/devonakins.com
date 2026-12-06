import { winterBar, winterHead } from '../seasonal/florida-winter.mjs';
import {renderMobileLive} from "./mobile-live.mjs";
import {PODCAST_TITLE, PODCAST_DESCRIPTION, PODCAST_SHARE_IMAGE, podcastPublication, publicWebUrl} from "./podcast-publication.mjs";
import {WATCH_KINDS, watchPublication} from "./watch-publication.mjs";
import {PRACTICAL_START_ROUTE, renderPracticalStartLesson} from "./first-practical-lesson.mjs";
import {PERSONAL_ABOUT_ROUTE, renderPersonalAbout} from "./about-page.mjs";
import {RESUME_ROUTE, renderResume} from "./resume-page.mjs";
import {renderPortfolioHeader, renderPortfolioFooter} from "./portfolio-shell.mjs";
import {renderSiteHeader} from "./site-navigation.mjs";

export const CREATOR_ROUTES = Object.freeze({watch: "/watch/", podcast: "/podcast/", courses: "/courses/", setup: "/setup/", live: "/live/"});
export const CREATOR_CATEGORIES = Object.freeze([
  {id: "field", label: "Field Kit", description: "A portable recording chain for interviews away from the studio."},
  {id: "stage", label: "The Stage", description: "Camera, lighting and stands for a two-person recording room. The room, seating and acoustic treatment are still open decisions."},
  {id: "control", label: "Control Room", description: "Editing, monitoring, storage and backups."},
  {id: "lab", label: "Blackwell Lab", description: "Future local AI and scientific computing hardware."}
]);
export const CREATOR_GEAR = Object.freeze([
  // Ownership is confirmed by the creator, not by a receipt or a device audit.
  // Do not infer a specific iPhone or headset model from the generic category.
  {id: "existing-iphone", category: "field", kind: "camera", name: "My current iPhone", spec: "Phone-first capture · exact model omitted",
    use: "Current camera, screen recorder, editing and publishing device. Live broadcasts remain a planned workflow until a real end-to-end recording is tested.",
    quantity: "1 · owner-confirmed", status: "owned"},
  {id: "existing-sony-headset", category: "field", kind: "headphones", name: "My Sony headset", spec: "Existing headset · model not independently checked",
    use: "Initial voice and monitoring test. App-specific microphone selection, levels and recording quality still need real-device verification.",
    quantity: "1 · owner-confirmed", status: "owned"},
  {id: "p4next", category: "field", kind: "recorder", name: "Zoom PodTrak P4next", spec: "4 XLR inputs · 4 headphone outputs · 24-bit/48 kHz WAV",
    use: "Separate mic tracks and independent headphone monitoring for the host and guest.", quantity: "1 under consideration", status: "considering",
    url: "https://zoomcorp.com/en/us/podtrak-recorders/podcast-recorders/podtrak-p4next/", retailer: "https://www.sweetwater.com/store/detail/P4NEXT--zoom-podtrak-p4next-audio-interface"},
  {id: "podmic-usb", category: "field", kind: "mic", name: "RØDE PodMic USB", spec: "Black · dynamic cardioid · XLR and USB-C",
    use: "Use XLR into the recorder for interviews or USB-C into a compatible device for solo recording.", quantity: "2 under consideration", status: "considering", shared: true,
    url: "https://rode.com/en-us/products/podmic-usb", retailer: "https://www.sweetwater.com/store/detail/PodMicUSB--rode-podmic-usb-dynamic-broadcast-microphone"},
  {id: "mdr7506", category: "field", kind: "headphones", name: "Sony MDR-7506", spec: "Closed-back · 63 Ω · wired 3.5 mm plug",
    use: "A pair for each person to check levels and catch noise during recording.", quantity: "2 under consideration", status: "considering", shared: true,
    url: "https://electronics.sony.com/audio/headphones/all-headphones/p/mdr7506", retailer: "https://www.sweetwater.com/store/detail/MDR7506--sony-mdr-7506-closed-back-professional-headphones"},
  {id: "fx30", category: "stage", kind: "camera", name: "Sony FX30", spec: "ILME-FX30B body · APS-C / Super 35 · Sony E-mount",
    use: "A possible main camera. Start with a test of one wide angle before designing a multi-camera setup.", quantity: "1 under consideration", status: "considering",
    url: "https://electronics.sony.com/imaging/interchangeable-lens-cameras/all-interchangeable-lens-cameras/p/ilmefx30b", retailer: "https://www.bhphotovideo.com/c/product/1729317-REG/sony_ilme_fx30_fx30_digital_cinema_camera.html"},
  {id: "sigma-18-50", category: "stage", kind: "lens", name: "Sigma 18–50mm F2.8 DC DN", spec: "Contemporary · Sony E version · constant f/2.8",
    use: "An APS-C zoom for the FX30. Whether 18 mm fits both seats depends on the room and camera position.", quantity: "1 under consideration", status: "considering",
    url: "https://www.sigma-global.com/en/lenses/c021_18_50_28/", retailer: "https://www.bhphotovideo.com/c/product/1667228-REG/sigma_18_50mm_f_2_8_dg_dn.html"},
  {id: "halo-200x", category: "stage", kind: "light", name: "amaran Halo 200x", spec: "200 W · bi-color COB · Bowens mount",
    use: "A possible key light with a softbox. Check distance, room power and fan noise during a recording test.", quantity: "Up to 2 under consideration", status: "considering",
    url: "https://amarancreators.com/products/amaran-halo-200x"},
  {id: "km-2109", category: "stage", kind: "stand", name: "K&M 210/9", spec: "Black · telescoping boom · 5/8-inch thread on linked model",
    use: "Floor stands can keep the mics off the table. Test stability with the actual mic and cable at interview height.", quantity: "2 under consideration", status: "considering",
    url: "https://www.sweetwater.com/store/detail/KM21090--k-and-m-210-9-telescoping-boom-microphone-stand", linkLabel: "Sweetwater"},
  {id: "dgx-spark", category: "lab", kind: "compute", name: "NVIDIA DGX Spark", spec: "GB10 Grace Blackwell · 128 GB unified memory · Arm CPU",
    use: "A future option for local inference and small-scale AI experiments. Check Arm software compatibility and benchmark a real workload before choosing hardware.", status: "future",
    url: "https://www.nvidia.com/en-us/products/workstations/dgx-spark/", retailer: "https://marketplace.nvidia.com/en-us/enterprise/personal-ai-supercomputers/dgx-spark/"}
]);
const statusText = Object.freeze({owned: "Owned · owner-confirmed", selected: "Selected but not purchased", considering: "Considering", future: "Future"});
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[character]));
const configuredPodcast = podcastPublication();
const configuredWatch = watchPublication();
export const creatorPaths = [CREATOR_ROUTES.watch, CREATOR_ROUTES.podcast, CREATOR_ROUTES.courses, CREATOR_ROUTES.setup, CREATOR_ROUTES.live, PRACTICAL_START_ROUTE, PERSONAL_ABOUT_ROUTE, RESUME_ROUTE, ...configuredPodcast.episodes.map(episode => episode.route), ...configuredWatch.videos.map(video => video.route)];
export const creatorMediaFiles = configuredPodcast.mediaFiles;
const podcastFormats = {interview: "Interview", solo: "Solo", trailer: "Trailer"};
const podcastDate = new Intl.DateTimeFormat("en-US", {dateStyle: "long", timeZone: "UTC"});
const episodeDuration = seconds => {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return (minutes ? minutes + " min " : "") + (remainder || !minutes ? remainder + " sec" : "");
};
const arrow = '<span aria-hidden="true">→</span>';
function external(url, label, context) {
  return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer"' +
    (context ? ' aria-label="' + escapeHtml(label + " — " + context) + '"' : "") + '>' + escapeHtml(label) + ' ' + arrow + '</a>';
}
function button(path, label, primary = false) {
  return '<a class="pc-button' + (primary ? ' pc-button-primary' : '') + '" href="' + path + '">' + label + ' ' + arrow + '</a>';
}
function themeControl() {
  return '<label class="pc-appearance"><span>Appearance</span><select data-lab-theme-select><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>';
}
function shell({path, title, description, rss, image, unified}, main) {
  const canonical = 'https://devonakins.com' + path;
  const socialImage = 'https://devonakins.com' + (image || '/social-card.jpg');
  const isPodcastCard = image === PODCAST_SHARE_IMAGE;
  const isLive = path === CREATOR_ROUTES.live;
  const isPodcast = path === CREATOR_ROUTES.podcast || path.startsWith(CREATOR_ROUTES.podcast);
  return '<!doctype html><html lang="en" class="lab-html" data-appearance-family="portfolio"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
    '<meta name="theme-color" content="#f5f5f7"><meta name="color-scheme" content="light dark">' +
    '<script src="/laboratory-theme.js"></script>' +
    '<meta name="description" content="' + escapeHtml(description) + '"><title>' + escapeHtml(title) + '</title>' +
    '<link rel="canonical" href="' + escapeHtml(canonical) + '">' +
    (rss ? '<link rel="alternate" type="application/rss+xml" title="' + PODCAST_TITLE + '" href="' + escapeHtml(rss.href) + '">' : '') +
    '<meta property="og:type" content="website"><meta property="og:title" content="' + escapeHtml(title) + '">' +
    '<meta property="og:description" content="' + escapeHtml(description) + '"><meta property="og:url" content="' + escapeHtml(canonical) + '">' +
    '<meta property="og:image" content="' + escapeHtml(socialImage) + '">' +
    (isPodcastCard ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
      '<meta property="og:image:alt" content="Devon Alan Akins podcast with a blue Lissajous curve on a dark background">' : '') +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + escapeHtml(title) + '">' +
    '<meta name="twitter:description" content="' + escapeHtml(description) + '"><meta name="twitter:image" content="' + escapeHtml(socialImage) + '">' +
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">' +
    '<link rel="stylesheet" href="/src/professional/creator-pages.css">' +
    '<link rel="stylesheet" href="/src/professional/site-navigation.css">' +
    (isLive ? '<link rel="stylesheet" href="/src/professional/mobile-live.css"><script type="module" src="/src/professional/mobile-live-client.ts"></script>' : '') +
    (isPodcast ? '<script type="module" src="/src/professional/podcast-chapters.mjs"></script>' : '') +
    (unified ? '<link rel="stylesheet" href="/portfolio-shell.css">' : '') + winterHead() +
    '<noscript><style>.pc-appearance{display:none}</style></noscript></head>' +
    '<body class="creator-body'+(unified ? ' pf-creator' : '')+'"><a class="pc-skip" href="#pc-main">Skip to content</a>' +
    (unified ? renderPortfolioHeader(path) : renderSiteHeader(path)) + (unified ? "" : winterBar()) + '<main id="pc-main" tabindex="-1">' + main + '</main>' +
    (unified ? winterBar() + renderPortfolioFooter() : '<footer class="pc-footer pc-wrap"><div><a href="/" aria-label="da. Devon Alan Akins home">da.</a><p>Devon Alan Akins</p></div>' +
    '<nav aria-label="Footer navigation"><a href="/watch/">Watch</a><a href="/live/">Live</a><a href="/fieldnotes/">Writing</a><a href="/courses/">Learn</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav>' +
    themeControl() + '</footer>') + '</body></html>';
}
function episodeMeta(episode) {
  return '<p class="pc-episode-meta">' + podcastFormats[episode.format] +
    (episode.guests.length ? ' · ' + episode.guests.map(escapeHtml).join(', ') : '') +
    ' · <time datetime="' + episode.date + '">' + podcastDate.format(new Date(episode.date)) + '</time> · ' +
    episodeDuration(episode.durationSeconds).trim() + '</p>';
}
function episodeCard(episode, featured = false) {
  return '<article class="pc-episode">' +
    (episode.thumbnail ? '<img src="' + episode.thumbnail + '" alt="" loading="lazy" decoding="async">' : '') +
    '<div>' + (featured ? '<p class="pc-eyebrow">Featured episode</p>' : '') + '<h3>' +
    `<a href="${escapeHtml(episode.route)}">${escapeHtml(episode.title)}</a>` + '</h3>' + episodeMeta(episode) + '<p>' + escapeHtml(episode.summary) + '</p></div></article>';
}
function renderEpisode(episode) {
  const related = episode.links.filter(({url}) => publicWebUrl(url)).map(({label, url}) => '<li>' + external(url, label) + '</li>').join('');
  return '<article class="pc-wrap pc-episode-detail"><header><p class="pc-eyebrow"><a href="/podcast/">Devon Alan Akins podcast</a></p>' +
    '<h1>' + escapeHtml(episode.title) + '</h1>' + episodeMeta(episode) + '<p class="pc-lede">' + escapeHtml(episode.summary) + '</p></header>' +
    (episode.video || episode.videoPreview ? (episode.videoPreview ? '<h2>Video preview</h2>' : '') + '<video controls playsinline preload="none" ' + (episode.videoPreview ? 'data-episode-preview' : 'data-episode-full-video') +
      ' aria-label="' + (episode.videoPreview ? 'Episode video preview' : 'Episode video') + '"' +
      (episode.thumbnail ? ' poster="' + episode.thumbnail + '"' : '') + '><source src="' + (episode.videoPreview || episode.video) + '" type="video/mp4">' +
      '<track kind="captions" srclang="en" label="English" src="' + episode.captions + '"><a href="' + (episode.videoPreview || episode.video) + '">Download ' + (episode.videoPreview ? 'video preview' : 'video') + '</a></video>' : '') +
    (episode.audio ? '<audio controls preload="none" data-episode-audio aria-label="Episode audio"><source src="' + episode.audio + '" type="audio/mpeg"><a href="' + episode.audio + '">Download audio</a></audio>' : '') +
    (episode.videoAccess === "members" ? '<p class="pc-state">Full video is available to eligible Patreon members. Paid video files are not hosted publicly on this site.</p>' : '') +
    (episode.playbackLinks.length ? '<ul class="pc-media-links">' + episode.playbackLinks.map(({href, label}) => '<li>' + external(href, label) + '</li>').join('') + '</ul>' : '') +
    (episode.notes.length ? '<section class="pc-section"><h2>Show notes</h2>' + episode.notes.map(note => '<p>' + escapeHtml(note) + '</p>').join('') + '</section>' : '') +
    (episode.chapters.length ? '<section class="pc-section"><h2>Chapters</h2><ol class="pc-chapters"' +
      (episode.audio || episode.video ? ' data-episode-chapters' : '') + '>' +
      episode.chapters.map(({startSeconds, title}) => {
        const minutes = Math.floor(startSeconds / 60);
        const seconds = String(startSeconds % 60).padStart(2, '0');
        return '<li data-chapter-start="' + startSeconds + '"><time datetime="PT' + startSeconds +
          'S">' + minutes + ':' + seconds + '</time> <span class="pc-chapter-title">' + escapeHtml(title) + '</span></li>';
      }).join('') + '</ol></section>' : '') +
    (related ? '<section class="pc-section"><h2>Links</h2><ul>' + related + '</ul></section>' : '') +
    (episode.transcript.length ? '<section class="pc-section"><h2>Transcript</h2>' + episode.transcript.map(line => '<p>' + escapeHtml(line) + '</p>').join('') + '</section>' : '') +
    '</article>';
}
function renderPodcast({episodes, outlets}, editorial = false) {
  const featured = episodes[0];
  return '<div class="pc-wrap"><section class="pc-hero" aria-labelledby="pc-title"><div class="pc-hero-copy">' +
    (editorial ? '<h1 id="pc-title">Open Lab Live</h1>' : '<p class="pc-eyebrow">The podcast</p><h1 id="pc-title">Devon <em>Alan Akins</em></h1>') +
    '<p class="pc-lede">I mostly sit down with people I want to talk to. Sometimes it’s just me working through a question or talking about something I’m making.</p>' +
    (!featured ? '<p class="pc-state">No episodes published yet</p>' : '') +
    '<div class="pc-actions">' + button('#episodes', featured ? 'Browse episodes' : 'About the show', true) + button('/courses/', 'Explore courses') + button('/setup/', 'See my setup') + button('/watch/', 'Watch videos') + '</div></div>' +
    (editorial
      ? '<div class="pc-hero-art"><img src="/editorial/microphone.webp" width="640" height="425" alt="" decoding="async"></div>'
      : '<div class="pc-hero-art"><img src="/professional/podcast-cover.webp" width="960" height="960" alt="" decoding="async"></div>') + '</section>' +
    '<section class="pc-section pc-two-column" id="episodes" aria-labelledby="pc-episodes-title"><div><h2 id="pc-episodes-title">Episodes</h2></div>' +
    (featured ? '<div class="pc-episodes">' + episodeCard(featured, true) + episodes.slice(1).map(episode => episodeCard(episode)).join('') + '</div>' :
      '<div class="pc-prose"><p>I’m still getting the show going. Interviews will be mostly unscripted. We could get into science, business, games, or whatever comes up.</p><p>Published episodes will appear here.</p></div>') + '</section>' +
    (outlets.length ? '<section class="pc-section pc-two-column"><h2>Follow the show</h2><ul class="pc-media-links">' +
      outlets.map(({label, href}) => '<li>' + external(href, label) + '</li>').join('') + '</ul></section>' : '') +
    '<section class="pc-section pc-two-column"><div><h2>Watch and listen</h2></div><div class="pc-prose"><p>Public episodes will be watchable here on my website, with the audio on Spotify. Patreon is for member-only material. Episode pages will have listening links, show notes, and transcripts when available.</p>' +
    (outlets.length ? '' : '<p>Listening links will appear here once the show is available.</p>') +
    '<p>' + (outlets.some(outlet => outlet.key === "patreon") ?
      'An approved Patreon destination is listed under Follow the show.' :
      'Patreon memberships are planned. A public creator link and benefits will appear after account and offer verification.') +
    '</p></div></section>' +
    '<section class="pc-section pc-two-column pc-studio-teaser"><div><h2>How I’m putting it together</h2></div><div class="pc-prose"><p>I’m working out what I need to record in the field, shoot in a room, and edit afterward.</p>' +
    button('/setup/', 'Explore My Setup') + '</div></section></div>';
}
function watchCard(item) {
  return '<article class="pc-watch-card"><a href="' + escapeHtml(item.route) + '" class="pc-watch-card-link">' +
    '<span class="pc-watch-card-art" aria-hidden="true"><span>da.</span></span>' +
    '<span class="pc-watch-card-copy"><span class="pc-watch-card-kind">' + escapeHtml(item.label) + '</span>' +
    '<strong>' + escapeHtml(item.title) + '</strong><span class="pc-watch-card-summary">' + escapeHtml(item.summary) + '</span>' +
    '<span class="pc-watch-card-meta"><time datetime="' + item.date + '">' + podcastDate.format(new Date(item.date)) +
    '</time> · ' + episodeDuration(item.durationSeconds) + ' · View recording →</span></span></a></article>';
}
function renderWatch(watch, podcast) {
  const patreonOutlet = podcast.outlets.find(outlet => outlet.key === "patreon");
  const items = [
    ...watch.videos.map(video => ({...video, label: WATCH_KINDS[video.kind]})),
    ...podcast.episodes.filter(episode => episode.video || episode.videoPreview).map(episode => ({
      ...episode, label: episode.videoPreview ? 'Podcast preview' : 'Podcast episode'
    }))
  ].sort((a,b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  return '<div class="pc-wrap pc-watch-wrap"><header class="pc-watch-hero">' +
    '<div class="pc-watch-hero-copy"><p class="pc-eyebrow">Devonakins.com / original media</p>' +
    '<h1 id="pc-title">Watch<span>.</span></h1>' +
    '<p class="pc-lede">Conversations, recordings, lessons, and the things I make. All in one place, on my own website.</p>' +
    (!items.length ? '<p class="pc-state">No videos published yet</p>' : '') +
    '<div class="pc-actions">' + button('/podcast/', 'Explore the podcast', true) +
    button('/courses/', 'Browse courses') + button('/live/', 'Check the live studio') + '</div></div>' +
    '<div class="pc-watch-art" aria-hidden="true"><span class="pc-watch-art-label">DA / ORIGINAL MEDIA</span>' +
    '<span class="pc-watch-art-orbit"></span><span class="pc-watch-art-orbit pc-watch-art-orbit-alt"></span>' +
    '<span class="pc-watch-art-sign">da.</span><span class="pc-watch-art-bottom">01 — PLAYBACK / HERE</span></div></header>' +
    '<section class="pc-section pc-watch-library" id="videos" aria-labelledby="pc-videos-title">' +
    '<div class="pc-section-heading"><h2 id="pc-videos-title">The library</h2><p>Public recordings only. New work appears here when it is actually released.</p></div>' +
    (items.length ? '<div class="pc-watch-grid">' + items.map(watchCard).join('') + '</div>' :
      '<div class="pc-watch-empty"><p class="pc-eyebrow">Library / prelaunch</p>' +
      '<h3>Nothing staged as an episode.</h3><p>I’m building the publishing system before putting content in it. Once a recording is approved and playable, it will have a permanent home here.</p></div>') +
    '</section><section class="pc-section pc-two-column pc-watch-outlets"><div><h2>The full experience lives here.</h2></div>' +
    '<div class="pc-prose"><p>Video and replays are for this site. I’m using Spotify for podcast audio and Patreon for memberships, not sending everyone to YouTube or Twitch.</p>' +
    '<p>Member-only recordings will remain on Patreon until protected playback is implemented and verified here.</p>' +
    '<p>' + (patreonOutlet ? external(patreonOutlet.href, 'Follow on Patreon') :
      'A Patreon creator link will appear here after account and membership details are verified.') +
    '</p></div></section></div>';
}
function renderWatchVideo(video) {
  const notes = video.notes.length ? '<section class="pc-section"><h2>Notes</h2>' +
    video.notes.map(line => '<p>' + escapeHtml(line) + '</p>').join('') + '</section>' : '';
  const chapters = video.chapters.length ? '<section class="pc-section"><h2>Chapters</h2><ol class="pc-chapters">' +
    video.chapters.map(chapter => '<li><time datetime="PT' + chapter.startSeconds + 'S">' +
    Math.floor(chapter.startSeconds / 60) + ':' + String(chapter.startSeconds % 60).padStart(2,'0') +
    '</time> ' + escapeHtml(chapter.title) + '</li>').join('') + '</ol></section>' : '';
  const transcript = video.transcript.length ? '<section class="pc-section"><h2>Transcript</h2>' +
    video.transcript.map(line => '<p>' + escapeHtml(line) + '</p>').join('') + '</section>' : '';
  return '<article class="pc-wrap pc-watch-detail"><header><p class="pc-eyebrow"><a href="/watch/">Watch / Devon Alan Akins</a></p>' +
    '<h1>' + escapeHtml(video.title) + '</h1><p class="pc-episode-meta">' +
    escapeHtml(WATCH_KINDS[video.kind]) + ' · <time datetime="' + video.date + '">' +
    podcastDate.format(new Date(video.date)) + '</time> · ' + episodeDuration(video.durationSeconds) +
    '</p><p class="pc-lede">' + escapeHtml(video.summary) + '</p></header>' +
    '<div class="pc-watch-player"><iframe title="Watch: ' + escapeHtml(video.title) +
    '" src="https://iframe.videodelivery.net/' + video.streamUid +
    '" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>' +
    '<p class="pc-watch-note">This public video is hosted for playback on devonakins.com. Captions are provided in the player.</p>' +
    notes + chapters + transcript + '</article>';
}
function glyph(kind){
  const shapes={
    recorder:'<rect x="80" y="18" width="120" height="106" rx="8"/><rect x="99" y="35" width="82" height="25" rx="3"/><circle cx="113" cy="85" r="9"/><circle cx="168" cy="85" r="9"/><path d="M100 107h80"/>',
    mic:'<rect x="116" y="14" width="48" height="75" rx="24"/><path d="M101 64a39 39 0 0 0 78 0M140 102v20m-32 0h64M119 38h42m-42 14h42"/>',
    headphones:'<path d="M79 74V64a61 61 0 0 1 122 0v10"/><rect x="71" y="71" width="27" height="44" rx="9"/><rect x="182" y="71" width="27" height="44" rx="9"/><path d="M98 108l16 8m68-8-16 8"/>',
    camera:'<rect x="65" y="43" width="150" height="70" rx="9"/><circle cx="139" cy="78" r="28"/><circle cx="139" cy="78" r="12"/><path d="M87 43l11-20h52l11 20m32 0V33h14v10"/>',
    lens:'<path d="M100 27h70l20 13v68l-20 13h-70l-12-13V40z"/><path d="M106 27v94m20-94v94m36-94v94"/><ellipse cx="174" cy="74" rx="10" ry="26"/>',
    light:'<rect x="92" y="22" width="96" height="54" rx="3"/><path d="M140 76v46m-35 0h70M92 22l-29-13m125 13 29-13M92 76L63 89m125-13 29 13"/>',
    stand:'<path d="M75 47h88l18-12M163 47l15 15M128 47v75m-25 0h50M128 122l-43 13m43-13 43 13M181 35l16-12"/>',
    compute:'<rect x="67" y="20" width="146" height="106" rx="5"/><path d="M90 44h100M90 64h100M90 84h100M90 104h100"/><circle cx="182" cy="112" r="3"/>'
  };
  return '<svg viewBox="0 0 280 150" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+(shapes[kind]||shapes.compute)+'</svg>';
}
function renderGear(product) {
  const photo = product.approvedPhoto;
  const links = [product.url ? external(product.url, product.linkLabel ?? 'Manufacturer', product.name) : '',
    product.retailer ? external(product.retailer, product.category === "lab" ? "Marketplace" : "Retailer", product.name) : ''].join('');
  return '<article class="pc-product" data-gear-id="' + product.id + '" data-gear-status="' + product.status + '">' +
    '<div class="pc-product-plate">' + (photo ? '<img src="' + escapeHtml(photo.src) + '" alt="' + escapeHtml(photo.alt) + '" loading="lazy" decoding="async">' : glyph(product.kind)) + '</div>' +
    '<div class="pc-product-info"><span class="pc-product-status pc-product-status-' + product.status + '">' + statusText[product.status] + '</span>' +
    '<h3>' + escapeHtml(product.name) + '</h3><p class="pc-product-spec">' + escapeHtml(product.spec) + '</p><p>' + escapeHtml(product.use) + '</p>' +
    (product.quantity ? '<p class="pc-product-meta">' + escapeHtml(product.quantity) + (product.shared ? ' · Shared with The Stage' : '') + '</p>' : '') +
    (links ? '<div class="pc-product-links">' + links + '</div>' : '') + '</div></article>';
}
function renderSetup() {
  const groups = CREATOR_CATEGORIES.map(category => {
    const items = CREATOR_GEAR.filter(product => product.category === category.id);
    const ordered = [...items.filter(product => product.status === "owned"), ...items.filter(product => product.status !== "owned")];
    return '<section class="pc-section pc-category" id="' + category.id + '" aria-labelledby="pc-cat-' + category.id + '">' +
      '<div class="pc-section-heading"><div><h2 id="pc-cat-' + category.id + '">' + category.label + '</h2><p>' + category.description + '</p></div></div>' +
      (items.length ? '<div class="pc-products">' + ordered.map(renderGear).join('') + '</div>' :
        '<div class="pc-control-empty"><strong>Inventory pending</strong><p>The editing computer, displays, software and storage will go here once I’ve checked what I already have.</p></div>') + '</section>';
  }).join('');
  return '<div class="pc-wrap"><header class="pc-setup-hero"><p class="pc-eyebrow">Studio build</p><h1>My Setup<span>.</span></h1>' +
    '<div class="pc-setup-intro"><p>At first, this whole studio runs on my iPhone. The phone records, the Sony headset gets tested as my audio input, and software handles the overlays. Bigger cameras and microphones can wait.</p>' +
    '<p>My current kit is labeled separately from unpurchased possibilities. Specific hardware models and app-level audio compatibility stay unverified until tested.</p></div></header>' +
    '<nav class="pc-jump" aria-label="Setup sections">' + CREATOR_CATEGORIES.map(({id, label}) => `<a href="#${escapeHtml(id)}">${escapeHtml(label)}</a>`).join('') + '</nav>' + groups +
    '<section class="pc-section pc-two-column" id="build-log"><div><h2>Build notes</h2></div><div class="pc-prose">' +
    '<article><h3>Start with what I own</h3><p>Film with iPhone Camera, capture narrated tutorials with iPhone Screen Recording, and test PRISM Live Studio for broadcasts. The Sony headset is the first audio test, not a promise that every app will use its mic correctly.</p></article>' +
    '<article><h3>Test the room before adding cameras</h3><p>A single wide shot is simpler to record and edit. Extra angles mean more media, synchronization and editing time. The room and a two-person test will determine what makes sense.</p></article></div></section>' +
    '<section class="pc-section pc-two-column pc-ethics"><h2>Catalog status</h2><div class="pc-prose">' +
    '<dl><dt>Owned · owner-confirmed</dt><dd>Equipment I have reported owning. Exact model and full recording-chain verification may still be pending.</dd><dt>Selected but not purchased</dt><dd>Chosen for the build and still to be bought.</dd>' +
    '<dt>Considering</dt><dd>On the shortlist while I check fit.</dd><dt>Future</dt><dd>A longer-range idea.</dd></dl>' +
    '<p>Manufacturer and retailer links are ordinary references. I earn no commission from them.</p>' + button('/podcast/', 'Go to the podcast') + '</div></section></div>';
}
function renderCourses(editorial = false) {
  return '<div class="pc-wrap"><header class="pc-setup-hero pc-courses-hero"><p class="pc-eyebrow">Learning / start with something useful</p><h1>Courses<span>.</span></h1>' +
    '<div class="pc-setup-intro"><p>Learn something practical. Try it in the real world. Understand why it works.</p>' +
    '<p>No courses are available for enrollment or purchase yet. A complete first written lesson is available free, and paid access is not active.</p></div></header>' +
    '<section class="pc-section pc-two-column pc-course-feature" id="man-of-the-house"><div><p class="pc-eyebrow">Flagship course / in development</p><h2>Before I Change the World</h2><p>Learning to show up at home</p></div><div class="pc-prose">' +
    '<p>Tools, safe household maintenance, cooking, organization, partnership, fatherhood, responsibility and independence. The point is practical competence, kindness and accountability: showing up for the people who depend on you.</p>' +
    '<p>The first complete written lesson is free: a 15-minute walk-through of one part of your home, with safety boundaries, a low-risk improvement and three clear follow-up actions. No account or payment is needed to read it.</p>' +
    '<p>The remaining course and video lessons are not yet published, and enrollment is not open.</p>' +
    button(PRACTICAL_START_ROUTE, "Read the free first lesson", true) + '</div></section>' +
    '<section class="pc-section pc-two-column"><div><p class="pc-eyebrow">Future learning track / planned</p><h2>Mathematical physics, from first principles.</h2></div><div class="pc-prose">' +
    '<p>Learn the mathematics behind physical laws, then test what you understand with reproducible numerical experiments. AI-assisted code can help build simulations, but readers must still check assumptions, errors and results.</p>' +
    '<p>This curriculum is a future project, not an available course or a paid offer.</p>' + button("/podcast/", "Explore the podcast") + '</div></section>' +
    '<section class="pc-section"><div class="pc-section-heading"><h2>How learning should work</h2><p>A practical method for the real first lesson and the wider curriculum as it develops.</p></div>' +
    '<div class="pc-course-steps"><article><span>01 / Notice</span><h3>Understand the situation</h3><p>Start with a clear goal, a sensible safety boundary and an observation you can check rather than a guess.</p></article>' +
    '<article><span>02 / Practice</span><h3>Do one useful thing</h3><p>Apply the lesson with accessible instructions, and stop when a task requires tools or expertise you do not have.</p></article>' +
    '<article><span>03 / Review</span><h3>Verify and follow through</h3><p>Check what changed, document what remains, and decide who handles the next action and when.</p></article></div></section>' +
    '<section class="pc-section pc-two-column pc-ethics"><div><h2>Where courses will live</h2></div><div class="pc-prose">' +
    '<p>This site is the public learning library. Patreon is the intended home for optional member content; private videos remain on Patreon unless independently tested, membership-verified access is built here.</p>' +
    '<p>No purchase buttons, prices, or member-only video files are published here before those services and lessons are ready.</p>' +
    button("/podcast/", "Back to the podcast") + '</div></section>' +
    (editorial ? '<section class="pc-section" id="learning-library"><h2>Computational demonstrations</h2>' +
      '<p><a href="/research/#signal-study">Explore the Lissajous curve</a> or <a href="/research/psychopharmacology/">inspect an exponential decay model</a>.</p></section>' : '') +
    '</div>';
}
export function renderCreatorPage(path, publication = configuredPodcast, watch = configuredWatch, unified = false, editorialShell) {
  const render = (metadata, body) => editorialShell
    ? editorialShell(metadata, body)
    : shell(metadata, body);
  const rss = publication.outlets.find(outlet => outlet.key === "rss");
  if (path === CREATOR_ROUTES.watch) {
    return render({path, unified, title: "Watch — " + PODCAST_TITLE, description: "Original video, conversations, classes and replays on Devon Alan Akins’s own website."}, renderWatch(watch, publication));
  }
  const watchVideo = watch.videos.find(entry => entry.route === path);
  if (watchVideo) {
    return render({path, unified, title: watchVideo.title + " — Watch — " + PODCAST_TITLE, description: watchVideo.summary}, renderWatchVideo(watchVideo));
  }
  if (path === CREATOR_ROUTES.podcast) {
    return render({path, unified, title: editorialShell ? "Open Lab Live" : PODCAST_TITLE + " — Podcast", description: editorialShell ? "Devon Alan Akins’s podcast and livestream project on science, research and engineering." : PODCAST_DESCRIPTION, rss, image: PODCAST_SHARE_IMAGE}, renderPodcast(publication, Boolean(editorialShell)));
  }
  if (path === CREATOR_ROUTES.courses) {
    return render({path, unified, title: "Courses — " + PODCAST_TITLE, description: "Practical life lessons with Devon Alan Akins, starting with a free Before I Change the World home walk-through. Future mathematics and scientific computing courses are in development."}, renderCourses(Boolean(editorialShell)));
  }
  if (path === RESUME_ROUTE) {
    return render({path, unified, title: "Résumé — Devon Alan Akins", description: "Full-stack software developer: web applications, backend systems, engineering outcomes, skills and professional background."}, renderResume(unified));
  }
  if (path === PERSONAL_ABOUT_ROUTE) {
    return render({path, unified, title: "About — " + PODCAST_TITLE,
      description: "Meet Devon Alan Akins, independent software developer, writer, interviewer, creator and father. Learn what he builds, publishes and values."}, renderPersonalAbout());
  }
  if (path === PRACTICAL_START_ROUTE) {
    return render({path, unified, title: "Start with a walk-through — Before I Change the World — " + PODCAST_TITLE,
      description: "A free, practical 15-minute home walk-through lesson about safe observation, useful action and shared household responsibility."}, renderPracticalStartLesson());
  }
  if (path === CREATOR_ROUTES.live) {
    return render({path, unified, title: "Live — " + PODCAST_TITLE, description: "Live conversations, building sessions and narrated screen lessons with Devon Alan Akins."}, renderMobileLive());
  }
  if (path === CREATOR_ROUTES.setup) {
    return render({path, unified, title: "My Setup — " + PODCAST_TITLE, description: "Devon Alan Akins’s studio build journal. Gear for interviews, editing and future independent AI computing."}, renderSetup());
  }
  const episode = publication.episodes.find(entry => entry.route === path);
  if (!episode) throw new RangeError("Unknown creator path");
  return render({path, unified, title: episode.title + " — " + PODCAST_TITLE, description: episode.summary, image: episode.thumbnail || PODCAST_SHARE_IMAGE, rss}, renderEpisode(episode));
}
