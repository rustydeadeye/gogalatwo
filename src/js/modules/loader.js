import { gsap, DrawSVGPlugin } from '../utils/gsap-register.js'

export function initLoader(options = {}) {
  const { skip = false } = options

  return new Promise((resolve) => {
    const loaderEl   = document.getElementById('loader')
    const mandala    = document.querySelector('.loader-mandala')
    const paths      = mandala ? mandala.querySelectorAll('.mandala-path') : []
    const wordmark   = document.querySelector('.loader-wordmark')
    const veilLeft   = document.querySelector('.loader-veil--left')
    const veilRight  = document.querySelector('.loader-veil--right')

    if (!loaderEl || !paths.length || skip) {
      // No loader elements — skip straight to content
      if (loaderEl) {
        loaderEl.style.pointerEvents = 'none'
        loaderEl.setAttribute('aria-hidden', 'true')
        loaderEl.style.display = 'none'
      }
      resolve()
      return
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })

    // 1. Show mandala container
    tl.set(mandala, { opacity: 1 })

    // 2. Draw all mandala paths from 0% to 100%
    tl.fromTo(
      paths,
      { drawSVG: '0%' },
      {
        drawSVG: '100%',
        duration: 1.6,
        ease: 'power2.inOut',
        stagger: {
          each: 0.05,
          from: 'start',
        },
      },
      0
    )

    // 3. Fade in wordmark
    tl.to(
      wordmark,
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
      1.3
    )

    // 4. Hold for a beat
    tl.to({}, { duration: 0.5 }, 2.3)

    // 5. Undraw mandala + fade wordmark simultaneously
    tl.to(
      paths,
      { drawSVG: '0%', duration: 0.5, ease: 'power2.in', stagger: { each: 0.02, from: 'end' } },
      2.8
    )
    tl.to(wordmark, { opacity: 0, y: -6, duration: 0.45, ease: 'power2.in' }, 2.8)

    // 6. Split the veil — both halves slide away
    tl.to(
      veilLeft,
      { x: '-100%', duration: 0.9, ease: 'power3.inOut' },
      3.2
    )
    tl.to(
      veilRight,
      { x: '100%', duration: 0.9, ease: 'power3.inOut' },
      3.2
    )

    // 7. Remove loader from layout, resolve promise
    tl.call(() => {
      loaderEl.style.pointerEvents = 'none'
      loaderEl.setAttribute('aria-hidden', 'true')
      gsap.set(loaderEl, { display: 'none' })
      resolve()
    }, [], 3.95)
  })
}
