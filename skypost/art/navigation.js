import { ready } from './moments/moments.js'

// The native language picker and full-size screenshot links also work without JS.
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

ready.then(() => {
  const gallery = document.querySelector('#play')
  const steps = [...gallery.querySelectorAll('.mo-pc__step')]
  const photos = [...gallery.querySelectorAll('figure')]
  if (!steps.length || steps.length !== photos.length) return
  const live = () => gallery.classList.contains('is-live')
  let selected = 0
  const buttons = steps.map((step,index) => {
    const link = step.querySelector('.step-link')
    const button = document.createElement('button')
    button.type = 'button'
    button.className = link.className
    button.textContent = link.textContent
    const desc = step.querySelector('p')
    button.setAttribute('aria-describedby', desc.id)
    button.setAttribute('aria-controls', photos[index].id = 'screen-' + index)
    link.replaceWith(button)
    button.addEventListener('click', () => choose(index))
    button.addEventListener('keydown',event => {
      const keys = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:steps.length-1}
      if (!Object.hasOwn(keys,event.key)) return
      event.preventDefault()
      const next = (keys[event.key]+steps.length)%steps.length
      buttons[next].focus({ preventScroll:true })
      choose(next)
    })
    return button
  })
  function choose(index) {
    if (live()) {
      // Go to the middle of the chapter in the native scroll range.
      const rect = gallery.getBoundingClientRect()
      const offset = (index + 0.5) * (rect.height - innerHeight) / steps.length
      window.scrollTo({top:window.scrollY + rect.top + offset,behavior:'instant'})
    } else {
      selected = index
      sync()
    }
  }
  function sync() {
    if (live()) {
      const at = steps.findIndex(s=>s.classList.contains('is-on'))
      if (at >= 0) selected = at
    }
    steps.forEach((step,i) => {
      const current = i === selected
      if (step.classList.contains('chosen') !== current) step.classList.toggle('chosen',current)
      buttons[i].setAttribute('aria-pressed',String(current))
      // Keep collapsed descriptions available by reference without reading them as open panels.
      step.querySelector('p').setAttribute('aria-hidden',String(!current))
      photos[i].inert = !current
      photos[i].setAttribute('aria-hidden',String(!current))
      photos[i].querySelector('a').tabIndex = current ? 0 : -1
    })
  }
  sync()
  gallery.classList.add('enhanced')
  const changes = new MutationObserver(sync)
  for (const node of [gallery,...steps]) changes.observe(node,{attributeFilter:['class']})
})
