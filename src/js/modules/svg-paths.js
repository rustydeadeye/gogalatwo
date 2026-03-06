import { gsap, DrawSVGPlugin, ScrollTrigger } from '../utils/gsap-register.js'

/**
 * Animate SVG paths in on scroll (scrub-driven)
 */
export function initBotanicalDraw(svgEl, triggerEl, options = {}) {
  const paths = svgEl.querySelectorAll('.botanical-path, path, line, circle')
  if (!paths.length) return

  gsap.set(paths, { drawSVG: '0%' })

  gsap.to(paths, {
    drawSVG: '100%',
    stagger: options.stagger ?? 0.04,
    ease: 'none',
    scrollTrigger: {
      trigger: triggerEl,
      start: options.start ?? 'top 75%',
      end:   options.end   ?? 'bottom 35%',
      scrub: options.scrub ?? 1.8,
    },
  })
}

/**
 * Draw paths once when they enter the viewport (not scrubbed)
 */
export function drawOnce(selector, triggerEl, options = {}) {
  const paths = typeof selector === 'string'
    ? document.querySelectorAll(selector)
    : selector

  if (!paths || !paths.length) return

  gsap.set(paths, { drawSVG: '0%' })

  gsap.to(paths, {
    drawSVG: '100%',
    duration: options.duration ?? 1.4,
    ease:     options.ease     ?? 'power2.inOut',
    stagger:  options.stagger  ?? 0.07,
    delay:    options.delay    ?? 0,
    scrollTrigger: {
      trigger:      triggerEl,
      start:        options.start  ?? 'top 82%',
      toggleActions: 'play none none reverse',
    },
  })
}

/**
 * Draw a single rule SVG from the center outward
 * (achieved by drawing from 50%,50% using two half-paths, or simply drawing 0%→100%)
 */
export function drawRule(pathEl, triggerEl, options = {}) {
  if (!pathEl) return

  gsap.set(pathEl, { drawSVG: '0% 0%' })

  gsap.to(pathEl, {
    drawSVG: '0% 100%',
    duration: options.duration ?? 1.2,
    ease:     options.ease     ?? 'power2.inOut',
    scrollTrigger: {
      trigger:       triggerEl,
      start:         'top 70%',
      toggleActions: 'play none none reverse',
    },
  })
}

// Gallery frame border is handled in gallery.js (requires containerAnimation: tween)
