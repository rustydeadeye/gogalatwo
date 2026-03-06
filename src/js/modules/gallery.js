import { gsap, ScrollTrigger } from '../utils/gsap-register.js'
import { drawOnce } from './svg-paths.js'

export function initGallery(options = {}) {
  const reducedMotion   = options.reducedMotion ?? false
  const pinWrapper      = document.getElementById('gallery-pin')
  const track           = document.getElementById('gallery-track')
  const panels          = track ? [...track.querySelectorAll('.gallery-panel')] : []
  const heading         = document.querySelector('.gallery-heading')
  const galleryUnderline = document.querySelector('#gallery-underline-path')

  // ─── Reduced-motion: show everything immediately ───
  if (reducedMotion) {
    if (heading)          gsap.set(heading, { opacity: 1 })
    if (galleryUnderline) gsap.set(galleryUnderline, { drawSVG: '100%' })
    gsap.set(panels, { opacity: 1, clipPath: 'inset(0 0 0 0)' })
    // Make track natively scrollable so off-screen panels are reachable
    if (track) {
      track.style.overflowX = 'auto'
      track.style.paddingBottom = '16px'
    }
    if (pinWrapper) pinWrapper.style.overflow = 'visible'
    return
  }

  if (!pinWrapper || !track) return

  // ─── Heading entrance ───
  if (heading) {
    gsap.fromTo(heading,
      { y: 28, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.gallery-preamble', start: 'top 80%' },
      }
    )
  }

  if (galleryUnderline) {
    drawOnce([galleryUnderline], document.querySelector('.gallery-preamble'), {
      duration: 0.9, start: 'top 70%',
    })
  }

  // ─── Mobile: staggered vertical fade-in ───
  if (window.matchMedia('(max-width: 900px)').matches) {
    initMobileGallery(panels)
    return
  }

  // ─── Desktop: GSAP pinned horizontal scroll ───
  buildHorizontalScroll(pinWrapper, track, panels)
}

// ─────────────────────────────────────────────────────────────
// Desktop GSAP horizontal scroll
// ─────────────────────────────────────────────────────────────

// Calculate how far the track must travel.
// IMPORTANT: track has overflow:visible so track.scrollWidth === track.clientWidth
// (browsers return clientWidth for scrollWidth when there is no scroll context).
// Instead, sum the actual panel offsetWidths + gaps + padding.
function getTravelDistance(pinWrapper, track, panels) {
  const style      = getComputedStyle(track)
  const padLeft    = parseFloat(style.paddingLeft)  || 0
  const padRight   = parseFloat(style.paddingRight) || 0
  const gap        = parseFloat(style.columnGap || style.gap) || 0
  const panelTotal = panels.reduce((sum, p) => sum + p.offsetWidth, 0)
  const total      = padLeft + panelTotal + gap * (panels.length - 1) + padRight
  return Math.max(0, total - pinWrapper.clientWidth)
}

