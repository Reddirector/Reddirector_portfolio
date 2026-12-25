import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { content } from './content'
import About from './components/About/About'
import Intro from './components/Intro/Intro'
import { useIntro } from './components/Intro/useIntro'
import OrchestrationVisual from './components/OrchestrationEngine/OrchestrationVisual'
const OrchestrationEngineReport = lazy(() => import('./components/OrchestrationEngine/OrchestrationReport'))
const SAEResearchReport = lazy(() => import('./components/SAEResearch/SAEReport'))
const ValtSkyReport = lazy(() => import('./components/ValtSky/ValtSkyReport'))
const AboutDossierPage = lazy(() => import('./components/About/AboutDossierPage'))
import SaeVisual from './components/SAEResearch/SaeVisual'
import ValtSkyVisual from './components/ValtSky/ValtSkyVisual'
import VerifiedProductFinderVisual from './components/Skills/VerifiedProductFinderVisual'
import './styles/sumie-archive.css'
import HoldButton from './HoldButton'
import DraftingCursor from './components/Cursor/DraftingCursor'
import PortfolioGame from './components/Game/PortfolioGame'
import { FreeBufGravityGem, HangingTelegramGem, HiddenGemButton } from './components/Game/HiddenGem'
import InkReveal from './components/Motion/InkReveal'
import ModernCommandPalette from './components/CommandPalette/ModernCommandPalette'
import CipherReveal from './CipherReveal'
import GlyphLottery from './GlyphLottery'

gsap.registerPlugin(ScrollTrigger)
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const touchDevice = () => window.matchMedia('(pointer: coarse)').matches
const logoLetters = [
  ['R', 30, 24], ['E', 27, 22], ['D', 24, 20], ['I', 21, 18], ['R', 18, 16],
  ['E', 18, 16], ['C', 21, 18], ['T', 24, 20], ['O', 27, 22], ['R', 30, 24],
]
const featuredProjects = content.projects
  .filter((project) => ['Orchestration Engine', 'SAE Reproduction', 'ValtSky'].includes(project.name))
  .map((project, index) => ({ ...project, id: String(index + 1).padStart(2, '0') }))

const SLUG_TO_PROJECT_NAME = {
  'orchestration-engine': 'Orchestration Engine',
  'sae-reproduction': 'SAE Reproduction',
  'valtsky-lossless-cloud-vault': 'ValtSky',
  'valtsky': 'ValtSky',
  '01': 'Orchestration Engine',
  '02': 'SAE Reproduction',
  '03': 'ValtSky',
}

const PROJECT_NAME_TO_SLUG = {
  'Orchestration Engine': 'orchestration-engine',
  'SAE Reproduction': 'sae-reproduction',
  'ValtSky': 'valtsky-lossless-cloud-vault',
}

export function getAppBasePath() {
  if (typeof window === 'undefined') return '/'
  const envBase = import.meta.env.BASE_URL || '/'
  const cleanEnvBase = envBase.endsWith('/') ? envBase : `${envBase}/`

  // If running under GitHub Pages or a subdirectory that matches envBase
  if (cleanEnvBase !== '/' && window.location.pathname.startsWith(cleanEnvBase.replace(/\/$/, ''))) {
    return cleanEnvBase
  }

  // Dynamically detect base if inside /projects/
  const match = window.location.pathname.match(/^(.*\/)projects\//)
  if (match) {
    return match[1] || '/'
  }

  if (cleanEnvBase !== '/') {
    return cleanEnvBase
  }
  return '/'
}

function parseCurrentRoute() {
  if (typeof window === 'undefined') return { page: 'home', project: null }
  const path = window.location.pathname.toLowerCase()
  const hash = window.location.hash.toLowerCase()

  if (/(?:^|\/)about\/?$/.test(path) || hash === '#/about') {
    return { page: 'about', project: null }
  }

  // 1. Check pathname: /projects/<slug> or /<slug>
  const pathMatch = path.match(/(?:^|\/)(?:projects\/)?(orchestration-engine|sae-reproduction|valtsky-lossless-cloud-vault|valtsky|01|02|03)(?:\/|$)/)
  if (pathMatch) {
    const slug = pathMatch[1]
    const projName = SLUG_TO_PROJECT_NAME[slug]
    const proj = featuredProjects.find((p) => p.name === projName)
    if (proj) return { page: 'project', slug, project: proj }
  }

  // 2. Check hash: #/projects/<slug> or #<slug>
  const hashMatch = hash.match(/#(?:(?:\/projects\/)?|\/)?(orchestration-engine|sae-reproduction|valtsky-lossless-cloud-vault|valtsky|01|02|03)(?:\/|$)/)
  if (hashMatch) {
    const slug = hashMatch[1]
    const projName = SLUG_TO_PROJECT_NAME[slug]
    const proj = featuredProjects.find((p) => p.name === projName)
    if (proj) return { page: 'project', slug, project: proj }
  }

  // 3. Check search query: ?project=<slug>
  const params = new URLSearchParams(window.location.search)
  const qProj = params.get('project')?.toLowerCase()
  if (qProj && SLUG_TO_PROJECT_NAME[qProj]) {
    const projName = SLUG_TO_PROJECT_NAME[qProj]
    const proj = featuredProjects.find((p) => p.name === projName)
    if (proj) return { page: 'project', slug: qProj, project: proj }
  }

  return { page: 'home', project: null }
}
const createOeWaypoints = () => {
  const stars = []
  let attempts = 0
  while (stars.length < 34 && attempts < 1800) {
    attempts += 1
    const candidate = {
      x: 20 + Math.random() * 960,
      y: 18 + Math.random() * 524,
      radius: Math.random() < .16 ? 2.15 : 1.45,
      opacity: .42 + Math.random() * .34,
    }
    if (stars.every((star) => Math.hypot(star.x - candidate.x, star.y - candidate.y) > 46)) stars.push(candidate)
  }
  return stars
}
const createOeConstellation = () => Array.from({ length: 88 }, () => ({
  x: 8 + Math.random() * 984,
  y: 8 + Math.random() * 544,
  radius: Math.random() > .94 ? 1.8 : Math.random() > .65 ? 1.15 : .72,
  opacity: .16 + Math.random() * .34,
}))
const oeWaypoints = createOeWaypoints()
const oeConstellationStars = createOeConstellation()

function useSmoothScroll() {
  useEffect(() => {
    if (reduceMotion() || touchDevice()) return undefined
    // The project case-file overlay runs its own scoped Lenis (same settings),
    // so the main page must not react to wheel events over it.
    const lenis = new Lenis({ lerp: .08, smoothWheel: true, wheelMultiplier: .86, prevent: (node) => !!node.closest?.('.project-overlay') })
    let frame
    const animate = (time) => { lenis.raf(time); frame = requestAnimationFrame(animate) }
    frame = requestAnimationFrame(animate)
    const onAnchorClick = (event) => {
      const anchor = event.target.closest?.('a[href^="#"]')
      const hash = anchor?.getAttribute('href')
      if (!hash || hash.length < 2) return
      const target = document.querySelector(hash)
      if (!target) return
      event.preventDefault()
      target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })
    }
    document.addEventListener('click', onAnchorClick)
    return () => {
      document.removeEventListener('click', onAnchorClick)
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [])
}

function SectionGeometry({ tone = 'dark', variant = 'work' }) {
  const field = useRef(null)
  useLayoutEffect(() => {
    if (reduceMotion()) return undefined
    const section = field.current?.parentElement
    const context = gsap.context(() => {
      const scrollRange = { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 }
      const orbits = field.current?.querySelectorAll('.geometry-orbit:not(.geometry-orbit--left)')
      const leftOrbits = field.current?.querySelectorAll('.geometry-orbit--left')
      const diamonds = field.current?.querySelectorAll('.geometry-diamond:not(.geometry-diamond--left)')
      const leftDiamonds = field.current?.querySelectorAll('.geometry-diamond--left')
      if (orbits?.length) gsap.fromTo(orbits, { yPercent: -14, rotate: -12 }, { yPercent: 14, rotate: 12, ease: 'none', scrollTrigger: scrollRange })
      if (leftOrbits?.length) gsap.fromTo(leftOrbits, { yPercent: -14, rotate: 12 }, { yPercent: 14, rotate: -12, ease: 'none', scrollTrigger: scrollRange })
      if (diamonds?.length) gsap.fromTo(diamonds, { y: 24, rotate: -18 }, { y: -24, rotate: 54, ease: 'none', scrollTrigger: scrollRange })
      if (leftDiamonds?.length) gsap.fromTo(leftDiamonds, { y: 24, rotate: 18 }, { y: -24, rotate: -54, ease: 'none', scrollTrigger: scrollRange })
    }, field)
    return () => context.revert()
  }, [])
  return <div ref={field} className={`section-geometry section-geometry--${variant}`} data-tone={tone} aria-hidden="true">
    <div className="geometry-plane">
      <span className="geometry-corner geometry-corner--tl" />
      <span className="geometry-corner geometry-corner--tr" />
      <span className="geometry-corner geometry-corner--bl" />
      <span className="geometry-corner geometry-corner--br" />
      <i className="geometry-axis-mark geometry-axis-mark--left" />
      <i className="geometry-axis-mark geometry-axis-mark--right" />
      <i className="geometry-ring geometry-orbit" />
      <i className="geometry-ring geometry-orbit geometry-orbit--left" />
      <i className="geometry-ring geometry-orbit geometry-orbit--secondary" />
      <i className="geometry-ring geometry-loop" />
      <i className="geometry-diamond" />
      <i className="geometry-diamond geometry-diamond--left" />
      <i className="geometry-diamond geometry-diamond--secondary" />
      <i className="geometry-cross"><b /><b /></i>
      <i className="geometry-cross geometry-cross--secondary"><b /><b /></i>
      <i className="geometry-rule" />
    </div>
  </div>
}

function Reveal({ children, className = '', id }) {
  const element = useRef(null)
  usePageReveals(element)
  useLayoutEffect(() => {
    if (reduceMotion()) return undefined
    const tween = gsap.fromTo(element.current, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .78, ease: 'power3.out', scrollTrigger: { trigger: element.current, start: 'top 82%', once: true }, onComplete: () => gsap.set(element.current, { clearProps: 'transform,opacity' }) })
    return () => tween.kill()
  }, [])
  return <section ref={element} id={id} className={`relative isolate overflow-hidden ${className}`}>
    <SectionGeometry variant={id === 'now' ? 'now' : 'work'} />
    <div className="relative z-10">{children}</div>
  </section>
}

function caseFileGroupReveal(root, scroller, groupSelector, childSelector, { start = 'top 85%', stagger = .09 } = {}) {
  gsap.utils.toArray(groupSelector, root).forEach((group) => {
    const children = [...group.querySelectorAll(childSelector)]
    if (!children.length) return
    gsap.fromTo(children, { autoAlpha: 0, y: 18 }, {
      autoAlpha: 1, y: 0, duration: .5, stagger, ease: 'power2.out',
      scrollTrigger: { trigger: group, scroller, start, once: true },
    })
  })
}

function caseFileFlowReveal(root, scroller, selector) {
  gsap.utils.toArray(selector, root).forEach((flow) => {
    const steps = [...flow.querySelectorAll('span')]
    const arrows = [...flow.querySelectorAll('i')]
    if (!steps.length) return
    gsap.set([...steps, ...arrows], { autoAlpha: 0, y: 6 })
    gsap.timeline({ scrollTrigger: { trigger: flow, scroller, start: 'top 84%', once: true } })
      .to(steps, { autoAlpha: 1, y: 0, duration: .34, stagger: .2, ease: 'power2.out' })
      .to(arrows, { autoAlpha: 1, y: 0, duration: .22, stagger: .2, ease: 'power2.out' }, '-=.52')
  })
}

// Shared page-level reveals: display headings wipe in, [data-reveal-group] children stagger.
function usePageReveals(sectionRef) {
  useLayoutEffect(() => {
    if (reduceMotion()) return undefined
    const root = sectionRef.current
    if (!root) return undefined
    const context = gsap.context(() => {
      root.querySelectorAll('h2').forEach((heading) => {
        gsap.fromTo(heading, { autoAlpha: 0, y: 34, clipPath: 'inset(0 0 22% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: .85, ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 82%', once: true }, onComplete: () => gsap.set(heading, { clearProps: 'all' }) })
      })
      gsap.utils.toArray('[data-reveal-group]', root).forEach((group) => {
        const children = [...group.children]
        if (!children.length) return
        gsap.fromTo(children, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .1, ease: 'power2.out', scrollTrigger: { trigger: group, start: 'top 86%', once: true }, onComplete: () => gsap.set(children, { clearProps: 'all' }) })
      })
    }, root)
    return () => context.revert()
  }, [])
}

