/* First-party, pre-paint theme initialization for the editorial laboratory site. */
(() => {
  'use strict';
  const key = 'devonakins.appearance.v1';
  const previousKey = 'portfolio-theme';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = value => value === 'system' || value === 'light' || value === 'dark';
  function readPreference() {
    try {
      const saved = window.localStorage.getItem(key);
      if (valid(saved)) return saved;
      const previous = window.localStorage.getItem(previousKey);
      if (previous === 'light' || previous === 'dark') {
        window.localStorage.setItem(key, previous);
        window.localStorage.removeItem(previousKey);
        return previous;
      }
      return 'system';
    } catch {
      return 'system';
    }
  }
  let preference = readPreference();

  function apply() {
    const mode = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    root.dataset.theme = mode;
    root.dataset.themePreference = preference;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      const unified = root.dataset.appearanceFamily === 'portfolio';
      themeColor.setAttribute('content', mode === 'dark'
        ? (unified ? '#080e19' : '#0c111a')
        : (unified ? '#f5f5f7' : '#f3f1e9'));
    }
    document.querySelectorAll('[data-lab-theme-select]').forEach(control => {
      if (control.value !== preference) control.value = preference;
    });
  }
  function setPreference(value) {
    if (!valid(value)) return;
    preference = value;
    try {
      window.localStorage.removeItem(previousKey);
      if (value === 'system') window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      // The current page still honors the choice when storage is blocked.
    }
    apply();
  }
  function bindControls() {
    document.querySelectorAll('[data-pf-appearance]').forEach(control => { control.hidden = false; });
    document.querySelectorAll('[data-lab-theme-select]').forEach(control => {
      control.addEventListener('change', () => setPreference(control.value));
    });
    document.querySelectorAll('.pf-menu').forEach(menu => {
      menu.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !menu.open) return;
        menu.open = false;
        menu.querySelector('summary').focus();
      });
    });
    apply();
  }
  const onSystemChange = () => { if (preference === 'system') apply(); };
  if (typeof system.addEventListener === 'function') system.addEventListener('change', onSystemChange);
  else if (typeof system.addListener === 'function') system.addListener(onSystemChange);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      preference = readPreference();
      apply();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      preference = readPreference();
      apply();
    }
  });
  // Runs in <head>, before the stylesheets, to prevent a wrong-theme flash.
  apply();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindControls, { once: true });
  } else {
    bindControls();
  }
})();
