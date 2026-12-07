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
  `flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[15px] ${active ? 'bg-ink font-bold text-ground' : 'hover:bg-accent-soft'}`

// The list of all topics: categories, and inside them groups that open and close.
export default function Menu({ activeId, open, onToggle, onNavigate, idPrefix }) {
  return (
    <nav aria-label="Topics" onClick={(e) => e.target.closest('a') && onNavigate?.()}>
      <a href="#home" className={link(!activeId)} aria-current={!activeId ? 'page' : undefined}>
        <Icon name="home" className="size-5" />
        Home
      </a>
      {categories.map((c) => (
        <div key={c.id} className="mt-4">
          <h2 className="border-b border-line-strong px-3 pb-1 font-display text-base font-bold">{c.title}</h2>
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
                      className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm font-bold text-muted hover:bg-accent-soft hover:text-ink"
                    >
                      <Icon name="next" className={`size-3.5 shrink-0 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-90' : ''}`} />
                      <span className="flex-1">{g.title}</span>
                      <span className="text-xs font-normal">{g.lessons.length}</span>
                    </button>
                  </h3>
                )}
                <ul id={listId} hidden={!isOpen} className={g.title ? 'mb-1 ml-5 border-l border-line pl-1' : undefined}>
                  {g.lessons.map((l) => (
                    <li key={l.id}>
                      <a href={`#${l.id}`} className={link(l.id === activeId)} aria-current={l.id === activeId ? 'page' : undefined}>
                        <Icon name={l.icon} className="size-5 shrink-0" />
                        {l.menu ?? l.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
