import { readProgress } from "./progress";

function enhanceEntry(scene: HTMLElement) {
  const unwrap = scene.querySelector<HTMLButtonElement>("[data-unwrap]");
  const controls = scene.querySelector<HTMLElement>(".effect-controls");
  const sound = scene.querySelector<HTMLButtonElement>("[data-sound]");
  const motion = scene.querySelector<HTMLButtonElement>("[data-motion]");
  const status = scene.querySelector<HTMLElement>("[data-opening-status]");
  const book = scene.querySelector<HTMLAnchorElement>(".entry-actions a");
  const resume = scene.querySelector<HTMLAnchorElement>("[data-resume]");
  if (!unwrap || !controls || !sound || !motion || !status || !book || !resume) return;

  const duration = 2300;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fallbackAudio = (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const Audio = window.AudioContext || fallbackAudio;
  let audio: AudioContext | null = null;
  let soundEnabled = false;
  let paused = false;
  let opening = false;
  let timer: number | undefined;
  let elapsed = 0;
  let began = 0;

  function stopSound() {
    const player = audio;
    audio = null;
    if (player && player.state !== "closed") void player.close().catch(() => {});
  }

  async function playFanfare() {
    if (!Audio || !soundEnabled) return;
    try {
      const player = new Audio();
      audio = player;
      await player.resume();
      if (audio !== player || paused || !opening) return;
      const start = player.currentTime;
      // An original four-note bell motif, synthesized on this device.
      [523.25, 659.25, 783.99, 1046.5].forEach((pitch, index) => {
        const bell = player.createOscillator();
        const envelope = player.createGain();
        const time = start + index * 0.15;
        bell.type = "sine";
        bell.frequency.value = pitch;
        envelope.gain.setValueAtTime(0.0001, time);
        envelope.gain.exponentialRampToValueAtTime(0.055, time + 0.025);
        envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.55);
        bell.connect(envelope).connect(player.destination);
        bell.start(time);
        bell.stop(time + 0.56);
      });
    } catch {
      stopSound();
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
    elapsed = 0;
    delete scene.dataset.opening;
    unwrap!.removeAttribute("aria-disabled");
    status!.textContent = "";
    const { bookmark } = readProgress();
    resume!.hidden = !bookmark;
    if (bookmark) resume!.href = "./book/#" + bookmark;
  }

  function openBook() {
    clearTimer();
    stopSound();
    window.location.assign(book!.href);
  }

  function runTimer() {
    began = performance.now();
    timer = window.setTimeout(openBook, duration - elapsed);
  }

  scene.style.setProperty("--opening-duration", duration + "ms");
  unwrap.addEventListener("click", () => {
    if (opening) return;
    if (reduceMotion.matches || paused) {
      openBook();
      return;
    }
    opening = true;
    scene.dataset.opening = "";
    unwrap.setAttribute("aria-disabled", "true");
    status.textContent = "The gift is opening. You can open the book now from the link.";
    runTimer();
    void playFanfare();
  });
  motion.addEventListener("click", () => {
    paused = !paused;
    motion.setAttribute("aria-pressed", String(paused));
    scene.toggleAttribute("data-paused", paused);
    if (!opening) return;
    if (paused) {
      elapsed += performance.now() - began;
      clearTimer();
      stopSound();
      status.textContent = "Gift effects paused.";
    } else {
      status.textContent = "Gift effects resumed.";
      runTimer();
    }
  });
  sound.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    sound.setAttribute("aria-pressed", String(soundEnabled));
    if (!soundEnabled) stopSound();
  });
  // A changed OS preference wins, including during a paused sequence.
  reduceMotion.addEventListener?.("change", (event) => {
    if (event.matches && opening) openBook();
  });
  window.addEventListener("pagehide", reset);
  window.addEventListener("pageshow", reset);
  reset();
  sound.hidden = !Audio;
  unwrap.hidden = false;
  controls.hidden = false;
}

const scene = document.querySelector<HTMLElement>(".gift-scene");
if (scene) enhanceEntry(scene);
