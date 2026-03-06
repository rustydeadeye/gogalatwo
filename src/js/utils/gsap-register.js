import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { SplitText } from 'gsap/SplitText'

// Register ALL plugins here — never in individual modules
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText)

// ScrollTrigger defaults
ScrollTrigger.defaults({
  markers: false,
})

export { gsap, ScrollTrigger, DrawSVGPlugin, SplitText }
