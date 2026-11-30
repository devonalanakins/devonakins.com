import { startCountdown } from "./countdown-view";
import type { Diorama } from "./diorama";
import { readProgress } from "./progress";

function enhanceEntry(scene: HTMLElement) {
  const unwrap = scene.querySelector<HTMLButtonElement>("[data-unwrap]");
  const withMusic = scene.querySelector<HTMLButtonElement>("[data-unwrap-music]");
  const controls = scene.querySelector<HTMLElement>(".effect-controls");
  const sound = scene.querySelector<HTMLButtonElement>("[data-sound]");
  const motion = scene.querySelector<HTMLButtonElement>("[data-motion]");
  const mode = scene.querySelector<HTMLButtonElement>("[data-render-mode]");
  const stage = scene.querySelector<HTMLElement>("[data-diorama-stage]");
  const status = scene.querySelector<HTMLElement>("[data-opening-status]");
  const book = scene.querySelector<HTMLAnchorElement>(".entry-actions a");
  const resume = scene.querySelector<HTMLAnchorElement>("[data-resume]");
  const publicArcade = scene.hasAttribute("data-public-arcade");
  if (!unwrap || !controls || !motion || !mode || !stage || !status || !book || !resume) return;
  if (!publicArcade && !sound) return;

  let reader: Promise<(() => void) | undefined> | undefined;
  const duration = 5500;
  const readingHold = 720;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fallbackAudio = (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const Audio = window.AudioContext || fallbackAudio;
  let audio: AudioContext | null = null;
  let soundEnabled = false;
  let paused = false;
  let opening = false;
  let requestedMusic = false;
  let timer: number | undefined;
  let elapsed = 0;
  let began = 0;
  let viewer: Diorama | null = null;
  let viewerGeneration = 0;
  let mounting = false;
  let mountedPage = true;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let prefers3D = !connection?.saveData;

  async function showDiorama() {
    if (viewer || mounting || !mountedPage || !prefers3D || reduceMotion.matches ||
        typeof window.WebGL2RenderingContext !== "function" || typeof window.ResizeObserver !== "function") return;
    const generation = ++viewerGeneration;
    mounting = true;
    try {
      const { mountDiorama } = await import("./diorama");
      if (generation !== viewerGeneration || !mountedPage || !prefers3D || reduceMotion.matches) return;
      viewer = mountDiorama(stage!, () => ({
        progress: opening ? Math.min(1, (elapsed + (paused ? 0 : performance.now() - began)) / duration) : 0,
        paused: paused || reduceMotion.matches || (publicArcade && !opening),
      }), () => hideDiorama());
      if (!viewer) return;
      scene.dataset.diorama = "ready";
      mode!.setAttribute("aria-pressed", "true");
    } catch {
      hideDiorama();
    } finally {
      if (generation === viewerGeneration) mounting = false;
    }
  }

  function hideDiorama() {
    viewerGeneration++;
    mounting = false;
    viewer?.dispose();
    viewer = null;
    delete scene.dataset.diorama;
    mode!.setAttribute("aria-pressed", "false");
  }

  function showModeControl() {
    mode!.hidden = reduceMotion.matches || typeof window.WebGL2RenderingContext !== "function";
  }

  function stopSound() {
    const player = audio;
    audio = null;
    if (player && player.state !== "closed") void player.close().catch(() => {});
  }

  async function playFanfare(offset = 0) {
    if (!Audio || !soundEnabled || audio || requestedMusic) return;
    let player: AudioContext | undefined;
    try {
      player = new Audio();
      audio = player;
      await player.resume();
      if (audio !== player || paused || !opening) return;
      const start = player.currentTime;
      // The short original bell phrase follows the ribbon, the cover and the opening page.
      const notes = [[.12, 523.25], [.63, 659.25], [1.24, 783.99], [2.30, 587.33],
        [2.68, 783.99], [3.41, 1046.50], [4.10, 880], [4.55, 1046.50]];
      for (const [cue, pitch] of notes) {
        if (cue <= offset) continue;
        const time = start + cue - offset;
        const bell = player.createOscillator();
        const overtone = player.createOscillator();
        const harmony = player.createGain();
        const envelope = player.createGain();
        bell.frequency.value = pitch;
        overtone.frequency.value = pitch * 2.01;
        harmony.gain.value = .19;
        envelope.gain.setValueAtTime(.0001, time);
        envelope.gain.exponentialRampToValueAtTime(.049, time + .018);
        envelope.gain.exponentialRampToValueAtTime(.0001, time + .68);
        bell.connect(envelope).connect(player.destination);
        overtone.connect(harmony).connect(envelope);
        for (const voice of [bell, overtone]) {
          voice.start(time);
          voice.stop(time + .69);
        }
      }
    } catch {
      if (audio === player) stopSound();
    }
  }

  function clearTimer() {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = undefined;
  }

  function reset() {
    clearTimer();
    stopSound();
    opening = false;
    requestedMusic = false;
    reader = undefined;
    withMusic?.removeAttribute("aria-disabled");
    elapsed = 0;
    delete scene.dataset.opening;
    unwrap!.removeAttribute("aria-disabled");
    status!.textContent = "";
    const { bookmark } = readProgress();
    resume!.hidden = !bookmark;
    if (bookmark) resume!.href = "./book/#" + bookmark;
  }

  function prepareReader() {
    const url = new URL(book!.href);
    const request = new AbortController();
    const timeout = window.setTimeout(() => request.abort(), 4500);
    return Promise.all([
      fetch(url.pathname, { credentials: "same-origin", signal: request.signal }).then(async response => {
        if (!response.ok) throw new Error("The book is unavailable");
        return new DOMParser().parseFromString(await response.text(), "text/html");
      }),
      import("./book"),
    ]).then(([page, { mountBook }]) => {
      const main = page.querySelector<HTMLElement>(".book-main[data-personal-adventure]");
      const mast = page.querySelector(".mast");
      const collection = page.querySelector(".collection");
      const photos = page.querySelector(".photo-viewer");
      if (!main || !mast || !collection || !photos) return;
      return () => {
        history.pushState(null, "", url);
        document.title = page.title;
        document.body.classList.replace("entry", "book");
        hideDiorama();
        reset();
        document.querySelector(".mast")?.replaceWith(mast);
        scene.closest("main")?.replaceWith(main, photos, collection);
        mountBook(main, true);
        window.scrollTo(0, 0);
        main.querySelector("h1")?.focus({ preventScroll: true });
        window.addEventListener("popstate", () => {
          if (location.pathname !== url.pathname) location.reload();
        });
      };
    }).catch(() => undefined).finally(() => window.clearTimeout(timeout));
  }

  async function openBook() {
    const destination = book!.href;
    const withSoundtrack = requestedMusic;
    clearTimer();
    stopSound();
    if (import.meta.env.PUBLIC_CHRISTMAS && reader) {
      const pending = reader;
      const reveal = await pending;
      if (!mountedPage || reader !== pending) return;
      if (reveal) {
        try {
          reveal();
          return;
        } catch { /* A regular navigation remains available. */ }
      }
    }
    // Store one explicit request in the current tab only. No third-party frame
    // is requested by an ordinary visit or by a fabricated URL parameter.
    try {
      if (withSoundtrack) sessionStorage.setItem("christmas93:gift-music", "apple");
      else sessionStorage.removeItem("christmas93:gift-music");
    } catch { /* Book offers the player button even without storage. */ }
    window.location.assign(destination);
  }

  function runTimer() {
    began = performance.now();
    timer = window.setTimeout(openBook, duration + readingHold - elapsed);
  }

  scene.style.setProperty("--opening-duration", duration + "ms");
  function beginOpening(music: boolean) {
    if (opening) return;
    opening = true;
    unwrap!.setAttribute("aria-disabled", "true");
    withMusic?.setAttribute("aria-disabled", "true");
    requestedMusic = music;
    if (import.meta.env.PUBLIC_CHRISTMAS && publicArcade) reader = prepareReader();
    if (reduceMotion.matches || paused) {
      openBook();
      return;
    }
    scene.dataset.opening = "";
    status!.textContent = "The gift is opening. You can open the book now from the link.";
    runTimer();
    viewer?.refresh();
    if (!requestedMusic) void playFanfare();
  }
  unwrap.addEventListener("click", () => beginOpening(publicArcade));
  withMusic?.addEventListener("click", () => beginOpening(true));
  motion.addEventListener("click", () => {
    paused = !paused;
    motion.setAttribute("aria-pressed", String(paused));
    scene.toggleAttribute("data-paused", paused);
    viewer?.refresh();
    if (!opening) return;
    if (paused) {
      elapsed += performance.now() - began;
      clearTimer();
      stopSound();
      status.textContent = "Gift effects paused.";
    } else {
      status.textContent = "Gift effects resumed.";
      runTimer();
      void playFanfare(elapsed / 1000);
    }
  });
  mode.addEventListener("click", () => {
    prefers3D = !viewer && !mounting;
    if (prefers3D) void showDiorama();
    else hideDiorama();
  });
  sound?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    sound.setAttribute("aria-pressed", String(soundEnabled));
    if (!soundEnabled) stopSound();
    else if (opening && !paused) void playFanfare((elapsed + performance.now() - began) / 1000);
  });
  // A changed OS preference wins, including during a paused sequence.
  reduceMotion.addEventListener?.("change", (event) => {
    showModeControl();
    if (event.matches) {
      hideDiorama();
      if (opening) openBook();
    } else void showDiorama();
  });
  window.addEventListener("pagehide", () => {
    mountedPage = false;
    hideDiorama();
    reset();
  });
  window.addEventListener("pageshow", () => {
    if (!scene.isConnected) return;
    mountedPage = true;
    reset();
    window.setTimeout(showDiorama, 160);
  });
  reset();
  showModeControl();
  window.setTimeout(showDiorama, 160);
  if (sound) sound.hidden = !Audio;
  unwrap.hidden = false;
  if (withMusic) withMusic.hidden = false;
  controls.hidden = false;
  scene.dataset.effects = "";
}

const scene = document.querySelector<HTMLElement>(".gift-scene");
if (scene) enhanceEntry(scene);

const countdown = document.querySelector<HTMLElement>("[data-countdown]");
if (countdown) startCountdown(countdown);
