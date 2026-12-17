if(document.currentScript?.hasAttribute('data-edition'))document.documentElement.dataset.theme='paper'
// Apply preferences before the first article paint. Private browsing may block storage.
try {
  for (const key of ['theme', 'size', 'width', 'font']) {
    const value = localStorage.getItem('reader-' + key)
    if (value && /^[a-z]{4,10}$/.test(value))
      document.documentElement.dataset[key] = value
  }
} catch {
  /* Use defaults. */
}
