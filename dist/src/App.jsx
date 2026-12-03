import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Experience } from './scene/Experience'
import { Overlay } from './components/Overlay'
import { BRAND, CHAPTERS, STORY_LENGTH } from './config'
import { scroll, pointer, dom, dock, render } from './store'
import { loadRealLogo } from './lib/textures'

gsap.registerPlugin(ScrollTrigger)

if (import.meta.env.DEV) window.__scroll = scroll

// Embedded: tell the host page how far loading has got (drives its ink-fill loader)
const embedded = typeof window !== 'undefined' && window.self !== window.top
const report = (progress) => embedded && window.parent.postMessage({ type: 'LOAD_PROGRESS', progress }, '*')
report(0.3) // bundle parsed and running

function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load('500 116px "Cormorant Garamond"'),
          document.fonts.load('600 70px "Cormorant Garamond"'),
          document.fonts.load('500 17px "Inter"'),
          document.fonts.load('600 18px "Inter"'),
        ]).then(() => document.fonts.ready)
      : Promise.resolve()
    const timeout = new Promise((r) => setTimeout(r, 3500))
    // the particle logo samples the real PNG, so it must be decoded first
    Promise.all([Promise.race([fonts, timeout]), loadRealLogo()]).then(() => {
      report(0.65) // fonts + logo decoded, building the scene
      setReady(true)
    })
  }, [])
  return ready
}

