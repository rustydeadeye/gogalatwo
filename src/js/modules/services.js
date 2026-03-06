import { gsap, ScrollTrigger } from '../utils/gsap-register.js'

let activeRow = null

export function initServices(options = {}) {
  const reducedMotion = options.reducedMotion ?? false
  const section      = document.getElementById('services')
  const rows         = document.querySelectorAll('.service-row')
  const titleInners  = document.querySelectorAll('.services-title .line-inner')

  if (!section || !rows.length) return

  if (reducedMotion) {
    gsap.set(rows, { y: 0, opacity: 1 })
    gsap.set(titleInners, { yPercent: 0, opacity: 1 })
    rows.forEach((row) => setupRowInteractions(row, { hoverEnabled: false, animated: false }))
    return
  }

  // Set initial states BEFORE creating ScrollTriggers
  gsap.set(rows, { y: 28, opacity: 0 })
  gsap.set(titleInners, { yPercent: 110 })

  // ─── Section entry animation ───
  ScrollTrigger.create({
    trigger: section,
    start: 'top 65%',
    toggleActions: 'play none none reverse',
    onEnter: () => {
      // Header lines
      gsap.to(titleInners, {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
      })

      // Rows stagger in
      gsap.to(rows, {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.2,
      })
    },
    onLeaveBack: () => {
      gsap.to(titleInners, { yPercent: 110, opacity: 0, duration: 0.4 })
      gsap.to(rows, { y: 28, opacity: 0, duration: 0.4, stagger: 0.06 })
    },
  })

  // ─── Accordion hover interactions ───
  rows.forEach((row) => setupRowInteractions(row, { hoverEnabled: true, animated: true }))
}

function setupRowInteractions(row, options = {}) {
  const hoverEnabled = options.hoverEnabled ?? true
  const animated = options.animated ?? true
  const collapsed = row.querySelector('.service-row-collapsed')
  const wrapper   = row.querySelector('.service-expand-wrapper')
  const copy      = row.querySelector('.service-expand-copy')
  const image     = row.querySelector('.service-expand-image')
  const arrow     = row.querySelector('.service-arrow')

  if (!collapsed || !wrapper) return

  gsap.set(wrapper, { height: 0, overflow: 'hidden' })
  wrapper.hidden = true
  collapsed.setAttribute('aria-expanded', 'false')

  if (hoverEnabled) {
    row.addEventListener('mouseenter', () => openRow(row, collapsed, wrapper, copy, image, arrow, animated))
    row.addEventListener('mouseleave', () => closeRow(row, collapsed, wrapper, copy, image, arrow, animated))
  }

  collapsed.addEventListener('click', () => {
    if (activeRow === row) {
      closeRow(row, collapsed, wrapper, copy, image, arrow, animated)
      activeRow = null
      return
    }

    if (activeRow) {
      const prevBtn     = activeRow.querySelector('.service-row-collapsed')
      const prevWrapper = activeRow.querySelector('.service-expand-wrapper')
      const prevCopy    = activeRow.querySelector('.service-expand-copy')
      const prevImage   = activeRow.querySelector('.service-expand-image')
      const prevArrow   = activeRow.querySelector('.service-arrow')
      closeRow(activeRow, prevBtn, prevWrapper, prevCopy, prevImage, prevArrow, animated)
    }

    openRow(row, collapsed, wrapper, copy, image, arrow, animated)
    activeRow = row
  })
}

function getExpandHeight(wrapper) {
  // Temporarily allow natural height to measure
  gsap.set(wrapper, { height: 'auto' })
  const h = wrapper.scrollHeight
  gsap.set(wrapper, { height: 0 })
  return h
}

function openRow(row, collapsed, wrapper, copy, image, arrow, animated = true) {
  // Close any currently open row (only on hover mode)
  if (activeRow && activeRow !== row) {
    const prevBtn     = activeRow.querySelector('.service-row-collapsed')
    const prevWrapper = activeRow.querySelector('.service-expand-wrapper')
    const prevCopy    = activeRow.querySelector('.service-expand-copy')
    const prevImage   = activeRow.querySelector('.service-expand-image')
    const prevArrow   = activeRow.querySelector('.service-arrow')
    closeRow(activeRow, prevBtn, prevWrapper, prevCopy, prevImage, prevArrow, animated)
  }
  activeRow = row
  wrapper.hidden = false
  if (collapsed) collapsed.setAttribute('aria-expanded', 'true')

  const expandH = getExpandHeight(wrapper)

  // Expand wrapper height
  gsap.to(wrapper, {
    height: expandH,
    duration: animated ? 0.62 : 0,
    ease: animated ? 'power3.inOut' : 'none',
  })

  // Reveal image from bottom
  if (image) {
    gsap.to(image, {
      clipPath: 'inset(0% 0 0 0)',
      duration: animated ? 0.75 : 0,
      ease: animated ? 'power3.out' : 'none',
      delay: animated ? 0.08 : 0,
    })
  }

  // Fade in copy
  if (copy) {
    gsap.set(copy, { y: 14, opacity: 0 })
    gsap.to(copy, {
      opacity: 1,
      y: 0,
      duration: animated ? 0.55 : 0,
      ease: animated ? 'power3.out' : 'none',
      delay: animated ? 0.22 : 0,
    })
  }

  // Rotate arrow
  if (arrow) {
    gsap.to(arrow, {
      rotation: 45,
      duration: animated ? 0.42 : 0,
      ease: animated ? 'power2.inOut' : 'none',
    })
  }
}

function closeRow(row, collapsed, wrapper, copy, image, arrow, animated = true) {
  if (activeRow === row) activeRow = null

  // Collapse height
  gsap.to(wrapper, {
    height: 0,
    duration: animated ? 0.5 : 0,
    ease: animated ? 'power3.in' : 'none',
    onComplete: () => {
      wrapper.hidden = true
    },
  })
  if (collapsed) collapsed.setAttribute('aria-expanded', 'false')

  if (image) {
    gsap.to(image, {
      clipPath: 'inset(100% 0 0 0)',
      duration: animated ? 0.4 : 0,
      ease: animated ? 'power2.in' : 'none',
    })
  }

  if (copy) {
    gsap.to(copy, {
      opacity: 0,
      y: -8,
      duration: animated ? 0.3 : 0,
      ease: animated ? 'power2.in' : 'none',
    })
  }

  if (arrow) {
    gsap.to(arrow, {
      rotation: 0,
      duration: animated ? 0.35 : 0,
      ease: animated ? 'power2.inOut' : 'none',
    })
  }
}
