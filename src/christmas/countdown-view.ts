import { christmasCountdown } from "./countdown.mjs";

export function startCountdown(panel: HTMLElement) {
  const grid = panel.querySelector<HTMLElement>("[data-countdown-grid]");
  const greeting = panel.querySelector<HTMLElement>("[data-christmas-greeting]");
  const date = panel.querySelector<HTMLTimeElement>("time");
  const values = Array.from(panel.querySelectorAll<HTMLElement>("[data-unit]"));
  if (!grid || !greeting || !date || values.length !== 4) return;

  const update = () => {
    const current = christmasCountdown(new Date());
    const target = current.targetYear + "-12-25";
    if (date.dateTime !== target) {
      date.dateTime = target;
      date.textContent = "December 25, " + current.targetYear;
    }
    grid.hidden = current.isChristmas;
    greeting.hidden = !current.isChristmas;
    const digits = [current.days, current.hours, current.minutes, current.seconds];
    values.forEach((value, index) => {
      const text = String(digits[index]).padStart(2, "0");
      if (value.textContent !== text) value.textContent = text;
    });
  };

  let interval: number | undefined;
  function clear() {
    window.clearTimeout(interval);
    interval = undefined;
  }
  function tick() {
    update();
    interval = window.setTimeout(tick, 1005 - Date.now() % 1000);
  }
  function sync() {
    clear();
    if (!document.hidden) tick();
  }
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", clear);
  window.addEventListener("pageshow", sync);
  sync();
}
