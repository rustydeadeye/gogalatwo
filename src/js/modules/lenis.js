import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../utils/gsap-register.js'

let lenisInstance = null

export function initLenis() {
  const lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    infinite: false,
  })

  // Connect Lenis to GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update)

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })

  gsap.ticker.lagSmoothing(0)

  lenisInstance = lenis

  // Stop scrolling until loader completes
  lenis.stop()

  // Handle anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href')
      if (href === '#') return
      const target = document.querySelector(href)
      if (target) {
        e.preventDefault()
        lenis.scrollTo(target, { offset: -80 })
      }
    })
  })

  return lenis
}

export function getLenis() {
  return lenisInstance
}

export function startScroll() {
  if (lenisInstance) lenisInstance.start()
}

export function stopScroll() {
  if (lenisInstance) lenisInstance.stop()
}

// Force Lenis to re-read scroll bounds (call after GSAP adds pin spacers)
export function refreshLenis() {
  if (!lenisInstance) return
  if (typeof lenisInstance.resize === 'function') {
    lenisInstance.resize()
  } else {
    // Fallback: dispatch resize so Lenis's window listener recalculates
    window.dispatchEvent(new Event('resize'))
  }
}
