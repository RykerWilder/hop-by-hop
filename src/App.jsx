import { useEffect, useRef, useState } from 'react'
import { lessons } from './lessons/index.js'
import Home from './components/Home.jsx'
import LessonPage from './components/LessonPage.jsx'
import Icon from './components/Icon.jsx'
import Menu, { useOpenGroups } from './components/Menu.jsx'
import Search from './components/Search.jsx'

const readHash = () => window.location.hash.slice(1)
const motionQuery = '(prefers-reduced-motion: reduce)'

function MotionToggle({ id, animate, onChange, className }) {
  return (
    <label className={`items-center gap-2 text-sm text-muted ${className}`} htmlFor={id}>
      <input id={id} type="checkbox" checked={animate} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-accent" />
      Animations
    </label>
  )
}

export default function App() {
  // The address is "#topic", "#topic/scene", "#topic/scene/step" or "#topic/section".
  // "n" counts visits, so choosing the same address again still starts the page afresh.
  const [nav, setNav] = useState(() => ({ path: readHash(), n: 0 }))
  const [speed, setSpeed] = useState(1)
  const [animate, setAnimate] = useState(() => !window.matchMedia(motionQuery).matches)
  const [panel, setPanel] = useState(false)
  const sidebar = useRef(null)

  const [lessonId, part, stepNo] = nav.path.split('/')
  const index = lessons.findIndex((l) => l.id === lessonId)
  const lesson = lessons[index]
  const [openGroups, toggleGroup] = useOpenGroups(lesson?.id)

  useEffect(() => {
    const onHash = () => {
      setNav((prev) => ({ path: readHash(), n: prev.n + 1 }))
      setPanel(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // A link from the search can point inside a page: the animation or a section further down.
  useEffect(() => {
    if (!lesson || !part) return
    const target = lesson.scenes.some((s) => s.id === part) ? 'player' : part
    document.getElementById(`sec-${target}`)?.scrollIntoView()
  }, [nav, lesson, part])

  // The menu is long: keep the current topic in view, scrolling the menu only.
  useEffect(() => {
    const box = sidebar.current
    const current = box?.querySelector('[aria-current="page"]')
    if (!current || current.offsetParent === null) return
    const a = current.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - b.height / 2
  }, [nav, openGroups])

  // "/" or Ctrl/Cmd+K jump to the search box that is on screen.
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]')
      const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing
      const palette = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'
      if (!slash && !palette) return
      const box = [...document.querySelectorAll('[data-search-input]')].find((el) => el.offsetParent !== null)
      if (!box) return
      e.preventDefault()
      box.focus()
      box.select()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!panel) return
    const onKey = (e) => e.key === 'Escape' && setPanel(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panel])

  return (
    <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:px-6">
      {/* Phone and tablet: search, plus a button that opens the list of topics */}
      <div className="sticky top-0 z-30 border-b border-line bg-ground p-2 lg:hidden">
        <div className="flex gap-2">
          <a href="#home" className="grid size-11 shrink-0 place-items-center rounded-lg border border-line-strong bg-panel" aria-label="Home">
            <Icon name="home" className="size-5" />
          </a>
          <Search variant="bar" onFocus={() => setPanel(false)} />
          <button
            type="button"
            aria-expanded={panel}
            aria-controls="topic-panel"
            onClick={() => setPanel((o) => !o)}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-line-strong bg-panel px-3 font-bold"
          >
            <Icon name={panel ? 'cross' : 'menu'} className="size-5" />
            Topics
          </button>
        </div>
        {panel && (
          <div id="topic-panel" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line-strong bg-ground p-3 shadow-xl">
            <Menu activeId={lesson?.id} open={openGroups} onToggle={toggleGroup} onNavigate={() => setPanel(false)} idPrefix="m" />
          </div>
        )}
      </div>

      {/* Desktop: search on top, the menu in the middle, the animation switch at the bottom */}
      <div className="sticky top-0 hidden h-dvh flex-col self-start py-6 lg:flex">
        <Search variant="side" className="shrink-0 pb-3" />
        <div ref={sidebar} className="min-h-0 flex-1 overflow-y-auto">
          <Menu activeId={lesson?.id} open={openGroups} onToggle={toggleGroup} idPrefix="d" />
        </div>
        <MotionToggle id="motion-side" animate={animate} onChange={setAnimate} className="flex shrink-0 border-t border-line px-3 pt-3" />
      </div>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-0">
        {lesson ? (
          <LessonPage
            key={nav.n}
            lesson={lesson}
            part={part}
            step={Number(stepNo) || 0}
            previous={lessons[index - 1]}
            next={lessons[index + 1]}
            animate={animate}
            speed={speed}
            onSpeed={setSpeed}
          />
        ) : (
          <Home animate={animate} />
        )}
        <MotionToggle id="motion-bottom" animate={animate} onChange={setAnimate} className="mt-8 flex lg:hidden" />
      </main>
    </div>
  )
}
