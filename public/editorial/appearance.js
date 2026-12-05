(() => {
  try {
    const appearance = localStorage.getItem("devonakins-editorial-appearance");
    if (appearance === "light" || appearance === "dark")
      document.documentElement.dataset.appearance = appearance;
  } catch {
    // System appearance remains available when storage is disabled.
  }
})();
