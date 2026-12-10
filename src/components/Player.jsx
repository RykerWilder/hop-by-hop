import { useCallback, useEffect, useState } from 'react'
import Stage from './Stage.jsx'
import Envelope from './Envelope.jsx'
import DataTable from './DataTable.jsx'
import Icon from './Icon.jsx'
import { stepDuration, useTimeline } from '../hooks/useTimeline.js'

const button = 'btn98 h-10 px-3'
const pad = (n) => String(n).padStart(2, '0')

// Plays a "scene": a sequence of steps with animated envelopes.
export default function Player({ scene, animate, speed, onSpeed, initialStep = 0 }) {
  const { steps } = scene
  const [index, setIndex] = useState(() => Math.max(0, Math.min(steps.length - 1, initialStep)))
  const [replay, setReplay] = useState(0)
  const [playing, setPlaying] = useState(false)

  const step = steps[index]
  const packets = step.packets ?? []
  const duration = stepDuration(packets)
  const t = useTimeline({ runKey: `${index}:${replay}`, duration, speed, animate })
  const done = t >= duration
  const last = steps.length - 1

  const goTo = useCallback((i) => setIndex(Math.max(0, Math.min(last, i))), [last])

  // Autoplay: when the animation ends, leave time to read.
  useEffect(() => {
    if (!playing || !done) return
    if (index === last) {
      setPlaying(false)
      return
    }
    const wait = (2200 + step.text.length * 30) / speed
    const timer = setTimeout(() => goTo(index + 1), wait)
    return () => clearTimeout(timer)
  }, [playing, done, index, last, speed, step, goTo])

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, select, textarea')) return
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      setPlaying(false)
      goTo(index + (e.key === 'ArrowRight' ? 1 : -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, goTo])

  const togglePlay = () => {
    if (playing) return setPlaying(false)
    if (index === last) setIndex(0)
    else if (done) goTo(index + 1)
    setPlaying(true)
  }

  const manual = (i) => {
    setPlaying(false)
    goTo(i)
  }

  // Accumulated state: what happened in earlier steps, plus the current one once it is over.
  const reached = steps.slice(0, done ? index + 1 : index)
  const subs = Object.assign({}, ...reached.map((s) => s.set ?? {}))
  const oldRows = reached.flatMap((s) => s.rows ?? [])
  const table = scene.table
  const rows = table?.initialRows ?? oldRows
  const highlight = table?.initialRows
    ? done && step.activeRow !== undefined
      ? [step.activeRow]
      : []
    : done && step.rows
      ? step.rows.map((_, i) => rows.length - step.rows.length + i)
      : []

  return (
    <div className="space-y-3">
      <Stage
        nodes={scene.nodes}
        links={scene.links}
        zones={scene.zones}
        packets={packets}
        marks={step.marks}
        subs={subs}
        t={t}
        duration={duration}
        label={`${step.title}. ${step.text}`}
      />

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={button} onClick={() => manual(index - 1)} disabled={index === 0}>
          <Icon name="prev" className="size-4" />
          Back
        </button>
        <button type="button" className={button} onClick={() => manual(index + 1)} disabled={index === last}>
          Next
          <Icon name="next" className="size-4" />
        </button>
        <button type="button" className="btn98 btn98-default h-10 px-4" onClick={togglePlay}>
          <Icon name={playing ? 'pause' : 'play'} className="size-4" />
          {playing ? 'Pause' : 'Play all'}
        </button>
        <button
          type="button"
          className={button}
          onClick={() => setReplay((r) => r + 1)}
          disabled={duration === 0 || !animate}
          aria-label="Replay this step"
          title="Replay this step"
        >
          <Icon name="replay" className="size-4" />
        </button>
        <label className="ml-auto flex items-center gap-2 font-ui text-sm" htmlFor="speed">
          Speed
          <span className="select98 h-10 w-28">
            <select id="speed" value={speed} onChange={(e) => onSpeed(Number(e.target.value))}>
              <option value={0.5}>Slow</option>
              <option value={1}>Normal</option>
              <option value={1.8}>Fast</option>
            </select>
          </span>
        </label>
      </div>

      <div className="field flex h-8 gap-[2px] p-[3px]" role="group" aria-label="Steps">
        {steps.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => manual(i)}
            aria-label={`Step ${i + 1}: ${s.title}`}
            aria-current={i === index ? 'step' : undefined}
            className="group min-w-0 flex-1 focus-visible:outline-offset-0"
          >
            <span className={`chunk ${i <= index ? '' : 'opacity-0 group-hover:opacity-30'}`} />
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div aria-live="polite" className="min-h-36">
            <p className="lcd inline-block px-2 text-[19px] leading-[24px]" aria-hidden="true">
              STEP {pad(index + 1)}/{pad(steps.length)}
            </p>
            <p className="sr-only">
              Step {index + 1} of {steps.length}
            </p>
            <h2 className="mt-2 font-ui text-[1.25rem] leading-snug font-bold text-balance">{step.title}</h2>
            <p className="mt-2">{step.text}</p>
          </div>
          {table && <DataTable title={table.title} columns={table.columns} rows={rows} empty={table.empty} highlight={highlight} />}
        </div>
        <Envelope envelope={step.envelope} kind={packets[0]?.blocked ? 'block' : packets[0]?.kind} />
      </div>
    </div>
  )
}
