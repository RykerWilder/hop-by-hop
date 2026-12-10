import { useEffect, useState } from 'react'
import { categories, lessons } from '../lessons/index.js'
import Icon from './Icon.jsx'

const keyOf = (categoryId, group) => `${categoryId}/${group ?? ''}`

// Which groups of the menu are open. The group of the topic you are reading always is.
export function useOpenGroups(activeId) {
  const [open, setOpen] = useState(() => new Set())

  useEffect(() => {
    const lesson = lessons.find((l) => l.id === activeId)
    if (!lesson?.group) return
    const key = keyOf(lesson.categoryId, lesson.group)
    setOpen((prev) => (prev.has(key) ? prev : new Set(prev).add(key)))
  }, [activeId])

  const toggle = (key) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (!next.delete(key)) next.add(key)
      return next
    })

  return [open, toggle]
}

const link = (active) =>
  `flex items-center gap-2 px-1.5 py-1.5 font-ui text-[14px] leading-tight ${
    active ? 'bg-select font-bold text-select-ink' : 'hover:bg-accent-soft hover:underline'
  }`

// The [+] and [-] boxes of a tree view.
function Expander({ open }) {
  return (
    <span className="grid size-[11px] shrink-0 place-items-center border border-line-strong bg-field text-ink" aria-hidden="true">
      <svg viewBox="0 0 7 7" width="7" height="7" shapeRendering="crispEdges" fill="currentColor">
        <path d={open ? 'M1 3h5v1H1z' : 'M1 3h5v1H1zM3 1h1v5H3z'} />
      </svg>
    </span>
  )
}

// The list of all topics as a tree: categories, and inside them groups that open and close.
export default function Menu({ activeId, open, onToggle, onNavigate, idPrefix }) {
  return (
    <nav aria-label="Topics" onClick={(e) => e.target.closest('a') && onNavigate?.()}>
      <a href="#home" className={link(!activeId)} aria-current={!activeId ? 'page' : undefined}>
        <Icon name="home" className="size-[18px] shrink-0" />
        Home
      </a>
      {categories.map((c) => (
        <div key={c.id} className="mt-2.5">
          <h2 className="flex items-center gap-1.5 px-1.5 py-1 font-ui text-[14px] font-bold leading-tight">
            <Icon name="folder" className="size-[18px] shrink-0 fill-[#f5c542] text-ink" />
            {c.title}
          </h2>
          <div className="ml-[13px] border-l border-dotted border-line-strong pl-1">
            {c.groups.map((g) => {
              const key = keyOf(c.id, g.title)
              const isOpen = !g.title || open.has(key)
              const listId = `${idPrefix}-${key.replace(/\W+/g, '-')}`
              return (
                <div key={key}>
                  {g.title && (
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={listId}
                        onClick={() => onToggle(key)}
                        className="flex w-full items-center gap-1.5 px-1 py-1.5 text-left font-ui text-[13px] font-bold text-muted hover:bg-accent-soft hover:text-ink"
                      >
                        <Expander open={isOpen} />
                        <span className="flex-1">{g.title}</span>
                        <span className="font-term text-[15px] font-normal leading-none">{String(g.lessons.length).padStart(2, '0')}</span>
                      </button>
                    </h3>
                  )}
                  <ul id={listId} hidden={!isOpen} className={g.title ? 'mb-1 ml-[6px] border-l border-dotted border-line-strong pl-1.5' : undefined}>
                    {g.lessons.map((l) => (
                      <li key={l.id}>
                        <a href={`#${l.id}`} className={link(l.id === activeId)} aria-current={l.id === activeId ? 'page' : undefined}>
                          <Icon name={l.icon} className="size-[18px] shrink-0" />
                          {l.menu ?? l.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}