// Shared scroll choreography for the long-form case files. `scope` is the report panel;
// `prefix` is 'oe' or 'sae' so the same timeline drives both reports.
function setupCaseFileScrollFx(scope, prefix, entranceDelay = 0) {
  if (reduceMotion()) return undefined
  const scroller = scope.closest('.project-overlay')
  const q = gsap.utils.selector(scope)
  const context = gsap.context(() => {
    gsap.timeline({ defaults: { ease: 'power2.out' }, delay: entranceDelay })
      .fromTo(q(`.${prefix}-report-topbar p`), { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: .35 })
      .fromTo(q(`.${prefix}-report-topbar .icon-button`), { scale: .9 }, { scale: 1, duration: .32 }, '<')
      .fromTo(q(`.${prefix}-report-kicker`), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: .38 }, '-=.12')
      .fromTo(q(`.${prefix}-report-hero h2`), { autoAlpha: 0, y: 20, clipPath: 'inset(0 0 18% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: .68, ease: 'power3.out' }, '-=.08')
      .fromTo(q(`.${prefix}-report-intro`), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .46 }, '-=.28')
      .fromTo(q(`.${prefix}-report-links a, .${prefix}-report-links .hold-button`), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .3, stagger: .07 }, '-=.18')
      .fromTo(q(`.${prefix}-hero-chips span`), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .34, stagger: .06 }, '-=.2')
      .fromTo(q(`.${prefix}-report-metrics article`), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .4, stagger: .075 }, '-=.08')
      .fromTo(q(`.${prefix}-report-metrics ~ .${prefix}-report-note`), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: .32 }, '-=.1')

    const ticker = scope.querySelector('.oe-event-ticker')
    if (ticker) gsap.fromTo(ticker, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, delay: entranceDelay + .9, ease: 'power2.out', scrollTrigger: { trigger: ticker, scroller, start: 'top 96%', once: true } })

    gsap.utils.toArray(`.${prefix}-report-section`, scope).forEach((section) => {
      const parts = [section.querySelector(`.${prefix}-report-section-label`), section.querySelector(`.${prefix}-report-section-body`)].filter(Boolean)
      if (!parts.length) return
      gsap.fromTo(parts, { autoAlpha: 0, y: 18 }, {
        autoAlpha: 1, y: 0, duration: .52, stagger: .11, ease: 'power2.out',
        scrollTrigger: { trigger: section, scroller, start: 'top 82%', once: true },
      })
    })

    caseFileGroupReveal(scope, scroller, `.${prefix}-report-steps`, ':scope > li', { start: 'top 80%', stagger: .08 })
    caseFileGroupReveal(scope, scroller, `.${prefix}-report-compare`, ':scope > article', { start: 'top 80%' })
    caseFileGroupReveal(scope, scroller, `.${prefix}-report-fields`, ':scope > div', { start: 'top 82%', stagger: .07 })
    caseFileGroupReveal(scope, scroller, `.${prefix}-report-checks`, ':scope > article, :scope > p', { start: 'top 82%' })
    caseFileGroupReveal(scope, scroller, '.oe-report-facts', ':scope > p', { start: 'top 82%' })
    caseFileGroupReveal(scope, scroller, '.oe-verification-strip', ':scope > p', { start: 'top 82%' })
    caseFileGroupReveal(scope, scroller, '.oe-limit-list', ':scope > p', { start: 'top 84%', stagger: .07 })
    caseFileGroupReveal(scope, scroller, '.oe-api-list', ':scope > code', { start: 'top 86%', stagger: .05 })
    caseFileGroupReveal(scope, scroller, '.oe-test-table', ':scope > .oe-test-row', { start: 'top 80%', stagger: .055 })

    caseFileFlowReveal(scope, scroller, '.sae-report-flow')
    caseFileFlowReveal(scope, scroller, '.oe-durability-flow')

    gsap.utils.toArray(`.${prefix}-report-section-body .${prefix}-report-note, .${prefix}-report-section-body .${prefix}-report-callout, .${prefix}-report-section-body .${prefix}-report-caution`, scope).forEach((node) => {
      gsap.fromTo(node, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: .45, ease: 'power2.out', scrollTrigger: { trigger: node, scroller, start: 'top 85%', once: true } })
    })

    const graph = scope.querySelector('.oe-dependency-graph')
    if (graph) {
      const edges = [...graph.querySelectorAll('.oe-graph-edge')]
      const nodes = [...graph.querySelectorAll('.oe-graph-node')]
      edges.forEach((edge) => {
        const length = edge.getTotalLength()
        gsap.set(edge, { strokeDasharray: length, strokeDashoffset: length })
      })
      gsap.set(nodes, { scale: 0, transformOrigin: 'center center' })
      const graphTimeline = gsap.timeline({ scrollTrigger: { trigger: graph, scroller, start: 'top 78%', once: true } })
      edges.forEach((edge, index) => graphTimeline.to(edge, { strokeDashoffset: 0, duration: .72, ease: 'power1.inOut' }, index * .12))
      graphTimeline.to(nodes, { scale: 1, duration: .3, stagger: .12, ease: 'power2.out' }, '-=.12')
    }

    const stateMachine = scope.querySelector('.oe-state-machine')
    if (stateMachine) {
      const states = [...stateMachine.querySelectorAll('.oe-state-path .oe-state-chip')]
      const stateTimeline = gsap.timeline({ scrollTrigger: { trigger: stateMachine, scroller, start: 'top 82%', once: true } })
      states.forEach((state, index) => {
        stateTimeline
          .to(state, { color: '#E5484D', borderColor: '#E5484D', backgroundColor: 'rgba(229,72,77,.16)', duration: .2 }, index * .34)
          .to(state, { color: 'rgba(255,255,255,.82)', borderColor: 'rgba(229,72,77,.4)', backgroundColor: 'rgba(229,72,77,.06)', duration: .3 }, index * .34 + .2)
      })
    }

    const footer = scope.querySelector(`.${prefix}-report-footer`)
    if (footer) gsap.fromTo(footer, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, scrollTrigger: { trigger: footer, scroller, start: 'top 90%', once: true } })
  }, scope)
  ScrollTrigger.refresh()
  let driftFrame = 0
  const hero = scope.querySelector(`.${prefix}-report-hero`)
  const onScroll = () => {
    if (driftFrame || !scroller || !hero) return
    driftFrame = requestAnimationFrame(() => {
      driftFrame = 0
      if (!hero || !hero.isConnected) return
      const drift = Math.min(scroller.scrollTop * .06, 30)
      hero.style.transform = `translateY(${(-drift).toFixed(2)}px)`
      hero.style.opacity = String(Math.max(.82, 1 - drift / 160))
    })
  }
  scroller?.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    scroller?.removeEventListener('scroll', onScroll)
    if (driftFrame) cancelAnimationFrame(driftFrame)
    context.revert()
  }
}

function CaseFileProgress({ tone = 'lime' }) {
  const bar = useRef(null), fill = useRef(null)
  useEffect(() => {
    const scroller = bar.current?.closest('.project-overlay')
    if (!scroller || !fill.current || reduceMotion()) return undefined
    const update = () => {
      if (!fill.current) return
      const max = scroller.scrollHeight - scroller.clientHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0
      fill.current.style.transform = `scaleX(${progress})`
    }
    update()
    scroller.addEventListener('scroll', update, { passive: true })
    return () => scroller.removeEventListener('scroll', update)
  }, [])
  return <div ref={bar} className={`case-progress ${tone === 'ink' ? 'case-progress--ink' : ''}`} aria-hidden="true"><span ref={fill} /></div>
}

