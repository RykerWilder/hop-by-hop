import { kinds } from './kinds.js'

// The "opened envelope": what is written in the message of the current step.
export default function Envelope({ envelope, kind }) {
  if (!envelope) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong p-4 text-sm text-muted">
        No envelope is sent in this step.
      </div>
    )
  }
  const { title = 'Inside the envelope', from, to, fields = [], message, lines } = envelope
  const style = kinds[kind] ?? kinds.req

  return (
    <div className={`relative overflow-hidden rounded-xl border-2 bg-panel ${style.border}`}>
      <div className={`envelope-flap h-7 opacity-20 ${style.bg}`} aria-hidden="true" />
      <div className="-mt-3 space-y-3 px-4 pb-4">
        <h3 className={`font-display text-base font-bold ${style.text}`}>{title}</h3>

        {lines ? (
          <ol className="space-y-0.5 overflow-x-auto rounded-lg bg-ground p-3 font-mono text-xs">
            {lines.map(([who, text], i) => (
              <li key={i} className={`flex gap-2 ${who === 'S' ? 'text-res' : 'text-ink'}`}>
                <span className="w-14 shrink-0 text-muted">{who === 'S' ? 'server' : 'client'}</span>
                <span className="whitespace-pre">{text || ' '}</span>
              </li>
            ))}
          </ol>
        ) : (
          <>
            {from && (
              <dl className="grid grid-cols-[3rem_1fr] gap-x-2 gap-y-1 text-sm">
                <dt className="text-muted">From</dt>
                <dd className="break-words">{from}</dd>
                <dt className="text-muted">To</dt>
                <dd className="break-words">{to}</dd>
              </dl>
            )}
            {fields.length > 0 && (
              <dl className="divide-y divide-line border-y border-line text-sm">
                {fields.map(([k, v], i) => (
                  <div key={i} className="flex flex-wrap justify-between gap-x-3 py-1.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-mono text-[13px] break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {message && <p className="rounded-lg bg-ground p-3 text-sm">“{message}”</p>}
          </>
        )}
      </div>
    </div>
  )
}
