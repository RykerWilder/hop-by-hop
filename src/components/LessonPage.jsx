import { useState } from 'react'
import Player from './Player.jsx'
import FirewallPlayground from './FirewallPlayground.jsx'
import Icon from './Icon.jsx'
import Window from './Window.jsx'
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
    <article className="space-y-7">
      <header>
        <div className="flex items-center gap-3.5">
          <span className="bevel-out grid size-14 shrink-0 place-items-center bg-face sm:size-16" aria-hidden="true">
            <Icon name={lesson.icon} className="size-8 sm:size-9" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-[2rem] leading-none text-balance sm:text-[2.5rem]">{lesson.name}</h1>
            <p className="mt-1.5 font-ui text-[13px] text-muted">
              {lesson.full}. Category: {lesson.category.toLowerCase()}
              {lesson.group ? `, ${lesson.group.toLowerCase()}` : ''}.
            </p>
          </div>
        </div>
        <p className="mt-4 max-w-[65ch] text-[17px]">{lesson.analogy}</p>
        {lesson.path && (
          <p className="tip mt-4 flex max-w-[65ch] gap-2.5 px-3 py-2 text-[14px]">
            <Icon name="info" className="mt-0.5 size-5 shrink-0" />
            <span>
              <strong>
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
            </span>
          </p>
        )}
      </header>

      <div id="sec-player" className="scroll-mt-16 lg:scroll-mt-4">
        {tabs.length > 1 && (
          <div className="flex flex-wrap items-end pl-1" role="group" aria-label="Choose what to see">
            {tabs.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={tab === x.id}
                onClick={() => {
                  setTab(x.id)
                  setDeep(null)
                }}
                className="tab98"
              >
                {x.label}
              </button>
            ))}
          </div>
        )}
        <div className="tabsheet p-2 sm:p-3">
          {scene ? (
            <Player key={scene.id} scene={scene} animate={animate} speed={speed} onSpeed={onSpeed} initialStep={deep?.scene === scene.id ? deep.step : 0} />
          ) : (
            <FirewallPlayground animate={animate} speed={speed} />
          )}
        </div>
      </div>

      {[].concat(lesson.compare ?? []).map((compare, n) => (
        <section key={compare.title} id={`sec-compare-${n}`} className="scroll-mt-16 lg:scroll-mt-4">
          <h2 className="flex items-center gap-2 font-display text-[1.5rem] leading-tight">
            <Icon name="logs" className="size-6 shrink-0" />
            {compare.title}
          </h2>
          <div className="field mt-3 overflow-x-auto p-0.5">
            <table className="w-full text-left text-[13px] leading-snug sm:text-sm">
              <thead>
                <tr>
                  {compare.columns.map((c, i) => (
                    <th key={i} className="lv-head px-1.5 py-1.5 align-bottom sm:px-3">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="greenbar">
                {compare.rows.map(([head, ...cells]) => (
                  <tr key={head}>
                    <th scope="row" className="px-1.5 py-2 align-top font-ui font-bold text-muted sm:p-3">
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

      <div className="grid items-start gap-x-6 gap-y-7 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <section id="sec-remember" aria-labelledby="h-remember" className="groupbox scroll-mt-20 lg:scroll-mt-8">
            <h2 id="h-remember" className="groupbox-title">
              Key points
            </h2>
            <ul className="space-y-2.5">
              {lesson.remember.map((r) => (
                <li key={r} className="flex gap-2.5">
                  <span className="check98 is-on mt-1 [--ink:var(--res)]" aria-hidden="true" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </section>
          <Window
            id="sec-warning"
            role="note"
            aria-label="Watch out"
            title="Watch out!"
            icon="intruder"
            tone="bcast"
            className="scroll-mt-16 lg:scroll-mt-4"
            bodyClassName="flex gap-3 p-3"
          >
            <Icon name="intruder" className="size-9 shrink-0 text-bcast" />
            <p className="text-[14px]">{lesson.warning}</p>
          </Window>
        </div>

        <section id="sec-facts" aria-labelledby="h-facts" className="groupbox scroll-mt-20 lg:scroll-mt-8">
          <h2 id="h-facts" className="groupbox-title">
            Quick facts
          </h2>
          <dl className="field divide-y divide-dotted divide-line p-1">
            {lesson.facts.map(([k, v]) => (
              <div key={k} className="grid gap-x-4 px-2 py-2 sm:grid-cols-[10rem_1fr]">
                <dt className="font-ui text-[13px] font-bold text-muted">{k}</dt>
                <dd className="text-[14px] break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <nav className="etched-top flex flex-wrap justify-between gap-3 pt-5" aria-label="Previous and next topic">
        {previous ? (
          <a href={`#${previous.id}`} className="btn98 px-4">
            <Icon name="prev" className="size-4" />
            {previous.menu ?? previous.name}
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a href={`#${next.id}`} className="btn98 btn98-default px-4">
            Next: {next.menu ?? next.name}
            <Icon name="next" className="size-4" />
          </a>
        ) : (
          <a href="#home" className="btn98 btn98-default px-4">
            Back to home
          </a>
        )}
      </nav>
    </article>
  )
}