function Header({ shown, onOpenPalette }) {
  const [scrollPct, setScrollPct] = useState(0)
  const [activeSection, setActiveSection] = useState('top')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      setScrollPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids = ['top', 'work', 'method', 'about', 'now', 'contact']
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const navItems = [
    { id: 'work', label: 'Archive' },
    { id: 'method', label: 'Journey' },
    { id: 'about', label: 'Origin' },
    { id: 'now', label: 'Workbench' },
    { id: 'contact', label: 'Contact' },
  ]

  const handleNav = (target, e) => {
    e.preventDefault()
    setMobileOpen(false)
    document.querySelector(target)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })
  }

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-30 border-b border-black/10 bg-white/92 text-[#0A0A0A] backdrop-blur-md transition-all duration-300 ${shown ? 'translate-y-0 opacity-100' : '-translate-y-5 opacity-0'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 sm:px-10 lg:px-16">
        {/* Left: Crisp Architectural Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNav('#top', e)}
          aria-label="Reddirector Home"
          className="group flex items-center gap-3 shrink-0"
        >
          <span className="h-2.5 w-2.5 bg-[#C8102E] transition-transform duration-200 group-hover:rotate-45" aria-hidden="true" />
          <span className="font-display text-base sm:text-lg font-black uppercase tracking-[0.18em] text-[#0A0A0A]">
            Reddirector
          </span>
          <span className="hidden lg:inline border-l border-black/20 pl-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-black/55">
            AI and ML Engineer
          </span>
        </a>

        {/* Center: Clean Editorial Navigation */}
        <nav className="hidden md:flex items-center gap-7 font-mono text-[0.7rem] uppercase tracking-[0.16em] shrink-0" aria-label="Portfolio navigation">
          {navItems.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNav(`#${item.id}`, e)}
                className={`group relative py-1 whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#0A0A0A] font-bold' : 'text-black/60 hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#C8102E] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                  }`}
                  aria-hidden="true"
                />
              </a>
            )
          })}
        </nav>

        {/* Right: Search Trigger & Mobile Menu Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex items-center gap-2 whitespace-nowrap border border-black/20 bg-white px-3.5 py-1.5 font-mono text-[0.64rem] uppercase tracking-wider text-black/85 transition-all duration-150 active:scale-[0.96] hover:border-[#C8102E] hover:text-[#C8102E]"
            aria-label="Open command search (Ctrl+K or /)"
          >
            <span>Search</span>
            <kbd className="hidden sm:inline whitespace-nowrap border border-black/15 px-1.5 py-0.5 text-[0.58rem] text-black/55">Ctrl K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden border border-black/20 bg-white px-2.5 py-1.5 font-mono text-[0.65rem] font-bold uppercase text-black"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-black/10 bg-white px-5 py-3 flex flex-col gap-2 font-mono text-xs uppercase tracking-[0.14em]" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleNav(`#${item.id}`, e)}
              className={`py-1.5 flex items-center justify-between ${activeSection === item.id ? 'text-[#C8102E] font-bold' : 'text-black/75'}`}
            >
              <span>{item.label}</span>
              <span aria-hidden="true">→</span>
            </a>
          ))}
        </nav>
      )}

      {/* Subtle Crimson Reading Line */}
      <div className="h-[2px] w-full bg-black/5" aria-hidden="true">
        <div className="h-full bg-[#C8102E] transition-[width] duration-75" style={{ width: `${scrollPct}%` }} />
      </div>
    </header>
  )
}

function Hero({ shown }) {
  const hero = useRef(null)
  const heroBase = getAppBasePath()
  const zenHeroSrc = `${heroBase}hero-zen-sanctuary.jpg`
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useLayoutEffect(() => {
    if (!shown || reduceMotion()) return undefined
    const context = gsap.context(() => {
      gsap.from('.hero-stagger', { opacity: 0, y: 22, stagger: 0.08, duration: 0.7, ease: 'power3.out', delay: 0.2 })
      gsap.from('.hero-samurai-img', { opacity: 0, scale: 0.97, duration: 0.9, ease: 'power3.out', delay: 0.25 })
    }, hero)
    return () => context.revert()
  }, [shown])

  const handleHeroMove = (e) => {
    if (reduceMotion() || !hero.current) return
    const rect = hero.current.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 14
    setTilt({ x: nx, y: ny })
  }

  return (
    <section
      ref={hero}
      id="top"
      onMouseMove={handleHeroMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="sumie-washi-bg relative isolate flex min-h-[min(100svh,880px)] flex-col justify-between overflow-x-clip text-[#0A0A0A] pt-16 sm:pt-20"
    >
      <div className="mx-auto my-auto grid w-full max-w-7xl items-center gap-6 sm:gap-8 px-4 py-6 sm:py-8 md:grid-cols-12 sm:px-10 lg:px-16">
        {/* Left Column: Editorial Typography + Vertical Sanskrit Shlok Spine (cols 1-6) */}
        <div className="relative z-10 min-w-0 max-w-full md:col-span-6 flex gap-3 sm:gap-7">
          {/* Vertical Sanskrit Shlok Spine (visible on all screen sizes) */}
          <div className="flex flex-col items-center gap-2 sm:gap-3 pt-1 sm:pt-2 shrink-0" aria-hidden="true">
            <span className="sumie-hanko h-6 w-6 sm:h-7 sm:w-7 text-[0.65rem] sm:text-[0.75rem]">ॐ</span>
            <span className="h-5 sm:h-8 w-[1px] bg-black/25" />
            <span className="sumie-vertical font-sans text-[0.62rem] sm:text-[0.72rem] tracking-[0.08em] sm:tracking-[0.12em] text-black/70">
              कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="hero-stagger inline-flex items-center gap-2 border border-black/15 bg-white/85 px-2.5 sm:px-3 py-1 font-mono text-[0.6rem] sm:text-[0.65rem] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#0A0A0A] max-w-full">
              <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E] shrink-0" aria-hidden="true" />
              <span className="leading-snug">Aditya Kumar Singh · AI and ML Engineer</span>
            </div>

            <h1 className="hero-name hero-stagger mt-4 sm:mt-5 font-display text-[clamp(2.25rem,9vw,7.2rem)] font-black uppercase leading-[0.94] tracking-[-0.03em] text-[#0A0A0A] break-words">
              <span className="block">Red</span>
              <span className="block text-[#C8102E]">Director.</span>
            </h1>

            <p className="hero-intro hero-stagger font-serif mt-5 sm:mt-6 w-full max-w-[54ch] text-base sm:text-[1.1rem] leading-[1.65] text-black/75 break-words">
              {content.intro}
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
              <div className="relative inline-flex">
                <HiddenGemButton
                  gemId="linux"
                  imgClassName="h-6 w-6"
                  className="absolute -top-5 right-3 z-20"
                />
                <a
                  href="#work"
                  className="group inline-flex items-center gap-3 bg-[#0A0A0A] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white transition-all duration-150 ease-out active:scale-[0.96] hover:bg-[#C8102E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]"
                >
                  <span>Unroll the Archive</span>
                  <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-y-0.5">↓</span>
                </a>
              </div>
              <a
                href="#method"
                className="group inline-flex items-center gap-2 border border-black/25 bg-white/85 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-black transition-all duration-150 ease-out active:scale-[0.96] hover:border-[#C8102E] hover:text-[#C8102E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
              >
                <span>The Journey</span>
                <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Calm Zen Sanctuary Sumi-e Artwork with gentle pointer parallax (cols 7-12) */}
        <div className="relative flex items-center justify-center md:col-span-6 min-w-0">
          <img
            src={zenHeroSrc}
            alt="Minimalist Japanese sumi-e Zen pavilion, river stones, and crimson sun"
            style={{
              transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
              transition: 'transform 250ms cubic-bezier(0.2, 0, 0, 1)',
            }}
            className="hero-samurai-img w-full max-w-[280px] sm:max-w-[540px] aspect-square object-contain mix-blend-multiply select-none"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      {/* Bottom 3-System Ink Index Strip */}
      <div className="w-full border-t border-black/15 bg-white/85 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-black/10 px-4 sm:px-10 lg:px-16">
          {[
            ['01', 'Orchestration Engine', '0 / 5,400 G8 Dups', '#system-01'],
            ['02', 'SAE Reproduction', '0.897562 Cosine', '#system-02'],
            ['03', 'ValtSky Vault', '< 32 MB RAM', '#system-03'],
          ].map(([num, title, stat, target]) => (
            <a
              key={num}
              href={target}
              className="group relative flex items-center justify-between gap-2 px-3 py-3.5 transition-colors hover:bg-black hover:text-white"
            >
              <span className="absolute inset-x-0 top-0 h-[2px] bg-[#C8102E] scale-x-0 transition-transform duration-200 origin-left group-hover:scale-x-100" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block font-mono text-[0.6rem] font-bold text-[#C8102E] tabular-nums">{num}</span>
                <span className="block font-serif text-xs sm:text-sm font-bold tracking-normal">{title}</span>
              </div>
              <span className="hidden lg:inline font-mono text-[0.6rem] opacity-55 shrink-0 tabular-nums">
                {stat} <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5">→</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

// Passive: mirror the report section currently in view into the case-file topbar readout.
function useCaseFileReadout(reportRef, anchors) {
  useEffect(() => {
    const scroller = reportRef.current?.closest('.project-overlay')
    if (!scroller || reduceMotion() || typeof IntersectionObserver !== 'function') return undefined
    // Scope to this report's own overlay so the two case files never fight over the readout.
    const readout = scroller.querySelector('.oe-readout-value')
    if (!readout) return undefined
    let activeSection = null
    let frame = 0
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) activeSection = entry.target })
    }, { root: scroller, threshold: .18 })
    anchors.forEach(({ id }) => { const node = document.getElementById(id); if (node) observer.observe(node) })
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const match = anchors.find(({ id }) => id === activeSection?.id)
        if (match && readout.textContent !== match.label) readout.textContent = match.label
      })
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => { observer.disconnect(); scroller.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame) }
  }, [])
}

