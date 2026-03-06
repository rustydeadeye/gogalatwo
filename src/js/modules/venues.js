import { gsap, ScrollTrigger } from '../utils/gsap-register.js'

export function initVenues(options = {}) {
  const reducedMotion = options.reducedMotion ?? false
  const section     = document.getElementById('venues')
  const titleInners = document.querySelectorAll('.venues-title .line-inner')
  const subtitle    = document.querySelector('.venues-subtitle')
  const items       = document.querySelectorAll('.venue-item')

  if (!section) return

  if (reducedMotion) {
    gsap.set([titleInners, subtitle], { opacity: 1, y: 0, yPercent: 0 })
    items.forEach(item => {
      gsap.set(item.querySelector('.venue-item-text'), { opacity: 1, y: 0 })
      gsap.set(item.querySelector('.venue-image-wrap'), { clipPath: 'inset(0 0% 0 0)' })
    })
    return
  }

  // ── Initial states ──
  gsap.set(titleInners, { yPercent: 110 })
  gsap.set(subtitle,    { y: 18, opacity: 0 })
  items.forEach(item => {
    gsap.set(item.querySelector('.venue-item-text'), { y: 28, opacity: 0 })
    gsap.set(item.querySelector('.venue-image-wrap'), { clipPath: 'inset(0 100% 0 0)' })
  })

  // ── Header entrance ──
  ScrollTrigger.create({
    trigger: section,
    start: 'top 68%',
    toggleActions: 'play none none reverse',
    onEnter: () => {
      gsap.to(titleInners, {
        yPercent: 0, opacity: 1,
        duration: 0.9, stagger: 0.12, ease: 'power3.out',
      })
      gsap.to(subtitle, {
        y: 0, opacity: 1,
        duration: 0.85, ease: 'power3.out', delay: 0.18,
      })
    },
    onLeaveBack: () => {
      gsap.to(titleInners, { yPercent: 110, opacity: 0, duration: 0.4 })
      gsap.to(subtitle,    { y: 18, opacity: 0, duration: 0.35 })
    },
  })

  // ── Per-item reveals ──
  items.forEach(item => {
    const textBlock  = item.querySelector('.venue-item-text')
    const imageWrap  = item.querySelector('.venue-image-wrap')

    ScrollTrigger.create({
      trigger: item,
      start: 'top 75%',
      toggleActions: 'play none none reverse',
      onEnter: () => {
        gsap.to(imageWrap, {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.0, ease: 'power3.inOut',
        })
        gsap.to(textBlock, {
          y: 0, opacity: 1,
          duration: 0.85, ease: 'power3.out', delay: 0.15,
        })
      },
      onLeaveBack: () => {
        gsap.to(imageWrap, { clipPath: 'inset(0 100% 0 0)', duration: 0.5, ease: 'power3.in' })
        gsap.to(textBlock, { y: 28, opacity: 0, duration: 0.4 })
      },
    })
  })
}
