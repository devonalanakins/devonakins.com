const theme = document.querySelector('#appearance')
const root = document.documentElement
function reflect() {
  const dark = root.dataset.theme !== 'paper'
  theme.setAttribute(
    'aria-label',
    dark ? 'Use light appearance' : 'Use dark appearance',
  )
  theme.title = theme.getAttribute('aria-label')
}
if (theme) {
  theme.hidden = false
  reflect()
  theme.onclick = () => {
    const next = root.dataset.theme === 'paper' ? 'night' : 'paper'
    root.dataset.theme = next
    const select = document.querySelector('[name=theme]')
    if (select) select.value = next
    try {
      localStorage.setItem('reader-theme', next)
    } catch {}
  }
  new MutationObserver(reflect).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
}
const share = document.querySelector('[data-share]')
if (share && navigator.clipboard) {
  share.hidden = false
  share.onclick = async () => {
    const url = document.querySelector('[rel=canonical]').href
    try {
      await navigator.clipboard.writeText(url)
      share.nextElementSibling.textContent = 'Link copied'
    } catch {
      share.nextElementSibling.textContent = url
    }
  }
}
const choices = document.querySelector('.switches')
if (choices) {
  const keys = [...choices.querySelectorAll('button')]
  function select(active) {
    for (const key of keys) {
      key.setAttribute('aria-pressed', key === active)
      const panel = document.getElementById(key.getAttribute('aria-controls'))
      panel.hidden = key !== active
      panel.querySelector('h3').className = 'sr'
    }
  }
  keys.forEach((key) => (key.onclick = () => select(key)))
  select(keys[0])
  choices.hidden = false
}
