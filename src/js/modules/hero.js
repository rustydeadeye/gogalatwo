import { gsap, ScrollTrigger } from '../utils/gsap-register.js'

export function initHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

  const eyebrow    = document.querySelector('.hero-eyebrow')
  const lineInners = document.querySelectorAll('.hero-title .line-inner')
  const tagline    = document.querySelector('.hero-tagline')
  const ctaWrap    = document.querySelector('.hero-cta-wrap')
  const imageWrap  = document.querySelector('.hero-image-wrapper')
  const badge      = document.querySelector('.hero-badge-wrap')
  const marquee    = document.querySelector('.hero-marquee')
  const ornament   = document.querySelector('.hero-ornament')
  const ctaPath    = document.getElementById('cta-underline-path')

  // Set initial states for image (reveal from bottom)
  gsap.set(imageWrap, { clipPath: 'inset(100% 0 0 0)' })
  gsap.set(badge, { scale: 0, opacity: 0 })

  // Eyebrow
  tl.fromTo(
    eyebrow,
    { y: 28, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.85 },
    0
  )

  // H1 lines — wipe up from behind line-mask
  lineInners.forEach((inner, i) => {
    tl.fromTo(
      inner,
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.0, ease: 'power3.out' },
      0.18 + i * 0.13
    )
  })

  // Tagline
  tl.fromTo(
    tagline,
    { y: 22, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.9 },
    0.82
  )

  // CTA wrapper
  tl.fromTo(
    ctaWrap,
    { opacity: 0 },
    { opacity: 1, duration: 0.6 },
    1.05
  )

  // CTA underline draw
  if (ctaPath) {
    gsap.set(ctaPath, { drawSVG: '0%' })
    tl.to(ctaPath, { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut' }, 1.2)
  }

  // Image reveal from bottom
  tl.to(
    imageWrap,
    { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'power3.inOut' },
    1.1
  )

  // Badge scale in with elastic
  tl.fromTo(
    badge,
    { scale: 0, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1.0, ease: 'back.out(1.4)' },
    1.35
  )

  // Ornament corner
  tl.fromTo(
    ornament,
    { opacity: 0 },
    { opacity: 1, duration: 1.2 },
    1.5
  )

  // Marquee slide up
  tl.fromTo(
    marquee,
    { y: 48, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.75 },
    1.55
  )

  // ─── CTA hover: underline wipe effect ───
  if (ctaPath) {
    const ctaEl = document.querySelector('.hero-cta')
    if (ctaEl) {
      ctaEl.addEventListener('mouseenter', () => {
        gsap.to(ctaPath, {
          drawSVG: '0%',
          duration: 0.28,
          ease: 'power2.in',
          onComplete: () => {
            gsap.to(ctaPath, {
              drawSVG: '100%',
              duration: 0.45,
              ease: 'power2.out',
            })
          },
        })
      })
    }
  }

  // ─── Subtle parallax on hero image on scroll ───
  gsap.to('.hero-image', {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero-section',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
  })

  // ─── Nav scrolled class via ScrollTrigger ───
  ScrollTrigger.create({
    start: 'top -70',
    end: 99999,
    toggleClass: { targets: '#nav', className: 'nav--scrolled' },
  })
}
