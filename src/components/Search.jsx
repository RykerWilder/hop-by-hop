import { useId, useMemo, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { search, suggestions } from '../search.js'

function Marked({ parts }) {
  return parts.map((p, i) =>
    p.hit ? (
      <mark key={i} className="bg-transparent font-bold text-ink underline decoration-accent decoration-2 underline-offset-2">
        {p.t}
      </mark>
    ) : (
      <span key={i}>{p.t}</span>
    ),
  )
}

// A search box with a list of results below it (an ARIA combobox).
// variant "side": inside the sidebar, the list opens over the page.
// variant "bar": inside the phone bar, the list is as wide as the bar.
export default function Search({ variant = 'side', onFocus, className = '' }) {
  const uid = useId()
  const listId = `${uid}-results`
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const text = query.trim()
  const results = useMemo(() => search(text), [text])
  const showResults = open && text.length > 0
  const showIdeas = open && text.length === 0
  const current = showResults ? results[active] : undefined

  const go = (result) => {
    setQuery('')
    setOpen(false)
    input.current?.blur()
    const target = `#${result.hash}`
    // Choosing the page you are already on still has to reset it (scene, step, scroll).
    if (window.location.hash === target) window.dispatchEvent(new HashChangeEvent('hashchange'))
    else window.location.hash = target
  }

  const change = (value) => {
    setQuery(value)
    setActive(0)
    setOpen(true)
  }

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return
    const count = results.length
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      if (count) setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + count) % count)
    } else if (e.key === 'Enter') {
      if (showResults && current) {
        e.preventDefault()
        go(current)
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      if (query) setQuery('')
      else {
        setOpen(false)
        input.current?.blur()
      }
    }
  }

  const panel =
    variant === 'bar' ? 'absolute inset-x-2 top-full z-40 mt-1' : 'absolute top-full left-0 z-40 mt-2 w-[min(30rem,calc(100vw-2rem))]'

  return (
    <div
      className={`${variant === 'bar' ? 'min-w-0 flex-1' : 'relative'} ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" />
        <input
          ref={input}
          data-search-input
          type="text"
          role="combobox"
          aria-label="Search topics"
          aria-expanded={showResults || showIdeas}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={current ? `${uid}-option-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder="Search"
          value={query}
          onChange={(e) => change(e.target.value)}
          onFocus={() => {
            setOpen(true)
            onFocus?.()
          }}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-lg border border-line-strong bg-panel pr-10 pl-10 text-base placeholder:text-muted lg:h-10"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('')
              input.current?.focus()
            }}
            className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-ink"
          >
            <Icon name="cross" className="size-4" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-line-strong px-1.5 font-mono text-xs text-muted lg:block" aria-hidden="true">
            /
          </kbd>
        )}
      </div>

      <div role="status" className="sr-only">
        {showResults ? (results.length ? `${results.length} ${results.length === 1 ? 'topic' : 'topics'} found` : 'No topics found') : ''}
      </div>

      {(showResults || showIdeas) && (
        <div className={`${panel} overflow-hidden rounded-xl border border-line-strong bg-panel shadow-xl`} id={listId}>
          {showIdeas && (
            <div className="p-3">
              <p className="text-sm text-muted">Search every lesson, for example:</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        change(s)
                        input.current?.focus()
                      }}
                      className="rounded-full border border-line-strong px-3 py-1 text-sm font-bold hover:border-accent hover:text-accent"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {showResults && results.length > 0 && (
            <>
              <ul role="listbox" aria-label="Search results" className="max-h-[min(26rem,65dvh)] divide-y divide-line overflow-y-auto">
                {results.map((r, i) => (
                  <li
                    key={r.lesson.id}
                    id={`${uid}-option-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseMove={() => i !== active && setActive(i)}
                    onClick={() => go(r)}
                    className={`flex cursor-pointer gap-3 px-3 py-2.5 ${i === active ? 'bg-accent-soft' : ''}`}
                  >
                    <Icon name={r.lesson.icon} className="mt-0.5 size-5 shrink-0 text-muted" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-display font-bold">
                          <Marked parts={r.title} />
                        </span>
                        <span className="text-xs text-muted">{r.lesson.group ?? r.lesson.category}</span>
                      </div>
                      {r.where && <div className="text-xs font-bold text-accent">{r.where}</div>}
                      <p className="text-sm text-muted">
                        <Marked parts={r.parts} />
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="hidden border-t border-line px-3 py-1.5 text-xs text-muted lg:block">Up and down to move, Enter to open, Esc to close</p>
            </>
          )}

          {showResults && results.length === 0 && (
            <p className="p-3 text-sm">
              {text.length < 2 ? 'Keep typing: two letters at least.' : `Nothing found for “${text}”. Try a shorter word, or browse the topics.`}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