function buildHorizontalScroll(pinWrapper, track, panels) {
  const getDistance = () => getTravelDistance(pinWrapper, track, panels)
  if (getDistance() <= 0) return

  // ── 1. Hide all panels (GSAP overrides CSS initial state) ──
  gsap.set(panels, { clipPath: 'inset(0 100% 0 0)' })

  // ── 2. Immediately reveal panels whose left edge is already
  //       inside the viewport at rest (before any scroll).
  //       Use offsetLeft — unaffected by GSAP transforms, always
  //       reflects the panel's natural layout position. ──
  revealInitialPanels(panels, pinWrapper)

  // ── 3. The main scrub tween + pin ──
  const horizontalTween = gsap.to(track, {
    x: () => -getDistance(),
    ease: 'none',
    scrollTrigger: {
      trigger: pinWrapper,
      start: 'top top',
      end: () => '+=' + getDistance(),
      pin: true,
      anticipatePin: 1,
      scrub: 1,
      invalidateOnRefresh: true,
      onRefresh() { revealInitialPanels(panels, pinWrapper) },
    },
  })

  // ── 4. Per-panel animations (containerAnimation) ──
  panels.forEach((panel) => {
    // Curtain reveal — fires when a panel's left edge enters the viewport
    ScrollTrigger.create({
      trigger: panel,
      containerAnimation: horizontalTween,
      start: 'left right',
      toggleActions: 'play none none reverse',
      onEnter:     () => gsap.to(panel, { clipPath: 'inset(0 0% 0 0)',   duration: 0.75, ease: 'power3.out' }),
      onLeaveBack: () => gsap.to(panel, { clipPath: 'inset(0 100% 0 0)', duration: 0.4,  ease: 'power2.in'  }),
    })

    // Image scale: subtle zoom-out as each panel travels through view
    const img = panel.querySelector('.gallery-panel-image img')
    if (img) {
      gsap.fromTo(img,
        { scale: 1.08 },
        {
          scale: 1, ease: 'none',
          scrollTrigger: {
            trigger: panel,
            containerAnimation: horizontalTween,
            start: 'left right',
            end: 'right left',
            scrub: true,
          },
        }
      )
    }
  })

  // ── 5. Element-specific animations ──

  const quoteText = document.querySelector('.gallery-quote')
  if (quoteText) {
    gsap.set(quoteText, { opacity: 0, y: 18 })
    ScrollTrigger.create({
      trigger: quoteText.closest('.gallery-panel'),
      containerAnimation: horizontalTween,
      start: 'left 65%',
      onEnter:     () => gsap.to(quoteText, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }),
      onLeaveBack: () => gsap.to(quoteText, { opacity: 0, y: 18, duration: 0.35 }),
    })
  }

  const frameRect = document.getElementById('gallery-frame-rect')
  if (frameRect) {
    gsap.set(frameRect, { drawSVG: '0%' })
    ScrollTrigger.create({
      trigger: frameRect.closest('.gallery-panel'),
      containerAnimation: horizontalTween,
      start: 'left 55%',
      onEnter:     () => gsap.to(frameRect, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }),
      onLeaveBack: () => gsap.to(frameRect, { drawSVG: '0%',   duration: 0.5 }),
    })
  }

  const ctaTitle = document.querySelector('.gallery-cta-title')
  if (ctaTitle) {
    gsap.set(ctaTitle, { opacity: 0, y: 22 })
    ScrollTrigger.create({
      trigger: ctaTitle.closest('.gallery-panel'),
      containerAnimation: horizontalTween,
      start: 'left 60%',
      onEnter: () => gsap.to(ctaTitle, { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }),
    })
  }

  // ── 6. Refresh once now — all triggers exist, positions are correct ──
  ScrollTrigger.refresh()

  // ── 7. Resize handling ──
  window.addEventListener('resize', debounce(() => {
    ScrollTrigger.refresh()
    revealInitialPanels(panels, pinWrapper)
  }, 250))
}

// Reveal panels whose natural layout position is already within the viewport.
// Uses offsetLeft (layout-based) so it works regardless of scroll state or
// any prior GSAP transforms applied to the track.
function revealInitialPanels(panels, pinWrapper) {
  const viewportW = pinWrapper.clientWidth
  panels.forEach((panel) => {
    if (panel.offsetLeft < viewportW) {
      gsap.set(panel, { clipPath: 'inset(0 0% 0 0)' })
    }
  })
}

// ─────────────────────────────────────────────────────────────
// Mobile: simple stagger fade-in
// ─────────────────────────────────────────────────────────────

function initMobileGallery(panels) {
  gsap.set(panels, { y: 28, opacity: 0, clipPath: 'inset(0 0 0 0)' })
  panels.forEach((panel) => {
    ScrollTrigger.create({
      trigger: panel,
      start: 'top 88%',
      onEnter: () => gsap.to(panel, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }),
    })
  })
}

// ─────────────────────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────────────────────

function debounce(fn, delay) {
  let id
  return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), delay) }
}
