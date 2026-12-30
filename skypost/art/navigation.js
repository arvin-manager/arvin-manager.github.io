// No storage or network calls. Native details and language links work without JS.
const menu = document.querySelector('.language')
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
for (const kind of ['click','focusin']) {
  document.addEventListener(kind, event => { if (!menu.contains(event.target)) menu.open = false })
}
const row = document.querySelector('[data-moment]')
function nameControl() {
  const button = row.querySelector('.mo-mq__pause')
  if (button) button.setAttribute('aria-label', row.classList.contains('is-paused') ? row.dataset.play : row.dataset.pause)
}
new MutationObserver(nameControl).observe(row, { childList:true, attributes:true, attributeFilter:['class'] })
nameControl()