function useOverlaySmoothScroll(wrapperRef, contentRef, active) {
  useEffect(() => {
    if (!active || reduceMotion() || touchDevice()) return undefined
    const wrapper = wrapperRef.current
    const content = contentRef.current
    if (!wrapper || !content) return undefined
    const lenis = new Lenis({
      wrapper,
      content,
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.86,
    })
    let frame = 0
    const animate = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [active, wrapperRef, contentRef])
}

function ProjectModal({ project, close, onNavigateProject }) {
  const overlay = useRef(null)
  const overlayContent = useRef(null)
  const [scrollPct, setScrollPct] = useState(0)
  useOverlaySmoothScroll(overlay, overlayContent, Boolean(project))

  useEffect(() => {
    if (!project) return undefined
    const scroller = overlay.current
    if (scroller) scroller.scrollTop = 0
    setScrollPct(0)

    const onScroll = () => {
      if (!scroller) return
      const max = scroller.scrollHeight - scroller.clientHeight
      setScrollPct(max > 0 ? Math.min(100, (scroller.scrollTop / max) * 100) : 0)
    }
    scroller?.addEventListener('scroll', onScroll, { passive: true })

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    scroller?.querySelector('.case-back-btn')?.focus?.({ preventScroll: true })

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      scroller?.removeEventListener('scroll', onScroll)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus()
    }
  }, [project, close])

  if (!project) return null

  const isOrchestration = project.name === 'Orchestration Engine'
  const isResearch = project.name === 'SAE Reproduction'
  const isValtSky = project.name === 'ValtSky' || project.name === 'ValtSky Multiplatform'

  const tabs = [
    { slug: 'orchestration-engine', label: '01 Orchestration', active: isOrchestration },
    { slug: 'sae-reproduction', label: '02 SAE', active: isResearch },
    { slug: 'valtsky-lossless-cloud-vault', label: '03 ValtSky', active: isValtSky },
  ]

  const modalMarkup = (
    <div
      ref={overlay}
      tabIndex="-1"
      className="project-overlay sumie-washi-bg fixed inset-0 z-50 overflow-y-auto overflow-x-hidden overscroll-contain text-[#0A0A0A]"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} case study`}
    >
      <div ref={overlayContent}>
      <header className="sticky top-0 z-20 border-b border-black/15 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-2.5 w-2.5 bg-[#C8102E] shrink-0" aria-hidden="true" />
            <span className="truncate font-mono text-xs font-bold uppercase tracking-[0.12em] text-black">
              {project.id} // {project.name}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 font-mono text-[0.65rem]">
            {tabs.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => onNavigateProject?.(t.slug)}
                className={`border px-2.5 py-1 transition-colors ${
                  t.active
                    ? 'border-[#C8102E] bg-[#C8102E] text-white font-bold'
                    : 'border-black/15 bg-white text-black/65 hover:border-black hover:text-black'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={close}
            className="case-back-btn shrink-0 border-[1.5px] border-black bg-white px-3.5 py-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-black transition-colors hover:bg-black hover:text-white"
          >
            ← Back to Archive
          </button>
        </div>
        <div className="h-[2px] w-full bg-black/5" aria-hidden="true">
          <div className="h-full bg-[#C8102E] transition-[width] duration-75" style={{ width: `${scrollPct}%` }} />
        </div>
      </header>

      <div key={project.id} className="animate-[fadeIn_180ms_ease-out]">
        <Suspense fallback={<div className="mx-auto max-w-5xl px-6 py-16 font-mono text-xs uppercase tracking-widest text-black/55">Loading case study...</div>}>
          {isOrchestration && <OrchestrationEngineReport onBackToHome={close} onNavigateProject={onNavigateProject} />}
          {isResearch && <SAEResearchReport onBackToHome={close} onNavigateProject={onNavigateProject} />}
          {isValtSky && <ValtSkyReport onBackToHome={close} onNavigateProject={onNavigateProject} />}
        </Suspense>
      </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modalMarkup, document.body) : null
}

function WorkScrollProgress() {
  const progress = useRef(null)
  useLayoutEffect(() => {
    if (reduceMotion()) return undefined
    const section = document.getElementById('work')
    const context = gsap.context(() => {
      gsap.fromTo(progress.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: .8 } })
    }, progress)
    return () => context.revert()
  }, [])
  return <div className="work-scroll-track" aria-hidden="true"><span ref={progress} /></div>
}

// Passive halo behind the engine visual: masked dot grid plus two slow, counter-rotating
// rings — the site's idle-geometry language, matched to the dark carousel panel.
function OeVisualHalo() {
  return <div className="oe-visual-halo" aria-hidden="true">
    <i className="oe-visual-halo-plane" />
    <i className="oe-visual-halo-ring oe-visual-halo-ring--a" />
    <i className="oe-visual-halo-ring oe-visual-halo-ring--b" />
  </div>
}

