import { gsap } from '../utils/gsap-register.js'

const STATES = {
  DEFAULT: 'default',
  HOVER:   'hover',
  VIEW:    'view',
  DRAG:    'drag',
}

let dot, ring, label
let mouseX = 0, mouseY = 0
let ringX = 0, ringY = 0
let currentState = STATES.DEFAULT
let isTouch = false

export function initCursor() {
  // Skip on touch-only devices
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

  dot   = document.getElementById('cursor-dot')
  ring  = document.getElementById('cursor-ring')
  label = document.getElementById('cursor-label')

  if (!dot || !ring) return

  // Initial position off-screen
  gsap.set([dot, ring], { x: -100, y: -100 })

  // Dot follows mouse instantly
  document.addEventListener('mousemove', onMouseMove)

  // Ring lags behind via GSAP ticker lerp
  gsap.ticker.add(updateRing)

  // Cursor enter/leave page
  document.addEventListener('mouseleave', () => {
    gsap.to([dot, ring], { opacity: 0, duration: 0.3 })
  })
  document.addEventListener('mouseenter', () => {
    gsap.to([dot, ring], { opacity: 1, duration: 0.3 })
  })

  // Attach states to interactive elements
  attachHoverStates()
}

function onMouseMove(e) {
  mouseX = e.clientX
  mouseY = e.clientY
  gsap.set(dot, { x: mouseX, y: mouseY })
}

function updateRing() {
  const lerpFactor = 0.11
  ringX += (mouseX - ringX) * lerpFactor
  ringY += (mouseY - ringY) * lerpFactor
  gsap.set(ring, { x: ringX, y: ringY })
}

function attachHoverStates() {
  // Standard hover — links, CTAs, nav items
  const hoverEls = document.querySelectorAll('a, button, .nav-cta')
  hoverEls.forEach((el) => {
    el.addEventListener('mouseenter', () => setState(STATES.HOVER))
    el.addEventListener('mouseleave', () => setState(STATES.DEFAULT))
  })

  // "View" state — service rows
  const serviceRows = document.querySelectorAll('.service-row')
  serviceRows.forEach((row) => {
    row.addEventListener('mouseenter', () => setState(STATES.VIEW, 'View'))
    row.addEventListener('mouseleave', () => setState(STATES.DEFAULT))
  })

  // "Drag" state — gallery section
  const gallerySection = document.getElementById('gallery-pin')
  if (gallerySection) {
    gallerySection.addEventListener('mouseenter', () => setState(STATES.DRAG, '← →'))
    gallerySection.addEventListener('mouseleave', () => setState(STATES.DEFAULT))
  }
}

function setState(state, labelText = '') {
  if (currentState === state) return
  currentState = state

  switch (state) {
    case STATES.HOVER:
      gsap.to(ring, { width: 52, height: 52, borderRadius: '50%', duration: 0.35, ease: 'power3.out' })
      gsap.to(dot,  { scale: 0, duration: 0.2, ease: 'power2.out' })
      gsap.to(label, { opacity: 0, duration: 0.15 })
      break

    case STATES.VIEW:
      gsap.to(ring, { width: 76, height: 76, borderRadius: '50%', duration: 0.4, ease: 'power3.out' })
      gsap.to(dot,  { scale: 0, duration: 0.2 })
      if (label) {
        label.textContent = labelText
        gsap.to(label, { opacity: 1, duration: 0.25, delay: 0.1 })
      }
      break

    case STATES.DRAG:
      gsap.to(ring, { width: 88, height: 44, borderRadius: '44px', duration: 0.45, ease: 'power3.out' })
      gsap.to(dot,  { scale: 0, duration: 0.2 })
      if (label) {
        label.textContent = labelText
        gsap.to(label, { opacity: 1, duration: 0.25, delay: 0.1 })
      }
      break

    case STATES.DEFAULT:
    default:
      gsap.to(ring, { width: 32, height: 32, borderRadius: '50%', duration: 0.4, ease: 'power3.out' })
      gsap.to(dot,  { scale: 1, duration: 0.25, ease: 'power3.out' })
      gsap.to(label, { opacity: 0, duration: 0.15 })
      if (label) label.textContent = ''
      break
  }
}

export { setState, STATES }
