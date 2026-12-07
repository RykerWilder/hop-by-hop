import { useState } from 'react'
import Player from './Player.jsx'
import FirewallPlayground from './FirewallPlayground.jsx'
import Icon from './Icon.jsx'
import { startPath } from '../lessons/index.js'

// part: the scene to open, or a section to scroll to. step: the step to start from (1 = first).
export default function LessonPage({ lesson, part, step, previous, next, animate, speed, onSpeed }) {
  const tabs = [
    ...lesson.scenes.map((s) => ({ id: s.id, label: s.label })),
    ...(lesson.playground ? [{ id: 'playground', label: lesson.playgroundLabel ?? 'Try it yourself' }] : []),
  ]
  const [tab, setTab] = useState(tabs.some((t) => t.id === part) ? part : tabs[0].id)
  // A link that points at a step is used once: later visits to that scene start from the beginning.
  const [deep, setDeep] = useState(step && part ? { scene: part, step: step - 1 } : null)
  const scene = lesson.scenes.find((s) => s.id === tab)
  const afterThis = startPath[lesson.path] // the path is numbered from 1, so this is the next one

  return (
    <article className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-extrabold text-balance sm:text-4xl">{lesson.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {lesson.full}. Category: {lesson.category.toLowerCase()}
          {lesson.group ? `, ${lesson.group.toLowerCase()}` : ''}.
        </p>
        <p className="mt-3 max-w-[65ch] text-lg">{lesson.analogy}</p>
        {lesson.path && (
          <p className="mt-3 text-sm text-muted">
            <strong className="text-ink">
              Beginner path: step {lesson.path} of {startPath.length}.
            </strong>{' '}
            {afterThis ? (
              <>
                Next on the path:{' '}
                <a href={`#${afterThis.id}`} className="font-bold text-accent underline underline-offset-2">
                  {afterThis.menu ?? afterThis.name}
                </a>
                .
              </>
            ) : (
              'This is the last one.'
            )}
          </p>
        )}
      </header>

      <div id="sec-player" className="scroll-mt-16 lg:scroll-mt-4">
        {tabs.length > 1 && (
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Choose what to see">
            {tabs.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={tab === x.id}
                onClick={() => {
                  setTab(x.id)
                  setDeep(null)
                }}
                className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${
                  tab === x.id ? 'border-ink bg-ink text-ground' : 'border-line-strong bg-panel hover:border-ink'
                }`}
              >
                {x.label}
              </button>
            ))}
          </div>
        )}
        {scene ? (
          <Player key={scene.id} scene={scene} animate={animate} speed={speed} onSpeed={onSpeed} initialStep={deep?.scene === scene.id ? deep.step : 0} />
        ) : (
          <FirewallPlayground animate={animate} speed={speed} />
        )}
      </div>

      {[].concat(lesson.compare ?? []).map((compare, n) => (
        <section key={compare.title} id={`sec-compare-${n}`} className="scroll-mt-16 lg:scroll-mt-4">
          <h2 className="font-display text-2xl font-bold">{compare.title}</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-panel">
            <table className="w-full text-left text-[13px] leading-snug sm:text-sm">
              <thead>
                <tr className="border-b-2 border-line-strong">
                  {compare.columns.map((c, i) => (
                    <th key={i} className="px-1.5 py-2 align-bottom font-bold sm:p-3">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compare.rows.map(([head, ...cells]) => (
                  <tr key={head} className="border-b border-line last:border-0">
                    <th scope="row" className="px-1.5 py-2 align-top font-normal text-muted sm:p-3">
                      {head}
                    </th>
                    {cells.map((c, i) => (
                      <td key={i} className="px-1.5 py-2 align-top sm:p-3">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <div className="grid items-start gap-6 border-t border-line pt-6 lg:grid-cols-2">
        <section id="sec-remember" className="scroll-mt-16 lg:scroll-mt-4">
          <h2 className="font-display text-2xl font-bold">Key points</h2>
          <ul className="mt-3 space-y-2">
            {lesson.remember.map((r) => (
              <li key={r} className="flex gap-2">
                <Icon name="check" className="mt-1 size-4 shrink-0 text-res" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
          <div id="sec-warning" className="mt-4 flex scroll-mt-16 gap-3 rounded-xl border-2 border-bcast p-4 lg:scroll-mt-4">
            <Icon name="intruder" className="mt-0.5 size-6 shrink-0 text-bcast" />
            <p className="text-[15px]">
              <strong>Watch out. </strong>
              {lesson.warning}
            </p>
          </div>
        </section>

        <section id="sec-facts" className="scroll-mt-16 lg:scroll-mt-4">
          <h2 className="font-display text-2xl font-bold">Quick facts</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {lesson.facts.map(([k, v]) => (
              <div key={k} className="grid gap-x-4 py-2 sm:grid-cols-[11rem_1fr]">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="text-[15px] break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <nav className="flex flex-wrap justify-between gap-3 border-t border-line pt-6" aria-label="Previous and next topic">
        {previous ? (
          <a href={`#${previous.id}`} className="inline-flex items-center gap-1 rounded-lg border border-line-strong px-4 py-2 font-bold hover:border-accent hover:text-accent">
            <Icon name="prev" className="size-4" />
            {previous.menu ?? previous.name}
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a href={`#${next.id}`} className="inline-flex items-center gap-1 rounded-lg bg-accent px-4 py-2 font-bold text-on-kind hover:brightness-110">
            Next: {next.menu ?? next.name}
            <Icon name="next" className="size-4" />
          </a>
        ) : (
          <a href="#home" className="rounded-lg bg-accent px-4 py-2 font-bold text-on-kind hover:brightness-110">
            Back to home
          </a>
        )}
      </nav>
    </article>
  )
}