function ProjectVisual({ project, index, nextProject, advance, onOpenDetails }) {
  const visual = useRef(null), scene = useRef(null), starField = useRef(null), progressTrack = useRef(null), progressCount = useRef(null), transferSpark = useRef(null), touchStart = useRef(null), swiped = useRef(false)
  const proof = {
    'Orchestration Engine': '340 / 340 tests · 92.15% cov',
    'SAE Reproduction': '0.897562 validation similarity',
    'ValtSky': '53 / 53 Automated Tests · < 28MB RAM',
  }[project.name]
  useLayoutEffect(() => {
    if (reduceMotion() || project.name === 'Orchestration Engine' || project.name === 'ValtSky') return undefined
    const section = visual.current?.closest('#work')
    const context = gsap.context(() => {
      gsap.fromTo(scene.current, { y: 18, rotate: -.7, scale: .985 }, { y: -18, rotate: .7, scale: 1.015, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 } })
    }, visual)
    return () => context.revert()
  }, [project.id, project.name])
  useLayoutEffect(() => {
    const field = starField.current
    if (project.name !== 'Orchestration Engine' || !field || reduceMotion()) return undefined
    let currentIndex = Math.floor(Math.random() * oeWaypoints.length)
    let recentDestinations = [currentIndex]
    let flight
    let pause
    let railMotion
    let transferMotion
    let fieldMorph
    let completedHops = 0
    let disposed = false
    const context = gsap.context(() => {
      const points = [...field.querySelectorAll('.oe-waypoint')]
      const halos = [...field.querySelectorAll('.oe-waypoint-halo')]
      const traveler = field.querySelector('.oe-traveler')
      const trail = field.querySelector('.oe-flight-trail')
      const rail = progressTrack.current
      const railFill = rail?.querySelector('.feature-track-progress')
      const railMarker = rail?.querySelector('.feature-track-marker')
      const stages = rail ? [...rail.querySelectorAll('.feature-node')] : []
      const svg = field.querySelector('svg')
      const art = field.closest('.oe-project-art')
      const backgroundPoints = [...field.querySelectorAll('.oe-background-stars circle')]
      let coordinates = oeWaypoints
      const sendWaypointToRail = (targetIndex, onArrive) => {
        if (!transferSpark.current || !railMarker || !art || !svg) { onArrive(); return }
        const artRect = art.getBoundingClientRect()
        const svgRect = svg.getBoundingClientRect()
        const markerRect = railMarker.getBoundingClientRect()
        const star = coordinates[targetIndex]
        const startX = svgRect.left + (star.x / 1000) * svgRect.width - artRect.left
        const startY = svgRect.top + (star.y / 560) * svgRect.height - artRect.top
        const endX = markerRect.left + markerRect.width / 2 - artRect.left
        const endY = markerRect.top + markerRect.height / 2 - artRect.top
        gsap.set(transferSpark.current, { left: startX, top: startY, scale: .72, autoAlpha: 1 })
        transferMotion?.kill()
        transferMotion = gsap.to(transferSpark.current, {
          left: endX,
          top: endY,
          scale: .42,
          autoAlpha: .55,
          duration: .68,
          ease: 'power2.inOut',
          onComplete: () => {
            gsap.set(transferSpark.current, { autoAlpha: 0 })
            onArrive()
          },
        })
      }
      const updateRail = (completed) => {
        if (!railFill || !railMarker || !stages.length) return
        const activeStage = completed <= 2 ? 0 : completed <= 5 ? 1 : 2
        stages.forEach((stage, stageIndex) => {
          stage.classList.toggle('is-active', stageIndex === activeStage)
          stage.classList.toggle('is-complete', completed === 7 || stageIndex < activeStage)
        })
        if (progressCount.current) {
          progressCount.current.textContent = String(completed).padStart(2, '0')
          if (completed) gsap.fromTo(progressCount.current, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: .32, ease: 'power2.out', overwrite: 'auto' })
        }
        railMotion?.kill()
        railMotion = gsap.timeline()
          .to(railFill, { scaleX: completed / 7, duration: completed ? .52 : .4, ease: 'power2.out' }, 0)
          .to(railMarker, { left: '50%', autoAlpha: completed ? 1 : 0, scale: 1, duration: completed ? .2 : .3, ease: 'power2.out' }, 0)
        if (completed > 0) railMotion.to(railMarker, { scale: 1.55, duration: .18, yoyo: true, repeat: 1, ease: 'power1.inOut' }, .14)
      }
      const randomizeField = () => {
        coordinates = createOeWaypoints()
        recentDestinations = [currentIndex]
        const sky = createOeConstellation()
        fieldMorph?.kill()
        fieldMorph = gsap.timeline()
        coordinates.forEach((star, index) => {
          fieldMorph.to(points[index], { attr: { cx: star.x, cy: star.y, r: star.radius }, opacity: star.opacity, duration: .86, ease: 'power2.inOut' }, 0)
          fieldMorph.to(halos[index], { attr: { cx: star.x, cy: star.y, r: 3 }, duration: .86, ease: 'power2.inOut' }, 0)
        })
        sky.forEach((star, index) => {
          fieldMorph.to(backgroundPoints[index], { attr: { cx: star.x, cy: star.y, r: star.radius }, opacity: star.opacity, duration: .86, ease: 'power2.inOut' }, 0)
        })
      }
      if (railFill && railMarker) {
        gsap.set(railFill, { scaleX: 0 })
        gsap.set(railMarker, { left: '50%', autoAlpha: 0, scale: 1 })
      }
      updateRail(0)
      const pointOnCurve = (from, control, to, progress) => {
        const inverse = 1 - progress
        return {
          x: inverse * inverse * from.x + 2 * inverse * progress * control.x + progress * progress * to.x,
          y: inverse * inverse * from.y + 2 * inverse * progress * control.y + progress * progress * to.y,
        }
      }
      const shoot = () => {
        if (disposed) return
        const from = coordinates[currentIndex]
        const candidates = coordinates
          .map((target, targetIndex) => ({ target, targetIndex, distance: Math.hypot(target.x - from.x, target.y - from.y) }))
          .filter(({ targetIndex, distance }) => distance > 115 && !recentDestinations.slice(-3).includes(targetIndex))
        const destinations = candidates.length ? candidates : coordinates
          .map((target, targetIndex) => ({ target, targetIndex, distance: Math.hypot(target.x - from.x, target.y - from.y) }))
          .filter(({ targetIndex }) => targetIndex !== currentIndex)
        const { target: to, targetIndex } = destinations[Math.floor(Math.random() * destinations.length)]
        const dx = to.x - from.x, dy = to.y - from.y
        const distance = Math.hypot(dx, dy) || 1
        const bend = (Math.random() - .5) * Math.min(280, distance * .8)
        const control = {
          x: Math.max(18, Math.min(982, (from.x + to.x) / 2 - (dy / distance) * bend)),
          y: Math.max(18, Math.min(542, (from.y + to.y) / 2 + (dx / distance) * bend)),
        }
        const progress = { value: 0 }
        const duration = Math.max(1.35, Math.min(2.7, distance / 320))

        gsap.set(traveler, { autoAlpha: 0, attr: { transform: `translate(${from.x} ${from.y})` } })
        gsap.set(trail, { attr: { x1: from.x, y1: from.y, x2: from.x, y2: from.y }, opacity: 0 })
        flight = gsap.timeline({
          onComplete: () => {
            currentIndex = targetIndex
            recentDestinations = [...recentDestinations, targetIndex].slice(-4)
            if (disposed) return
            sendWaypointToRail(targetIndex, () => {
              if (disposed) return
              completedHops = (completedHops % 7) + 1
              updateRail(completedHops)
              if (completedHops === 7) {
                pause = gsap.delayedCall(1.05, () => {
                  completedHops = 0
                  randomizeField()
                  updateRail(0)
                  pause = gsap.delayedCall(.28 + Math.random() * .48, shoot)
                })
              } else {
                pause = gsap.delayedCall(.22 + Math.random() * .58, shoot)
              }
            })
          },
        })
        flight.to(traveler, { autoAlpha: 1, duration: .1, ease: 'power1.out' }, 0)
        flight.to(progress, {
          value: 1,
          duration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const t = progress.value
            const position = pointOnCurve(from, control, to, t)
            const tail = pointOnCurve(from, control, to, Math.max(0, t - .075))
            traveler.setAttribute('transform', `translate(${position.x} ${position.y})`)
            trail.setAttribute('x1', position.x)
            trail.setAttribute('y1', position.y)
            trail.setAttribute('x2', tail.x)
            trail.setAttribute('y2', tail.y)
            trail.style.opacity = String(Math.sin(t * Math.PI) * .76)
          },
        }, 0)
        flight.to(traveler, { autoAlpha: 0, duration: .16, ease: 'power1.out' }, duration - .06)
        flight.to(halos[targetIndex], { opacity: .82, attr: { r: 7 }, duration: .16, ease: 'power2.out' }, duration - .04)
        flight.to(points[targetIndex], { fill: '#E5484D', opacity: 1, duration: .16, ease: 'power1.out' }, duration - .04)
        flight.to(halos[targetIndex], { opacity: 0, attr: { r: 24 }, duration: .88, ease: 'power2.out' }, duration + .12)
        flight.to(points[targetIndex], { fill: '#F1F1EF', opacity: .66, duration: .62, ease: 'power1.inOut' }, duration + .2)
      }
      pause = gsap.delayedCall(.32, shoot)
    }, field)
    return () => { disposed = true; flight?.kill(); pause?.kill(); railMotion?.kill(); transferMotion?.kill(); fieldMorph?.kill(); context.revert() }
  }, [project.id, project.name])
  const handleTouchStart = (event) => { touchStart.current = event.changedTouches[0].clientX }
  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return
    const distance = event.changedTouches[0].clientX - touchStart.current
    touchStart.current = null
    if (Math.abs(distance) < 48) return
    swiped.current = true
    advance(distance < 0 ? 1 : -1)
    window.setTimeout(() => { swiped.current = false }, 500)
  }
  const handleClick = (event) => {
    if (project.name === 'Pentagon' && event?.target?.closest('.pentagon-cosmos-container, .sketchfab-brain-wrapper, iframe, canvas, [data-interactive]')) {
      return
    }
    if (swiped.current) { swiped.current = false; return }
    advance(1)
  }
  return <div
    ref={visual}
    onTouchStart={handleTouchStart}
    onTouchEnd={handleTouchEnd}
    onDoubleClick={(event) => {
      event.stopPropagation()
      onOpenDetails?.(project, event)
    }}
    className="project-visual group/visual cursor-pointer"
    role="region"
    aria-label={`Project visual for ${project.name}. Double-click to view project details.`}
  >
    <div className="flex items-center justify-between gap-3 font-mono text-[.6rem] uppercase tracking-[.1em] text-white/55">
      <span>Project representation</span><span>{project.id} / {String(featuredProjects.length).padStart(2, '0')}</span>
    </div>
    <div ref={scene} className="project-visual-scene">
      <div className={`project-visual-art project-visual-art--${index + 1} ${project.name === 'Orchestration Engine' ? 'oe-project-art' : ''} ${project.name === 'Pentagon' || project.name === 'ValtSky' ? '!min-h-0 !p-0 !justify-stretch h-full flex flex-col' : ''}`} key={project.id} aria-hidden="true">
      {project.name === 'Orchestration Engine' && <>
        <OeVisualHalo />
        <div className="flex items-center justify-between relative z-10 font-mono text-[.6rem] uppercase tracking-[.12em] text-white/55">
          <p>Execution flow</p>
          <span className="feature-progress-readout"><b ref={progressCount}>00</b><i> / 07</i></span>
        </div>
        <div ref={progressTrack} className="feature-track my-7 flex items-start justify-between" aria-label="Queue, execute, and commit stages with a seven-arrival progress cycle">
          <span className="feature-track-base" aria-hidden="true"><span className="feature-track-progress" /><i className="feature-track-marker" /></span>
          {['Queue', 'Execute', 'Commit'].map((step, stepIndex) => <span className={`feature-node${stepIndex === 0 ? ' is-active' : ''}`} key={step}><i>{`0${stepIndex + 1}`}</i>{step}</span>)}
        </div>
        <div ref={starField} className="oe-starfield" aria-hidden="true">
          <svg viewBox="0 0 1000 560" preserveAspectRatio="none" focusable="false">
            <g className="oe-background-stars">{oeConstellationStars.map((star, starIndex) => <circle key={starIndex} cx={star.x} cy={star.y} r={star.radius} opacity={star.opacity} />)}</g>
            <g className="oe-waypoints">{oeWaypoints.map((star, starIndex) => <g key={starIndex}>
              <circle className="oe-waypoint-halo" cx={star.x} cy={star.y} r="3" />
              <circle className="oe-waypoint" cx={star.x} cy={star.y} r={star.radius} opacity={star.opacity} />
            </g>)}</g>
            <line className="oe-flight-trail" x1="0" y1="0" x2="0" y2="0" />
            <g className="oe-traveler">
              <circle className="oe-traveler-aura" r="10" />
              <path className="oe-traveler-star" d="M0 -8 L1.8 -2.1 L8 0 L1.8 2.1 L0 8 L-1.8 2.1 L-8 0 L-1.8 -2.1 Z" />
            </g>
          </svg>
        </div>
        <span ref={transferSpark} className="oe-transfer-spark" aria-hidden="true" />
        <p className="border-t border-white/15 pt-4 font-mono text-[.62rem] uppercase leading-relaxed tracking-[.08em] text-white/75">Durable state · task_events · workflow_id scoped</p>
      </>}
      {project.name === 'SAE Reproduction' && <>
        <p className="font-mono text-[.6rem] uppercase tracking-[.12em] text-white/55">Sparse autoencoder · research</p>
        <div className="sae-bars" aria-hidden="true">{[34, 58, 44, 78, 52, 92, 63, 40, 72, 50, 86, 60].map((height, bar) => <i key={bar} style={{ '--bar-height': `${height}%`, '--bar-delay': `${bar * .13}s` }} />)}</div>
        <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 font-mono uppercase"><span><small>Features</small><strong>2,048 → 4,096</strong></span><span><small>Validation</small><strong>0.897562</strong></span></div>
      </>}
      {project.name === 'Pentagon' && <PentagonVisual />}
      {project.name === 'ValtSky' && <ValtSkyVisual />}
      </div>
    </div>
    <div className="mt-6 flex items-end justify-between gap-3 border-t border-white/15 pt-4 text-left">
      <span><small className="block font-mono text-[.55rem] uppercase tracking-[.12em] text-white/45">Evidence</small><strong className="mt-1 block font-mono text-[.68rem] font-normal uppercase tracking-[.06em] text-white/85">{proof}</strong></span>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          advance(1)
        }}
        className="text-right font-mono text-[.57rem] uppercase leading-relaxed tracking-[.08em] text-accent hover:underline cursor-pointer bg-transparent border-0 p-0"
        aria-label={`Advance to ${nextProject.name}`}
      >
        Next<br />{nextProject.id} ↗
      </button>
    </div>
  </div>
}