export default function App() {
  const stage = useRef()
  const overlay = useRef()
  const lenisRef = useRef()
  const trigger = useRef()
  const tlRef = useRef()
  const fontsReady = useFontsReady()
  const [sceneReady, setSceneReady] = useState(false)
  const [active, setActive] = useState(true) // host pauses rendering while the hero is off screen
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top

  // Standalone only: Lenis smooth scroll driving GSAP ScrollTrigger
  useLayoutEffect(() => {
    if (isEmbedded) return
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis.stop()
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [isEmbedded])

  // Story timeline and pinning
  useLayoutEffect(() => {
    const root = overlay.current
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: isEmbedded })
      tlRef.current = tl
      // embedded: the scene drives this from its damped progress each frame
      if (isEmbedded) dom.tl = tl
      tl.to({}, { duration: 1 }, 0)

      const els = gsap.utils.toArray('.chapter', root)
      const last = els.length - 1
      els.forEach((el, i) => {
        const c = CHAPTERS[i]
        if (c.hideText) return
        const words = el.querySelectorAll('.w > span')
        const meta = el.querySelectorAll('.reveal')
        if (i > 0) {
          tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, c.in)
          tl.fromTo(words, { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 0.035, stagger: 0.004, ease: 'power3.out' }, c.in + 0.002)
          tl.fromTo(meta, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.025, stagger: 0.006, ease: 'power2.out' }, c.in + 0.014)
        }
        if (i < last) {
          tl.to(words, { yPercent: -115, duration: 0.025, stagger: 0.002, ease: 'power2.in' }, c.out)
          tl.to(meta, { autoAlpha: 0, y: -18, duration: 0.02, ease: 'power2.in' }, c.out)
          tl.to(el, { autoAlpha: 0, duration: 0.001 }, c.out + 0.03)
        }
      })
      tl.to('.scroll-hint', { autoAlpha: 0, y: 10, duration: 0.02 }, 0.01)

      const railItems = gsap.utils.toArray('[data-rail]', root)
      let active = -1

      if (!isEmbedded) {
        trigger.current = ScrollTrigger.create({
          trigger: stage.current,
          start: 'top top',
          end: () => '+=' + window.innerHeight * STORY_LENGTH,
          pin: true,
          scrub: true,
          animation: tl,
          invalidateOnRefresh: true,
          onUpdate(self) {
            scroll.target = self.progress
            root.style.setProperty('--progress', self.progress.toFixed(4))
            const idx = CHAPTERS.findIndex((c) => self.progress < c.end || c.end === 1)
            if (idx !== active) {
              railItems.forEach((r, i) => r.classList.toggle('is-active', i === idx))
              active = idx
            }
          },
        })
      }
    }, root)
    return () => ctx.revert()
  }, [isEmbedded])

  // Intro once the scene has rendered its first frame
  useEffect(() => {
    if (!sceneReady) return
    const tl = gsap.timeline({ paused: true })
    if (!isEmbedded) {
      tl.to('.loader__bar span', { scaleX: 1, duration: 0.6, ease: 'power2.inOut' })
        .to('.loader', { autoAlpha: 0, duration: 1.0, ease: 'power2.inOut' }, '+=0.15')
    }
    tl.from('.chapter--1 .w > span', { yPercent: 115, rotate: 3, duration: 1.1, stagger: 0.05, ease: 'power3.out' }, isEmbedded ? 0 : '-=0.6')
      .from('.chapter--1 .reveal, .scroll-hint', { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08, ease: 'power2.out' }, '-=0.8')
      .add(() => {
        if (!isEmbedded) {
          lenisRef.current?.start()
          ScrollTrigger.refresh()
        } else {
          window.parent.postMessage({ type: 'HERO_READY' }, '*')
        }
      })

    if (!isEmbedded) {
      tl.delay(0.2).play()
      return () => tl.kill()
    }
    // Embedded: the host shows the loader; start once it says so (fallback 4s)
    report(1)
    window.parent.postMessage({ type: 'SCENE_READY' }, '*')
    let started = false
    const start = () => { if (!started) { started = true; render.started = true; tl.play() } }
    const onMsg = (e) => e.data?.type === 'START_INTRO' && start()
    window.addEventListener('message', onMsg)
    const fallback = setTimeout(start, 4000)
    return () => {
      window.removeEventListener('message', onMsg)
      clearTimeout(fallback)
      tl.kill()
    }
  }, [sceneReady, isEmbedded])

  // Mouse parallax input (normalised -1..1)
  useEffect(() => {
    const move = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const orient = (e) => {
      if (e.gamma == null) return
      pointer.x = Math.max(-1, Math.min(1, e.gamma / 30))
      pointer.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30))
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('deviceorientation', orient, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('deviceorientation', orient)
    }
  }, [])

  // Embedded: the host page owns scrolling and pointer input (the iframe has
  // pointer-events: none so native, smoothed scrolling is never interrupted).
  useEffect(() => {
    if (!isEmbedded) return
    const onMsg = (e) => {
      const d = e.data
      if (!d || typeof d !== 'object') return
      if (d.type === 'SCROLL_PROGRESS' && typeof d.progress === 'number') {
        scroll.target = Math.max(0, Math.min(1, d.progress))
        render.busyUntil = performance.now() + 150
      } else if (d.type === 'POINTER' && typeof d.x === 'number') {
        pointer.x = d.x
        pointer.y = d.y
        render.busyUntil = performance.now() + 150
      } else if (d.type === 'LOGO_DOCK') {
        dock.target = d.docked ? 1 : 0
      } else if (d.type === 'HERO_VISIBLE') {
        setActive(!!d.visible)
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [isEmbedded])

  const jumpTo = useCallback((c) => {
    const p = c.in === 0 ? 0 : Math.min(c.in + 0.03, 0.999)
    if (isEmbedded) {
      window.parent.postMessage({ type: 'JUMP_TO_PROGRESS', progress: p }, '*')
    } else {
      const st = trigger.current
      if (st) {
        lenisRef.current?.scrollTo(st.start + (st.end - st.start) * p, { duration: 2.4 })
      }
    }
  }, [isEmbedded])

  const replay = useCallback(() => {
    if (isEmbedded) {
      window.parent.postMessage({ type: 'JUMP_TO_PROGRESS', progress: 0 }, '*')
    } else {
      lenisRef.current?.scrollTo(0, { duration: 4.5 })
    }
  }, [isEmbedded])

  return (
    <>
      {!isEmbedded && (
        <div className="loader">
          <div className="loader__brand">{BRAND.name}</div>
          <div className="loader__bar">
            <span />
          </div>
          <div className="loader__note">Setting up the studio</div>
        </div>
      )}

      <header className="topbar">
        <a className="topbar__brand" href="#" onClick={(e) => (e.preventDefault(), replay())}>
          {BRAND.name}
        </a>
        <nav className="topbar__nav">
          <a href="#">Work</a>
          <a href="#">Studio</a>
          <a href="#">Journal</a>
          <a className="topbar__pill" href={BRAND.ctaHref}>
            Book a shoot
          </a>
        </nav>
      </header>

      <main>
        <div className="stage" ref={stage}>
          <div className="canvas-wrap">{fontsReady && <Experience active={active} onReady={() => setSceneReady(true)} />}</div>
          <Overlay ref={overlay} onReplay={replay} onJump={jumpTo} />
        </div>
      </main>
    </>
  )
}
