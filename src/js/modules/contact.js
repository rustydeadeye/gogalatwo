import { gsap, ScrollTrigger } from '../utils/gsap-register.js'

export function initContact() {
  const section    = document.getElementById('contact')
  const titleLines = document.querySelectorAll('.contact-title .line-inner')
  const body       = document.querySelector('.contact-body')
  const details    = document.querySelector('.contact-details')

  if (!section) return

  // Set initial states BEFORE ScrollTrigger
  gsap.set(titleLines, { yPercent: 110, opacity: 0 })
  gsap.set([body, details], { y: 20, opacity: 0 })

  ScrollTrigger.create({
    trigger: section,
    start: 'top 72%',
    toggleActions: 'play none none reverse',
    onEnter: () => {
      gsap.to(titleLines, {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      })

      gsap.to([body, details], {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.15,
        ease: 'power3.out',
        delay: 0.25,
      })
    },
    onLeaveBack: () => {
      gsap.to(titleLines, { yPercent: 110, opacity: 0, duration: 0.4 })
      gsap.to([body, details], { y: 20, opacity: 0, duration: 0.4 })
    },
  })
}