function Work() {
  const [active, setActive] = useState(null)
  const [openOrigin, setOpenOrigin] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const carouselRef = useRef(null)

  const getResponsiveCardConfig = useCallback(() => {
    if (typeof window === 'undefined') {
      return { width: 800, height: 520, tilt: -13, spread: 0.94, perspective: 1400, fitScale: 1 }
    }
    const w = window.innerWidth
    const h = window.innerHeight

    if (w < 480) {
      // Small mobile phones (320px - 479px)
      const width = Math.max(280, Math.min(w - 28, 350))
      const height = Math.max(420, Math.min(Math.round(h * 0.58), 470))
      return { width, height, tilt: -10, spread: 0.88, perspective: 1100, fitScale: 1 }
    }
    if (w < 640) {
      // Standard mobile (480px - 639px)
      const width = Math.min(w - 32, 430)
      const height = Math.max(430, Math.min(Math.round(h * 0.58), 480))
      return { width, height, tilt: -11, spread: 0.90, perspective: 1150, fitScale: 1 }
    }
    if (w < 768) {
      // Small tablet portrait / large phones (640px - 767px)
      const width = Math.min(w - 60, 560)
      const height = Math.min(Math.round(h * 0.54), 490)
      return { width, height, tilt: -12, spread: 0.92, perspective: 1200, fitScale: 1 }
    }
    if (w < 1024) {
      // Tablet portrait (768px - 1023px)
      const width = Math.min(w - 80, 680)
      const height = Math.min(Math.round(h * 0.54), 520)
      return { width, height, tilt: -12, spread: 0.93, perspective: 1300, fitScale: 1 }
    }
    if (w < 1280) {
      // Laptop / Small desktop (1024px - 1279px)
      const width = Math.min(w - 160, 740)
      const height = 510
      return { width, height, tilt: -13, spread: 0.94, perspective: 1400, fitScale: 1 }
    }
    // Desktop (1280px+)
    return { width: Math.min(w - 240, 840), height: 540, tilt: -13, spread: 0.95, perspective: 1450, fitScale: 1 }
  }, [])

  const [cardDims, setCardDims] = useState(getResponsiveCardConfig)

  useEffect(() => {
    const handleResize = () => setCardDims(getResponsiveCardConfig())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [getResponsiveCardConfig])

  const selectedProject = featuredProjects[selectedIndex]
  const changeProject = (step) => {
    setSelectedIndex((index) => (index + step + featuredProjects.length) % featuredProjects.length)
  }

  const updateUrlForProject = useCallback((project) => {
    const basePath = getAppBasePath()
    if (!project) {
      const targetHomeUrl = `${basePath}#work`
      if (window.location.pathname.includes('/projects/') || window.location.hash.includes('project') || window.location.search.includes('project')) {
        window.history.pushState(null, '', targetHomeUrl)
      }
      document.title = 'Reddirector · Engineering Portfolio'
      return
    }
    const slug = PROJECT_NAME_TO_SLUG[project.name] || project.id
    const targetUrl = `${basePath}projects/${slug}`
    if (window.location.pathname !== targetUrl && !window.location.hash.includes(slug)) {
      window.history.pushState({ project: slug }, '', targetUrl)
    }
    document.title = `${project.name} | Reddirector`
  }, [])

  // Auto-open project if URL points to it on mount
  useEffect(() => {
    const route = parseCurrentRoute()
    if (route.page === 'project' && route.project) {
      setActive(route.project)
      const foundIdx = featuredProjects.findIndex((p) => p.name === route.project.name)
      if (foundIdx !== -1) setSelectedIndex(foundIdx)
      document.title = `${route.project.name} | Reddirector`
    }
  }, [])

  // Handle browser back / forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const route = parseCurrentRoute()
      if (route.page === 'project' && route.project) {
        setActive(route.project)
        const foundIdx = featuredProjects.findIndex((p) => p.name === route.project.name)
        if (foundIdx !== -1) setSelectedIndex(foundIdx)
        document.title = `${route.project.name} | Reddirector`
      } else {
        setActive(null)
        document.title = 'Reddirector · Engineering Portfolio'
        const workEl = document.getElementById('work')
        if (workEl) {
          workEl.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleNavigateProject = useCallback((targetSlug) => {
    const projName = SLUG_TO_PROJECT_NAME[targetSlug]
    const proj = featuredProjects.find((p) => p.name === projName)
    if (proj) {
      const targetIdx = featuredProjects.findIndex((p) => p.name === projName)
      if (targetIdx !== -1) setSelectedIndex(targetIdx)
      updateUrlForProject(proj)
      setActive(proj)
    }
  }, [updateUrlForProject])

  const handleCloseProject = useCallback(() => {
    updateUrlForProject(null)
    setActive(null)
  }, [updateUrlForProject])

  const openProjectDetails = useCallback((project) => {
    if (!project) return
    updateUrlForProject(project)
    setActive(project)
  }, [updateUrlForProject])

  const renderProjectCard = (project, index) => {
    const inkIsDark = project.ink === 'dark'
    const nextIdx = (index + 1) % featuredProjects.length
    const nextProj = featuredProjects[nextIdx]

    return (
      <div
        className="project-feature grid overflow-hidden md:grid-cols-[1.05fr_.95fr] w-full h-full select-none cursor-pointer"
        onDoubleClick={(event) => {
          event.stopPropagation()
          openProjectDetails(project, event)
        }}
        title="Double-click to open case study"
        style={{
          background: project.color,
          color: inkIsDark ? '#0B0708' : '#fff',
        }}
      >
        <div className="project-stage-copy flex min-h-0 flex-col justify-between p-4 sm:p-7 lg:p-10" key={project.id}>
          <div>
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div>
                <p className="font-mono text-[.58rem] sm:text-[.65rem] uppercase tracking-[.1em]">
                  {project.id} / {index === 0 ? 'Featured project' : 'Selected project'}
                </p>
                <p className={`project-tag mt-1 sm:mt-2 font-mono text-[.56rem] sm:text-[.62rem] uppercase leading-relaxed ${inkIsDark ? 'text-black/70' : 'text-white/70'}`}>
                  {project.tag}
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap font-mono text-[.58rem] sm:text-[.65rem] tracking-[.08em]">
                {project.id} / {String(featuredProjects.length).padStart(2, '0')}
              </span>
            </div>

            <h3 className="font-display mt-3 sm:mt-7 max-w-xl text-[clamp(1.75rem,2.8vw,3.4rem)] font-black leading-[.88] sm:leading-[.84] tracking-[-.045em] break-normal">
              {project.name}
            </h3>

            <p className={`font-serif mt-2.5 sm:mt-5 max-w-lg text-[.82rem] sm:text-[.94rem] leading-[1.6] sm:leading-[1.7] line-clamp-2 sm:line-clamp-3 lg:line-clamp-4 ${inkIsDark ? 'text-black/80' : 'text-white/80'}`}>
              {project.short}
            </p>
          </div>

          <div className="pt-3 sm:pt-6" onPointerDown={(event) => event.stopPropagation()}>
            <HoldButton
              size="sm"
              radius={2}
              holdTime={600}
              backgroundColor={inkIsDark ? '#0b0708' : '#141417'}
              fillColor="#e5484d"
              textColor={inkIsDark ? '#ffffff' : '#f5f5f5'}
              fillTextColor="#ffffff"
              doneLabel="Opening..."
              onTap={(event) => {
                openProjectDetails(project, event)
              }}
              onHold={(event) => {
                openProjectDetails(project, event)
              }}
            >
              Open case study ↗
            </HoldButton>
          </div>
        </div>

        <ProjectVisual
          project={project}
          index={index}
          nextProject={nextProj}
          advance={changeProject}
          onOpenDetails={openProjectDetails}
        />
      </div>
    )
  }

  const renderProjectVisual = (name) => {
    switch (name) {
      case 'Orchestration Engine':
        return <OrchestrationVisual />
      case 'SAE Reproduction':
        return <SaeVisual />
      case 'ValtSky':
        return <ValtSkyVisual />
      default:
        return null
    }
  }

  const landscapeSrc = `${getAppBasePath()}sumie-landscape.jpg`

  return <>
    <Reveal id="work" className="sumie-washi-bg text-[#0A0A0A] py-24 sm:py-32 border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        {/* Living Archive Portal Header (inspired by Image 3 & Image 1) */}
        <div className="grid gap-10 md:grid-cols-12 items-center border-b-2 border-black pb-14">
          <div className="min-w-0 md:col-span-7 flex gap-5 sm:gap-7">
            <span className="sumie-vertical hidden sm:block font-mono text-[0.65rem] uppercase tracking-[0.26em] text-black/45 pt-2 shrink-0">
              ARCHIVE // 01 — 03
            </span>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E]">
                01 // The Living Archive
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.8rem,6.8vw,6rem)] font-black uppercase leading-[0.84] tracking-[-0.045em] text-[#0A0A0A]">
                Shipped<br />Systems.
              </h2>
              <p className="font-serif mt-5 max-w-lg text-[1.02rem] leading-[1.7] text-black/75">
                Three systems built from first principles—durable orchestration, mechanistic interpretability, and O(1) encrypted streaming.
              </p>

              {/* Interactive Red Thread Trace */}
              <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-[0.66rem] uppercase tracking-[0.12em]">
                {[
                  { id: 'system-01', label: '01 Orchestration' },
                  { id: 'system-02', label: '02 SAE' },
                  { id: 'system-03', label: '03 ValtSky' },
                ].map((item, idx) => (
                  <span key={item.id} className="inline-flex items-center gap-2">
                    <a
                      href={`#${item.id}`}
                      className="group inline-flex items-center gap-2 hover:text-[#C8102E] transition-colors"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#C8102E] transition-transform group-hover:scale-125" />
                      <span className="font-bold text-black group-hover:text-[#C8102E]">{item.label}</span>
                    </a>
                    {idx < 2 && <span className="h-[1px] w-5 bg-[#C8102E]/45" aria-hidden="true" />}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Circular Sumi-e Portal Window */}
          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div className="sumie-portal-ring h-64 w-64 sm:h-72 sm:w-72 bg-white">
              <img
                src={landscapeSrc}
                alt="Minimalist Japanese sumi-e ink-wash mountain and crimson sun"
                className="h-full w-full object-cover mix-blend-multiply"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        {/* 4 Alternating Editorial Spreads with Crimson Architectural Spine */}
        <div className="relative divide-y divide-black/15">
          <div className="pointer-events-none hidden md:block absolute left-[41.666%] top-0 bottom-0 w-[1.5px] bg-[#C8102E]/35" aria-hidden="true" />
          {featuredProjects.map((project, index) => {
            const isEven = index % 2 === 1
            return (
              <InkReveal key={project.id} delay={index * 60}>
              <article
                id={`system-${project.id}`}
                className="relative grid gap-10 py-14 sm:py-20 md:grid-cols-12 items-center"
              >
                <span className="pointer-events-none hidden md:block absolute left-[41.666%] top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-[#C8102E] bg-white" aria-hidden="true" />
                {/* Copy Column (5 cols) */}
                <div className={`min-w-0 md:col-span-5 flex gap-4 sm:gap-5 ${isEven ? 'md:order-2' : ''}`}>
                  <div className="hidden sm:flex flex-col items-center gap-2 pt-2 shrink-0" aria-hidden="true">
                    <span className="sumie-hanko h-7 w-7 text-[0.65rem]">{project.id}</span>
                    <span className="h-8 w-[1px] bg-black/20" />
                    <span className="sumie-vertical font-mono text-[0.58rem] uppercase tracking-[0.22em] text-black/45">
                      System
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="sm:hidden font-mono text-xs font-bold text-[#C8102E]">
                        SYSTEM {project.id} / 03
                      </span>
                      <div className="flex items-center gap-3">
                        <h3 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-black">
                          {project.name}
                        </h3>
                        {project.name === 'SAE Reproduction' && (
                          <HiddenGemButton gemId="winrar" imgClassName="h-7 w-7" className="shrink-0" />
                        )}
                        {project.name === 'ValtSky' && <HangingTelegramGem />}
                      </div>
                      <p className="mt-2 font-mono text-[0.68rem] leading-relaxed text-[#C8102E] font-semibold">
                        {project.tag}
                      </p>
                      <p className="mt-4 font-serif text-[1.02rem] leading-[1.7] text-black/85">
                        {project.short}
                      </p>
                      <p className="mt-3 font-mono text-[0.7rem] text-black/60">
                        {project.detail}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3 pt-4 border-t border-black/15">
                      <HoldButton
                        size="sm"
                        radius={2}
                        holdTime={450}
                        backgroundColor="#0A0A0A"
                        fillColor="#C8102E"
                        textColor="#ffffff"
                        fillTextColor="#ffffff"
                        doneLabel="Opening..."
                        onTap={(event) => openProjectDetails(project, event)}
                        onHold={(event) => openProjectDetails(project, event)}
                      >
                        Open Case Study ↗
                      </HoldButton>
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center border border-black px-4 py-2 font-mono text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
                        >
                          GitHub ↗
                        </a>
                      )}
                      {project.pypi && (
                        <a
                          href={project.pypi}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center border border-black/30 px-4 py-2 font-mono text-xs font-semibold text-black/80 hover:border-black hover:text-black transition-colors"
                        >
                          PyPI ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Framed Washi Visual (7 cols) */}
                <div className={`min-w-0 md:col-span-7 ${isEven ? 'md:order-1' : ''}`}>
                  <div className="relative sumie-ink-frame min-h-[370px] flex flex-col bg-white">
                    {renderProjectVisual(project.name)}
                    {project.name === 'Orchestration Engine' && (
                      <FreeBufGravityGem className="absolute bottom-12 right-4" />
                    )}
                  </div>
                </div>
              </article>
              </InkReveal>
            )
          })}
        </div>

        {/* AI Work & Agent Skills Subsection */}
        <div id="ai-work" className="mt-20 pt-16 border-t-2 border-black">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-5">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E]">
                AI Work &amp; Agent Skills
              </p>
              <h3 className="font-display mt-2 text-[clamp(2rem,4.5vw,3.6rem)] font-black leading-[0.94] tracking-[-0.03em] text-[#0A0A0A]">
                Verified Product Finder.
              </h3>
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-black/60">
              Open Skill Flashcard
            </span>
          </div>

          <div className="mt-10 flex justify-center">
            <VerifiedProductFinderVisual />
          </div>
        </div>
      </div>
    </Reveal>
    <ProjectModal key={active?.id ?? 'closed'} project={active} openOrigin={openOrigin} close={handleCloseProject} onNavigateProject={handleNavigateProject} />
  </>
}

const methodPhases = [
  {
    project: 'SAE Reproduction',
    topic: 'Mechanistic interpretability',
    title: 'Are sparse features easier to interpret?',
    paragraph: 'Independent GELU-1L sparse autoencoder reproduction (2,048 → 4,096 features) based on Anthropic’s monosemanticity research.',
    stats: [
      { value: '0.897562', label: 'Validation cosine similarity' },
      { value: '0.10%', label: 'Dead features' },
    ],
  },
  {
    project: 'Orchestration Engine',
    topic: 'Systems / Retry-safe recovery',
    title: 'What survives a mid-flight crash?',
    paragraph: 'Pure Python stdlib workflow engine on SQLite WAL, upgraded with task.inputs recovery, sha256 idempotency keys, and IN_DOUBT Saga halts.',
    stats: [
      { value: '0 / 5,400', label: 'RegenBench G8 exact-replay dups' },
      { value: '20 / 20', label: 'Crash-before-commit recoveries' },
    ],
  },
  {
    project: 'ValtSky',
    topic: 'Distributed Storage / O(1) Streaming',
    title: 'How do you stream gigabytes under 28 MB RAM?',
    paragraph: 'Zero-loss personal cloud vault with Dual-Lane Split Uploader, MTProto 2.0 crypto isolates, and SQLite WAL consistency.',
    stats: [
      { value: '53/53', label: 'Automated test suites' },
      { value: '< 28 MB', label: 'O(1) RAM at 1.8 GB stream' },
    ],
  },
]

function Method() {
  const section = useRef(null)
  const phaseContent = useRef(null)
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [transition, setTransition] = useState('hold')
  const [sectionActive, setSectionActive] = useState(false)
  const [autoSlide, setAutoSlide] = useState(true)
  const phase = methodPhases[phaseIndex]

  usePageReveals(section)

  useLayoutEffect(() => {
    if (reduceMotion()) return undefined
    const metrics = section.current?.querySelectorAll('.metric')
    if (!metrics?.length) return undefined
    const context = gsap.context(() => {
      gsap.from(metrics, { opacity: 0, y: 44, stagger: .12, scrollTrigger: { trigger: section.current, start: 'top 72%', once: true } })
    }, section)
    return () => context.revert()
  }, [])

  useEffect(() => {
    const node = section.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setSectionActive(true)
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => setSectionActive(entry.isIntersecting), { threshold: .25 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (transition !== 'hold' || !sectionActive || !autoSlide) return undefined
    const timer = window.setTimeout(() => setTransition('exit'), 15000)
    return () => window.clearTimeout(timer)
  }, [autoSlide, phaseIndex, sectionActive, transition])

  useLayoutEffect(() => {
    if (transition === 'hold') return undefined
    if (reduceMotion()) {
      if (transition === 'exit') {
        setPhaseIndex((current) => (current + 1) % methodPhases.length)
      }
      setTransition('hold')
      return undefined
    }
    const movingContent = phaseContent.current
    if (transition === 'exit') {
      const outgoing = gsap.to(movingContent, {
        xPercent: -4,
        y: -8,
        autoAlpha: 0,
        duration: .58,
        ease: 'power2.in',
        onComplete: () => {
          setPhaseIndex((current) => (current + 1) % methodPhases.length)
          setTransition('enter')
        },
      })
      return () => outgoing.kill()
    }
    const incoming = gsap.fromTo(movingContent,
      { xPercent: 4, y: 8, autoAlpha: 0 },
      { xPercent: 0, y: 0, autoAlpha: 1, duration: .82, ease: 'power3.out', onComplete: () => setTransition('hold') },
    )
    return () => incoming.kill()
  }, [phaseIndex, transition])

  const choosePhase = (index) => {
    if (index === phaseIndex) return
    setPhaseIndex(index)
    setTransition('enter')
  }

  const ensoSrc = `${getAppBasePath()}sumie-enso.jpg`
  return (
    <section ref={section} id="method" className="sumie-washi-bg relative isolate overflow-hidden px-6 py-24 text-[#0A0A0A] sm:px-10 sm:py-28 lg:px-16 border-t border-black/10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-5">
          <div className="flex items-center gap-3">
            <span className="sumie-hanko h-7 w-7 text-[0.65rem]">02</span>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C8102E] font-bold">02 // The Journey</p>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-black/55">Replicate · Break · Measure · Ship</p>
        </header>

        <div className="grid gap-12 pt-12 lg:grid-cols-12 items-center">
          {/* Left 5 cols: Vertical Journey Rail + Philosophy + Enso Visual + 4-Step Journey */}
          <div className="min-w-0 lg:col-span-5 flex gap-5">
            <div className="hidden sm:flex flex-col items-center gap-2.5 pt-1.5 shrink-0 select-none" aria-hidden="true">
              <span className="h-2 w-2 bg-[#C8102E]" />
              <span className="h-8 w-[1px] bg-[#C8102E]/45" />
              <span className="sumie-vertical font-mono text-[0.62rem] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
                The Journey
              </span>
              <span className="h-14 w-[1px] bg-black/20" />
              <span className="sumie-vertical font-mono text-[0.58rem] uppercase tracking-[0.2em] text-black/50">
                01 → 04
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-4 sm:gap-5">
                <h2 className="font-display text-[clamp(2.2rem,5vw,4.4rem)] font-black uppercase leading-[0.94] tracking-[-0.03em] text-[#0A0A0A]">
                  How Work<br /><span className="text-[#C8102E]">Survives.</span>
                </h2>
                <img
                  src={ensoSrc}
                  alt="Sumi-e Enso brush circle and bamboo"
                  className="h-24 w-24 shrink-0 object-contain mix-blend-multiply"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <p className="font-serif mt-4 max-w-md text-base leading-[1.7] text-black/75">{content.philosophy}</p>

              <ol className="mt-7 space-y-2.5 border-l-2 border-[#C8102E] pl-4 font-mono text-xs">
                {[
                  ['01', 'Replicate', 'Build from primary papers or stdlib.'],
                  ['02', 'Break', 'Inject timeouts, SIGKILLs, bad inputs.'],
                  ['03', 'Measure', 'Record pass rates, latency, and RAM.'],
                  ['04', 'Ship', 'Publish with explicit failure limits.'],
                ].map(([n, label, desc]) => (
                <li key={n} className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                    <span className="text-[#C8102E] font-bold">{n}</span>
                    <span className="text-black font-bold">{label}</span>
                    <span className="text-black/65 break-words">{desc}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right 7 cols: Crisp Washi/Ink Case Panel */}
          <div className="lg:col-span-7 min-w-0">
            <article className="border-[1.5px] border-black bg-white p-6 sm:p-8 shadow-[7px_7px_0px_#C8102E]" aria-label={`${phase.project} case note`}>
              <div ref={phaseContent} aria-live="polite" aria-atomic="true">
                <div className="flex items-center justify-between gap-4 border-b border-black/15 pb-4">
                  <div>
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#C8102E] font-bold">
                      Case {String(phaseIndex + 1).padStart(2, '0')} / {String(methodPhases.length).padStart(2, '0')}
                    </p>
                    <p className="mt-1 font-display text-2xl font-black text-[#0A0A0A]">{phase.project}</p>
                  </div>
                  <button
                    type="button"
                    className="border border-black/25 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-black/75 hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
                    aria-pressed={!autoSlide}
                    onClick={() => setAutoSlide((active) => !active)}
                  >
                    {autoSlide ? 'Pause' : 'Resume'}
                  </button>
                </div>

                <div className="pt-5">
                  <h3 className="font-display text-2xl sm:text-3xl font-black leading-[1] tracking-tight text-[#0A0A0A]">{phase.title}</h3>
                  <p className="font-serif mt-3 text-[0.96rem] leading-[1.65] text-black/75">{phase.paragraph}</p>
                  <div className="mt-5 grid grid-cols-2 gap-px border border-black/15 bg-black/15">
                    {phase.stats.map((stat) => (
                      <div className="bg-white p-4" key={`${phaseIndex}-${stat.label}`}>
                        <strong className="font-display block text-2xl sm:text-3xl font-black text-[#C8102E]">{stat.value}</strong>
                        <span className="mt-1 block font-mono text-[0.62rem] uppercase tracking-[0.08em] text-black/60">{stat.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2 pt-4 border-t border-black/15" role="group" aria-label="Choose a case">
                {methodPhases.map((item, index) => (
                  <button
                    type="button"
                    onClick={() => choosePhase(index)}
                    aria-pressed={phaseIndex === index}
                    className={`border px-3 py-2 text-left transition-colors ${
                      phaseIndex === index
                        ? 'border-black bg-[#0A0A0A] text-white font-bold'
                        : 'border-black/20 bg-white text-black/70 hover:border-black hover:text-black'
                    }`}
                    key={item.project}
                  >
                    <span className={`block font-mono text-[0.58rem] ${phaseIndex === index ? 'text-[#E5484D]' : 'text-black/45'}`}>0{index + 1}</span>
                    <span className="mt-0.5 block font-serif text-xs sm:text-sm font-bold leading-snug">{item.project}</span>
                  </button>
                ))}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}

function Now() {
  const base = getAppBasePath()
  const landscapeSrc = `${base}sumie-landscape.jpg`
  const towerSrc = `${base}cyber-tower.jpg`
  return (
    <Reveal id="now" className="sumie-washi-bg text-[#0A0A0A] py-24 sm:py-28 border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-black pb-6">
          <div className="flex items-start gap-4">
            <span className="sumie-vertical hidden sm:block font-mono text-[0.62rem] uppercase tracking-[0.26em] text-black/45 pt-1">
              WORKBENCH // 04
            </span>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">04 // The Workbench</p>
              <h2 className="font-display mt-3 text-[clamp(2.8rem,6.5vw,5.6rem)] font-black uppercase leading-[0.82] tracking-[-0.045em] text-[#0A0A0A]">
                Active Ledger.
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <img
              src={landscapeSrc}
              alt="Sumi-e pine and crimson sun"
              className="hidden sm:block h-14 w-14 rounded-full border border-black object-cover mix-blend-multiply"
              loading="lazy"
              decoding="async"
            />
            <span className="sumie-hanko px-3 py-1.5 text-xs uppercase tracking-widest">
              NOW · 2026
            </span>
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3" data-reveal-group>
          {content.now.map((item, index) => (
            <article
              key={item.name}
              className="flex flex-col justify-between border-[1.5px] border-black bg-white p-6 shadow-[6px_6px_0px_#C8102E] transition-transform duration-150 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between border-b border-black/15 pb-3 font-mono text-xs">
                  <span className="text-[#C8102E] font-bold">0{index + 1}</span>
                  <span className="border border-black px-2 py-0.5 text-[0.6rem] font-bold text-black">ACTIVE</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                  {item.name}
                </h3>
                <p className="font-serif mt-2.5 text-[0.92rem] leading-[1.65] text-black/75">
                  {item.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Reveal>
  )
}

function Contact() {
  const contactRef = useRef(null)
  const [copiedEmail, setCopiedEmail] = useState(false)
  usePageReveals(contactRef)

  const copyEmail = () => {
    if (!navigator.clipboard?.writeText) return
    navigator.clipboard.writeText('adityakumarks2008@gmail.com').then(() => {
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2200)
    }).catch(() => {})
  }

  return (
    <footer ref={contactRef} id="contact" className="sumie-washi-bg relative isolate overflow-hidden border-t-2 border-black px-6 py-24 text-[#0A0A0A] sm:px-10 sm:py-28 lg:px-16">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-5">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C8102E] font-bold">05 // Epilogue</p>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 bg-[#C8102E]" aria-hidden="true" />
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-black/60">
              {content.handle} · India
            </p>
          </div>
        </div>

        <h2 className="font-display mt-10 text-[clamp(2.2rem,8vw,7.5rem)] font-black uppercase leading-[0.94] tracking-[-0.03em] text-[#0A0A0A] break-words">
          Let&apos;s build<br />
          <span className="text-[#C8102E]">something real.</span>
        </h2>

        <div className="mt-10 flex flex-wrap items-center gap-3.5 sm:gap-4">
          <HoldButton
            doneLabel="Opening GitHub..."
            backgroundColor="#C8102E"
            fillColor="#0A0A0A"
            textColor="#ffffff"
            fillTextColor="#ffffff"
            size="md"
            radius={2}
            fillDirection="right"
            holdTime={500}
            onTap={() => window.open(content.links.github, '_blank')}
            onHold={() => window.open(content.links.github, '_blank')}
          >
            GitHub ↗
          </HoldButton>
          <HoldButton
            doneLabel="Opening LinkedIn..."
            backgroundColor="#0A0A0A"
            fillColor="#C8102E"
            textColor="#ffffff"
            fillTextColor="#ffffff"
            size="md"
            radius={2}
            fillDirection="right"
            holdTime={500}
            onTap={() => window.open(content.links.linkedin, '_blank')}
            onHold={() => window.open(content.links.linkedin, '_blank')}
          >
            LinkedIn ↗
          </HoldButton>
          <HoldButton
            doneLabel="Opening X..."
            backgroundColor="#0A0A0A"
            fillColor="#C8102E"
            textColor="#ffffff"
            fillTextColor="#ffffff"
            size="md"
            radius={2}
            fillDirection="right"
            holdTime={500}
            onTap={() => window.open(content.links.x, '_blank')}
            onHold={() => window.open(content.links.x, '_blank')}
          >
            X ↗
          </HoldButton>
          <button
            type="button"
            onClick={copyEmail}
            className="border-[1.5px] border-black bg-white px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-black transition-all duration-150 ease-out active:scale-[0.96] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white"
          >
            {copiedEmail ? 'Email Copied ✓' : 'Copy Email'}
          </button>
        </div>

        <div className="mt-16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-t border-black/15 pt-8">
          <a href="#top" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-black/75 hover:text-[#C8102E] transition-colors">
            Return to Prologue <span aria-hidden="true">↑</span>
          </a>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-black/55">
            © 2026 {content.name} · {content.handle}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function PortfolioApp() {
  useSmoothScroll()
  const contentRef = useRef(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [gameStatus, setGameStatus] = useState('idle')
  const [showTopBtn, setShowTopBtn] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(() => parseCurrentRoute().page === 'about')

  useEffect(() => {
    const syncRoute = () => setAboutOpen(parseCurrentRoute().page === 'about')
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  useEffect(() => {
    if (!aboutOpen) return undefined
    document.title = 'Origin Dossier · Aditya Kumar Singh | Reddirector'
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        window.history.pushState(null, '', `${getAppBasePath()}#about`)
        setAboutOpen(false)
        document.title = 'Aditya Kumar Singh | AI and ML Engineer Portfolio'
      }
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [aboutOpen])

  const openAboutPage = () => {
    window.history.pushState(null, '', `${getAppBasePath()}about`)
    setAboutOpen(true)
  }

  const closeAboutPage = () => {
    window.history.pushState(null, '', `${getAppBasePath()}#about`)
    setAboutOpen(false)
    document.title = 'Aditya Kumar Singh | AI and ML Engineer Portfolio'
    requestAnimationFrame(() => {
      document.getElementById('about')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })
    })
  }

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      } else if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handlePaletteAction = (kind, slug) => {
    if (kind === 'dossier' && slug) {
      window.history.pushState(null, '', `${getAppBasePath()}projects/${slug}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
    } else if (kind === 'about') {
      openAboutPage()
    }
  }

  useEffect(() => {
    const onHintNav = (e) => {
      const gem = e.detail?.gem
      if (!gem) return
      if (gem.route) {
        setAboutOpen(false)
        window.history.pushState(null, '', `${getAppBasePath()}projects/${gem.route}`)
        window.dispatchEvent(new PopStateEvent('popstate'))
        return
      }
      if (gem.selector) {
        setAboutOpen(false)
        if (window.location.pathname !== getAppBasePath()) {
          window.history.pushState(null, '', getAppBasePath())
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
        window.setTimeout(() => {
          document.querySelector(gem.selector)?.scrollIntoView({
            behavior: reduceMotion() ? 'auto' : 'smooth',
            block: 'center',
          })
        }, 120)
      }
    }
    window.addEventListener('reddirector:hint-navigate', onHintNav)
    return () => window.removeEventListener('reddirector:hint-navigate', onHintNav)
  }, [openAboutPage])

  return <div style={{ '--color-accent': content.accent }} className="portfolio-root relative bg-white scroll-pt-24">
    <DraftingCursor />
    <PortfolioGame
      status={gameStatus}
      setStatus={setGameStatus}
      paused={paletteOpen || aboutOpen}
    />
    <div className="pointer-events-none fixed inset-x-0 top-[72px] sm:top-[76px] z-[55]">
      <div className="mx-auto flex max-w-7xl justify-end px-5 sm:px-10 lg:px-16">
        <button
          type="button"
          onClick={() => setGameStatus('rules')}
          aria-label="Play portfolio mini-game"
          className="pointer-events-auto inline-flex h-[26px] w-[88px] sm:h-[30px] sm:w-[110px] items-center justify-center gap-1.5 border-[1.5px] border-[#0A0A0A] bg-[#C8102E] font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-[3px_3px_0_#0A0A0A] transition-transform duration-150 hover:-translate-y-0.5 active:scale-95"
        >
          <svg width="9" height="9" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <polygon points="2,1 11,6 2,11" />
          </svg>
          <span>{gameStatus === 'active' ? 'Playing' : 'Play'}</span>
        </button>
      </div>
    </div>
    <ModernCommandPalette
      isOpen={paletteOpen}
      onClose={() => setPaletteOpen(false)}
      onSelectAction={handlePaletteAction}
    />
    <div className="portfolio-content relative z-10" ref={contentRef}>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header
        shown={true}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenDossier={(slug) => handlePaletteAction('dossier', slug)}
      />
      <main id="main" data-barba="container" data-barba-namespace="portfolio-home"><Hero shown={true} /><Work /><Method /><About onOpenFullAbout={openAboutPage} /><Now /></main>
      <Contact />
      {aboutOpen &&
        createPortal(
          <div className="project-overlay fixed inset-0 z-50 overflow-y-auto bg-white text-[#0A0A0A]" role="dialog" aria-modal="true" aria-label="Full Origin Profile">
            <Suspense fallback={<div className="min-h-screen grid place-items-center font-mono text-xs uppercase tracking-widest text-[#C8102E]">Loading Origin Dossier...</div>}>
              <AboutDossierPage onBackToHome={closeAboutPage} />
            </Suspense>
          </div>,
          document.body,
        )}
      <button
        type="button"
        onClick={() => document.getElementById('top')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })}
        aria-label="Scroll back to top"
        className={`fixed bottom-6 right-6 z-30 hidden sm:inline-flex items-center gap-2 border-[1.5px] border-[#0A0A0A] bg-white/95 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#0A0A0A] shadow-[4px_4px_0px_#C8102E] backdrop-blur-sm transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
          showTopBtn ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <span>Top</span>
        <span className="text-[#C8102E]" aria-hidden="true">↑</span>
      </button>
    </div>
  </div>
}
