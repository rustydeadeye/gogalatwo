import { gsap, SplitText, ScrollTrigger } from '../utils/gsap-register.js'
import { initBotanicalDraw, drawOnce, drawRule } from './svg-paths.js'

export function initAbout() {
  // ─── Act 1: Pinned statement ───
  initAct1()

  // ─── Act 2: Botanical + copy ───
  initAct2()

  // ─── Act 3: Stats ───
  initStats()
}

function initAct1() {
  const act1     = document.getElementById('about-act1')
  const lines    = document.querySelectorAll('.about-statement-line')
  const rulePath = document.getElementById('about-rule-line')

  if (!act1 || !lines.length) return

  // Split lines by words for stagger animation
  const split = new SplitText(lines, { type: 'words' })

  // Set initial state
  gsap.set(split.words, { yPercent: 110, opacity: 0 })
  gsap.set(rulePath, { drawSVG: '0%' })

  // Build the scrubbed timeline
  const tl = gsap.timeline()

  // Words appear
  tl.to(split.words, {
    yPercent: 0,
    opacity: 1,
    stagger: 0.04,
    duration: 0.4,
    ease: 'power3.out',
  }, 0)

  // Rule draws in
  tl.to(rulePath, {
    drawSVG: '100%',
    duration: 0.5,
    ease: 'power2.inOut',
  }, 0.3)

  // Words fade out as scroll progresses
  tl.to(split.words, {
    opacity: 0,
    y: -20,
    stagger: 0.025,
    duration: 0.3,
    ease: 'power2.in',
  }, 0.7)

  tl.to(rulePath, {
    drawSVG: '0%',
    duration: 0.25,
    ease: 'power2.in',
  }, 0.8)

  // Pin Act 1, drive with scroll
  ScrollTrigger.create({
    trigger: act1,
    start: 'top top',
    end: '+=700',
    pin: true,
    pinSpacing: true,
    scrub: 1.5,
    animation: tl,
  })
}

function initAct2() {
  const botanicalSvg = document.getElementById('botanical-svg')
  const act2         = document.getElementById('about-act2')
  const h2Inners     = document.querySelectorAll('.about-h2 .line-inner')
  const bodyPs       = document.querySelectorAll('#about-body p')
  const sigPaths     = document.querySelectorAll('.signature-path')
  const sigEl        = document.getElementById('founder-signature')

  if (!act2) return

  // Set initial states BEFORE creating ScrollTriggers
  gsap.set(h2Inners, { yPercent: 110 })
  gsap.set(bodyPs, { y: 22, opacity: 0 })

  // Botanical draw driven by scroll scrub
  if (botanicalSvg) {
    initBotanicalDraw(botanicalSvg, act2, {
      start: 'top 65%',
      end: 'bottom 20%',
      scrub: 2,
    })
  }

  // H2 line reveals
  if (h2Inners.length) {
    ScrollTrigger.create({
      trigger: act2,
      start: 'top 72%',
      toggleActions: 'play none none reverse',
      onEnter: () => {
        gsap.to(h2Inners, {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
        })
      },
      onLeaveBack: () => {
        gsap.to(h2Inners, {
          yPercent: 110,
          opacity: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power2.in',
        })
      },
    })
  }

  // Body paragraphs stagger in
  if (bodyPs.length) {
    ScrollTrigger.create({
      trigger: '#about-body',
      start: 'top 80%',
      toggleActions: 'play none none reverse',
      onEnter: () => {
        gsap.to(bodyPs, {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.18,
          ease: 'power3.out',
        })
      },
    })
  }

  // Founder signature draw once
  if (sigPaths.length && sigEl) {
    drawOnce(sigPaths, sigEl, {
      duration: 2.2,
      ease: 'power2.inOut',
      stagger: 0.08,
      start: 'top 85%',
    })
  }
}

function initStats() {
  const statsEl   = document.getElementById('about-stats')
  const statNums  = document.querySelectorAll('.stat-num')

  if (!statsEl || !statNums.length) return

  gsap.set('.stat-item', { y: 24, opacity: 0 })

  let hasPlayed = false

  ScrollTrigger.create({
    trigger: statsEl,
    start: 'top 80%',
    onEnter: () => {
      if (hasPlayed) return
      hasPlayed = true

      statNums.forEach((el, i) => {
        const target = parseInt(el.dataset.target, 10)
        const obj    = { val: 0 }

        gsap.to(obj, {
          val: target,
          duration: 2.2,
          delay: i * 0.15,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.round(obj.val)
          },
        })
      })

      // Fade stats in
      gsap.to('.stat-item', { y: 0, opacity: 1, duration: 0.75, stagger: 0.12, ease: 'power3.out' })
    },
  })
}
