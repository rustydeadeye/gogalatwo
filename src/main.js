import './styles/main.css'
import { gsap, ScrollTrigger } from './js/utils/gsap-register.js'
import { initLenis, startScroll, refreshLenis } from './js/modules/lenis.js'
import { initCursor } from './js/modules/cursor.js'
import { initLoader } from './js/modules/loader.js'
import { initHero } from './js/modules/hero.js'
import { initAbout } from './js/modules/about.js'
import { initServices } from './js/modules/services.js'
import { initGallery } from './js/modules/gallery.js'
import { initVenues } from './js/modules/venues.js'
import { initContact } from './js/modules/contact.js'

function initMobileNav() {
  const btn    = document.getElementById('nav-hamburger')
  const drawer = document.getElementById('nav-mobile')
  if (!btn || !drawer) return

  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  let previousFocus = null

  function closeDrawer() {
    drawer.classList.remove('is-open')
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-label', 'Open menu')
    drawer.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKeyDown)
    if (previousFocus instanceof HTMLElement) previousFocus.focus()
  }

  function openDrawer() {
    previousFocus = document.activeElement
    drawer.classList.add('is-open')
    btn.setAttribute('aria-expanded', 'true')
    btn.setAttribute('aria-label', 'Close menu')
    drawer.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)

    const focusables = drawer.querySelectorAll(focusableSelector)
    if (focusables.length) focusables[0].focus()
  }

  function onKeyDown(e) {
    if (!drawer.classList.contains('is-open')) return

    if (e.key === 'Escape') {
      e.preventDefault()
      closeDrawer()
      return
    }

    if (e.key !== 'Tab') return

    const focusables = [...drawer.querySelectorAll(focusableSelector)]
    if (!focusables.length) return

    const first = focusables[0]
    const last = focusables[focusables.length - 1]

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  btn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('is-open')
    if (isOpen) closeDrawer()
    else openDrawer()
  })

  // Close on any drawer link click
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      closeDrawer()
    })
  })
}

async function init() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) document.documentElement.classList.add('reduced-motion')

  // 1. Wait for fonts before starting — prevents FOUT in loader wordmark
  if (!reduceMotion) await document.fonts.ready

  // 2. GSAP plugins already registered in gsap-register.js

  // 3. Lenis smooth scroll (starts paused)
  if (!reduceMotion) initLenis()

  // 4. Custom cursor (desktop only) + mobile nav
  if (!reduceMotion) initCursor()
  initMobileNav()

  // 5. Loader — awaits completion before continuing
  await initLoader({ skip: reduceMotion })

  // 6. Start smooth scroll now that loader is done
  if (!reduceMotion) startScroll()

  // 7. Initialize all section animations
  if (reduceMotion) {
    initServices({ reducedMotion: true })
    initGallery({ reducedMotion: true })
    initVenues({ reducedMotion: true })
  } else {
    initHero()
    initAbout()
    initServices()
    initGallery()
    initVenues()
    initContact()
  }

  // 8. Refresh ScrollTrigger + sync Lenis scroll bounds after all animations are set up.
  //    GSAP adds pin spacers synchronously; Lenis detects height changes via ResizeObserver
  //    which fires asynchronously. refreshLenis() forces an immediate recalculation so
  //    Lenis knows the full scrollable height (including gallery + about pin spacers)
  //    before the user starts scrolling.
  if (!reduceMotion) {
    ScrollTrigger.refresh()
    refreshLenis()
  }

  // 9. Refresh again after a short delay (catches any late layout paint)
  if (!reduceMotion) {
    setTimeout(() => {
      ScrollTrigger.refresh()
      refreshLenis()
    }, 500)
  }
}

init()
