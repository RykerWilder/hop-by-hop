import { useEffect, useState } from 'react'
import Stage from './Stage.jsx'
import Icon from './Icon.jsx'
import Window from './Window.jsx'
import { kinds } from './kinds.js'
import { categories, lessons, startPath } from '../lessons/index.js'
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

const totalSteps = lessons.reduce((sum, l) => sum + l.scenes.reduce((n, s) => n + s.steps.length, 0), 0)

// 88x31 buttons, as found at the bottom of every home page of the time. All of them are true.
const badges = [
  { left: 'Any', right: 'browser', a: 'bg-[#000080] text-white', b: 'bg-[#c0c0c0] text-black' },
  { left: 'Y2K', right: 'ready', a: 'bg-black text-[#39ff14]', b: 'bg-[#39ff14] text-black' },
  { left: 'No', right: 'cookies', a: 'bg-[#ffcc00] text-black', b: 'bg-[#7a3b10] text-white' },
  { left: 'No', right: 'trackers', a: 'bg-[#cc0000] text-white', b: 'bg-white text-black' },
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

// An LED ticker. When animations are off, the same text simply stands still.
function Ticker({ animate, items }) {
  const text = items.join('   ***   ')
  return (
    <div className="lcd marquee overflow-hidden py-2 text-[22px] leading-none">
      {animate ? (
        <div className="marquee-track">
          <span className="pr-16 pl-4 whitespace-nowrap">{text}</span>
          <span className="pr-16 pl-4 whitespace-nowrap" aria-hidden="true">
            {text}
          </span>
        </div>
      ) : (
        <p className="px-3">{text}</p>
      )}
    </div>
  )
}

export default function Home({ animate }) {
  const news = [
    `${lessons.length} topics in ${categories.length} categories`,
    `A ${startPath.length}-step path for beginners`,
    `${totalSteps} animated steps`,
    'Press / to search from anywhere',
    'Use the arrow keys to step through a lesson',
    'Names and addresses are made up',
  ]

  return (
    <div className="space-y-8">
      <header className="grid items-start gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="banner bevel-in px-5 pt-7 pb-5 sm:px-7">
            <h1 className="wordart text-[3.25rem] sm:text-[4.25rem]">Hop by Hop</h1>
            <p className="mt-5 font-term text-[27px] leading-none text-[#8fe8ff]">
              <span aria-hidden="true">C:\&gt; </span>How networks talk
              <span className={animate ? 'blink' : undefined} aria-hidden="true">
                _
              </span>
            </p>
          </div>
          <p className="mt-4 max-w-[52ch] text-[17px]">
            Devices pass messages along one hop at a time, a bit like envelopes sent by post. Here you watch each one travel and look inside it.
          </p>
        </div>
        <Window title="demo.exe" icon="ping" controls bodyClassName="p-1.5">
          <Demo animate={animate} />
        </Window>
      </header>

      <Ticker animate={animate} items={news} />

      <section aria-labelledby="start-here" className="groupbox">
        <h2 id="start-here" className="groupbox-title">
          New to networking? Start here
        </h2>
        <p className="max-w-[65ch] text-muted">
          These {startPath.length} topics build on each other, from addresses to security. Follow them in order, or jump to what you need.
        </p>
        <ol className="mt-3 flex flex-wrap gap-2">
          {startPath.map((l, i) => (
            <li key={l.id}>
              <a href={`#${l.id}`} className="btn98 min-h-9 gap-2 pr-3 pl-1.5 font-bold">
                <span className="lcd grid h-6 w-7 place-items-center text-[19px] leading-none">{String(i + 1).padStart(2, '0')}</span>
                {l.menu ?? l.name}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {categories.map((c) => {
          // A category with many groups takes the full width; the others share a row.
          const wide = c.groups.length >= 3
          return (
            <Window
              key={c.id}
              as="section"
              aria-labelledby={`cat-${c.id}`}
              title={c.title}
              titleAs="h2"
              titleId={`cat-${c.id}`}
              icon="folder"
              controls
              className={wide ? 'md:col-span-2' : undefined}
              bodyClassName="p-3 sm:p-4"
            >
              <p className="text-[14px] text-muted">{c.description}</p>
              <div className={wide ? 'mt-4 grid items-start gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3' : 'mt-4 space-y-5'}>
                {c.groups.map((g) => (
                  <div key={g.title ?? c.id}>
                    {g.title && (
                      <h3 className="flex items-center gap-1.5 border-b border-shade pb-1 font-ui text-[14px] font-bold shadow-[0_1px_0_var(--bevel-hi)]">
                        <Icon name="folder" className="size-[18px] shrink-0 fill-[#f5c542] text-ink" />
                        {g.title}
                      </h3>
                    )}
                    <ul className="field mt-2 p-1">
                      {g.lessons.map((l) => (
                        <li key={l.id}>
                          <a href={`#${l.id}`} className="group flex gap-2.5 px-2 py-2 hover:bg-select hover:text-select-ink">
                            <Icon name={l.icon} className="mt-0.5 size-6 shrink-0" />
                            <span className="min-w-0">
                              <span className="block font-ui text-[15px] leading-tight font-bold">{l.menu ?? l.name}</span>
                              <span className="block text-[13px] leading-snug text-muted group-hover:text-select-ink">{l.short}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Window>
          )
        })}
      </div>

      <section aria-labelledby="legend" className="groupbox">
        <h2 id="legend" className="groupbox-title">
          How to read the animations
        </h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {Object.entries(kinds).map(([id, k]) => (
            <li key={id} className="flex items-center gap-2 font-ui text-[14px]">
              <span className={`pixel-shadow grid h-6 w-9 place-items-center border border-black text-on-kind ${k.bg}`}>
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

      <footer className="etched-top flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-5">
        <p className="flex items-center gap-2.5 font-ui text-[14px]">
          Animated steps
          <span className="lcd inline-flex p-[3px] text-[24px] leading-[28px]" aria-hidden="true">
            {String(totalSteps)
              .padStart(6, '0')
              .split('')
              .map((d, i) => (
                <span key={i} className="digit">
                  {d}
                </span>
              ))}
          </span>
          <span className="sr-only">{totalSteps}</span>
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Badges">
          {badges.map((b) => (
            <li key={b.right} className="badge88 pixel-shadow">
              <span className={`w-[34%] ${b.a}`}>{b.left}</span>
              <span className={`flex-1 ${b.b}`}>{b.right}</span>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
