import { useEffect, useRef, useState } from 'react'
import { lessons, startPath } from './lessons/index.js'
import Home from './components/Home.jsx'
import LessonPage from './components/LessonPage.jsx'
import Icon, { Logo } from './components/Icon.jsx'
import Window from './components/Window.jsx'
import Menu, { useOpenGroups } from './components/Menu.jsx'
import Search from './components/Search.jsx'

const readHash = () => window.location.hash.slice(1)
const motionQuery = '(prefers-reduced-motion: reduce)'
const darkQuery = '(prefers-color-scheme: dark)'

// Light "Classic" or dark "Midnight" colours. They follow the system until the button is used.
function useScheme() {
  const [system, setSystem] = useState(() => (window.matchMedia(darkQuery).matches ? 'dark' : 'light'))
  const [chosen, setChosen] = useState(null)

  useEffect(() => {
    const media = window.matchMedia(darkQuery)
    const onChange = (e) => setSystem(e.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (chosen) document.documentElement.dataset.theme = chosen
    else delete document.documentElement.dataset.theme
  }, [chosen])

  const scheme = chosen ?? system
  return [scheme, () => setChosen(scheme === 'dark' ? 'light' : 'dark')]
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])
  return (
    <time dateTime={now.toISOString()} className="font-ui text-[13px] tabular-nums">
      {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

// The bar along the bottom of the screen: home button, the open topic, and the tray.
function Taskbar({ lesson, animate, onAnimate, scheme, onScheme }) {
  return (
    <div className="taskbar fixed inset-x-0 bottom-0 z-40 flex h-[calc(2.75rem+env(safe-area-inset-bottom))] items-center gap-1.5 px-1.5 pb-[env(safe-area-inset-bottom)]">
      <a href="#home" className="btn98 h-8 min-h-0 shrink-0 gap-1.5 px-2 font-bold" title="Home">
        <Logo className="size-4" />
        Hop!<span className="sr-only"> Home</span>
      </a>
      <span className="h-7 w-0 border-l border-shade shadow-[1px_0_0_var(--bevel-hi)]" aria-hidden="true" />
      <div className="btn98 is-down hidden h-8 min-h-0 w-56 min-w-0 justify-start sm:flex" aria-hidden="true">
        {lesson ? <Icon name={lesson.icon} className="size-4 shrink-0" /> : <Logo className="size-4 shrink-0" />}
        <span className="truncate">{lesson ? lesson.name : 'Hop by Hop'}</span>
      </div>
      <div className="bevel-thin ml-auto flex h-8 shrink-0 items-center gap-2.5 px-2">
        <label className="flex items-center gap-1.5 font-ui text-[13px]" htmlFor="motion">
          <input id="motion" type="checkbox" checked={animate} onChange={(e) => onAnimate(e.target.checked)} className="check98" />
          Animations
        </label>
        <button
          type="button"
          aria-pressed={scheme === 'dark'}
          onClick={onScheme}
          title="Dark colours"
          aria-label="Dark colours"
          className="btn98 size-7 min-h-0 p-0"
        >
          <Icon name={scheme === 'dark' ? 'moon' : 'sun'} className="size-4" />
        </button>
        <Clock />
      </div>
    </div>
  )
}

export default function App() {
  // The address is "#topic", "#topic/scene", "#topic/scene/step" or "#topic/section".
  // "n" counts visits, so choosing the same address again still starts the page afresh.
  const [nav, setNav] = useState(() => ({ path: readHash(), n: 0 }))
  const [speed, setSpeed] = useState(1)
  const [animate, setAnimate] = useState(() => !window.matchMedia(motionQuery).matches)
  const [panel, setPanel] = useState(false)
  const [scheme, toggleScheme] = useScheme()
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

  useEffect(() => {
    document.title = lesson ? `${lesson.name} - Hop by Hop` : 'Hop by Hop'
  }, [lesson])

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
    <div className="pb-14 lg:pb-16">
      {/* Phone and tablet: a toolbar with the search and a button that opens the list of topics */}
      <div className="taskbar sticky top-0 z-30 p-1.5 shadow-[inset_0_-1px_var(--bevel-dark),inset_0_-2px_var(--bevel-shade)] lg:hidden">
        <div className="flex gap-1.5">
          <Search variant="bar" onFocus={() => setPanel(false)} />
          <button
            type="button"
            aria-expanded={panel}
            aria-controls="topic-panel"
            onClick={() => setPanel((o) => !o)}
            className={`btn98 h-11 shrink-0 px-3 font-bold ${panel ? 'is-down' : ''}`}
          >
            <Icon name={panel ? 'cross' : 'menu'} className="size-5" />
            Topics
          </button>
        </div>
        {panel && (
          <Window
            id="topic-panel"
            title="Topics"
            icon="tree"
            className="absolute inset-x-1.5 top-full mt-1 max-h-[calc(100dvh-8rem)]"
            bodyClassName="field m-0.5 overflow-y-auto p-1.5"
          >
            <Menu activeId={lesson?.id} open={openGroups} onToggle={toggleGroup} onNavigate={() => setPanel(false)} idPrefix="m" />
          </Window>
        )}
      </div>

      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-5 lg:px-5 lg:pt-5">
        {/* Desktop: an Explorer-like window with the search on top and the tree of topics below */}
        <div className="sticky top-5 z-20 hidden h-[calc(100dvh-5rem)] self-start lg:block">
          <Window title="Topics" icon="tree" controls className="h-full" bodyClassName="flex flex-col gap-2 p-1.5">
            <Search variant="side" className="shrink-0" />
            <div ref={sidebar} className="field min-h-0 flex-1 overflow-y-auto p-1.5">
              <Menu activeId={lesson?.id} open={openGroups} onToggle={toggleGroup} idPrefix="d" />
            </div>
          </Window>
        </div>

        <Window
          as="main"
          title={lesson ? `${lesson.name} - Hop by Hop` : 'Hop by Hop - How networks talk'}
          icon={lesson?.icon ?? 'globe'}
          controls
          closeHref={lesson ? '#home' : undefined}
          closeLabel="Close this topic and go home"
          className="mx-1.5 my-2 min-w-0 lg:m-0"
          bodyClassName="px-3 pt-5 pb-6 sm:px-6"
          status={
            <>
              <span className="min-w-0 flex-1 truncate">
                {lesson ? `${lesson.category} › ${lesson.group}` : `${lessons.length} topics, ${startPath.length} on the beginner path`}
              </span>
              <span className="hidden shrink-0 sm:block">
                {lesson?.path ? `Beginner path ${lesson.path}/${startPath.length}` : 'Press / to search'}
              </span>
            </>
          }
        >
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
        </Window>
      </div>

      <Taskbar lesson={lesson} animate={animate} onAnimate={setAnimate} scheme={scheme} onScheme={toggleScheme} />
    </div>
  )
}
