import { useEffect, useState } from 'react'
import Stage from './Stage.jsx'
import Icon from './Icon.jsx'
import { kinds } from './kinds.js'
import { categories, startPath } from '../lessons/index.js'
import { stepDuration, useTimeline } from '../hooks/useTimeline.js'

const nodes = [
  { id: 'pc', icon: 'laptop', label: 'Your PC', x: 15, y: 55 },
  { id: 'rt', icon: 'router', label: 'Router', x: 50, y: 55 },
  { id: 'web', icon: 'server', label: 'Website', x: 85, y: 55 },
]
const links = [['pc', 'rt'], ['rt', 'web']]
const packets = [
  { path: ['pc', 'rt', 'web'], kind: 'req', label: 'Request' },
  { path: ['web', 'rt', 'pc'], kind: 'res', label: 'Response', at: 2.4 },
]

function Demo({ animate }) {
  const [round, setRound] = useState(0)
  const duration = stepDuration(packets)
  const t = useTimeline({ runKey: round, duration, animate })
  const done = t >= duration

  useEffect(() => {
    if (!animate || !done) return
    const timer = setTimeout(() => setRound((r) => r + 1), 1400)
    return () => clearTimeout(timer)
  }, [animate, done])

  return (
    <Stage nodes={nodes} links={links} packets={packets} t={t} duration={duration} label="A request goes from the PC to the website and the response comes back" className="h-52" />
  )
}

export default function Home({ animate }) {
  return (
    <div className="space-y-10">
      <header className="grid items-center gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-balance sm:text-5xl">Hop by Hop</h1>
          <p className="mt-1 font-display text-2xl font-bold text-accent">How networks talk</p>
          <p className="mt-3 max-w-[52ch] text-lg">
            Devices pass messages along one hop at a time, a bit like envelopes sent by post. Here you watch each one travel and look inside it.
          </p>
        </div>
        <Demo animate={animate} />
      </header>

      <section aria-labelledby="start-here">
        <h2 id="start-here" className="font-display text-2xl font-bold">
          New to networking? Start here
        </h2>
        <p className="mt-2 max-w-[65ch] text-muted">
          These {startPath.length} topics build on each other, from addresses to security. Follow them in order, or jump to what you need.
        </p>
        <ol className="mt-4 flex flex-wrap gap-2">
          {startPath.map((l, i) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-panel py-1 pr-3 pl-1 text-sm font-bold hover:border-accent hover:text-accent"
              >
                <span className="grid size-6 place-items-center rounded-full bg-ink text-xs text-ground">{i + 1}</span>
                {l.menu ?? l.name}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-x-6">
        {categories.map((c) => {
          // A category with many groups takes the full width; the others share a row.
          const wide = c.groups.length >= 3
          return (
            <section key={c.id} aria-labelledby={`cat-${c.id}`} className={wide ? 'md:col-span-2' : undefined}>
              <h2 id={`cat-${c.id}`} className="border-b-2 border-ink pb-1 font-display text-2xl font-bold">
                {c.title}
              </h2>
              <p className="mt-2 text-[15px] text-muted">{c.description}</p>
              <div className={wide ? 'mt-4 grid items-start gap-x-6 gap-y-6 sm:grid-cols-2 xl:grid-cols-3' : 'mt-4 space-y-6'}>
                {c.groups.map((g) => (
                  <div key={g.title ?? c.id}>
                    {g.title && <h3 className="border-b border-line-strong pb-1 font-display text-base font-bold">{g.title}</h3>}
                    <ul>
                      {g.lessons.map((l) => (
                        <li key={l.id} className="border-b border-line">
                          <a href={`#${l.id}`} className="group flex gap-3 py-3">
                            <Icon name={l.icon} className="mt-0.5 size-6 shrink-0 text-muted group-hover:text-accent" />
                            <span className="min-w-0">
                              <span className="block font-display text-lg font-bold group-hover:text-accent">{l.menu ?? l.name}</span>
                              <span className="block text-sm text-muted">{l.short}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <section>
        <h2 className="font-display text-2xl font-bold">How to read the animations</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
          {Object.entries(kinds).map(([id, k]) => (
            <li key={id} className="flex items-center gap-2">
              <span className={`grid h-6 w-9 place-items-center rounded-md text-on-kind ${k.bg}`}>
                <Icon name={id === 'block' ? 'cross' : 'mail'} className="size-4" />
              </span>
              {k.label}
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-[65ch] text-muted">
          Use Next and Back (or the arrow keys) to go at your own pace. Names, IP addresses and MAC addresses are made up. Press / to search from anywhere.
        </p>
      </section>
    </div>
  )
}
