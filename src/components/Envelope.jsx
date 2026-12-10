import Icon from './Icon.jsx'
import Window from './Window.jsx'
import { kinds } from './kinds.js'

// The "opened envelope": what is written in the message of the current step,
// shown like a message window of an old mail program. Its title bar takes the colour of the envelope.
export default function Envelope({ envelope, kind }) {
  if (!envelope) {
    return (
      <Window title="Inside the envelope" titleAs="h3" icon="mail" inactive bodyClassName="p-2">
        <p className="field flex items-center gap-3 p-4 font-ui text-sm text-muted">
          <Icon name="mail" className="size-8 shrink-0 opacity-60" />
          No envelope is sent in this step.
        </p>
      </Window>
    )
  }
  const { title = 'Inside the envelope', from, to, fields = [], message, lines } = envelope

  return (
    <Window title={title} titleAs="h3" icon="mail" tone={kinds[kind] ? kind : 'req'} bodyClassName="p-2">
      {lines ? (
        <ol className="bevel-in space-y-0.5 overflow-x-auto bg-black p-3 font-term text-[17px] leading-[1.2]">
          {lines.map(([who, text], i) => (
            <li key={i} className={`flex gap-2 ${who === 'S' ? 'text-[#3dff98]' : 'text-[#e8f0ff]'}`}>
              <span className="w-14 shrink-0 text-[#8a9a90]">{who === 'S' ? 'server' : 'client'}</span>
              <span className="whitespace-pre">{text || ' '}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="space-y-2">
          {from && (
            <dl className="grid grid-cols-[3.25rem_1fr] items-center gap-x-2 gap-y-1.5 font-ui text-sm">
              <dt className="text-right">From:</dt>
              <dd className="field px-2 py-1 break-words">{from}</dd>
              <dt className="text-right">To:</dt>
              <dd className="field px-2 py-1 break-words">{to}</dd>
            </dl>
          )}
          {fields.length > 0 && (
            <dl className="field divide-y divide-dotted divide-line p-1 text-sm">
              {fields.map(([k, v], i) => (
                <div key={i} className="flex flex-wrap justify-between gap-x-3 px-1.5 py-1.5">
                  <dt className="font-ui text-muted">{k}</dt>
                  <dd className="text-right font-mono text-[14px] font-bold break-words">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {message && <p className="field p-3 font-mono text-[14px]">“{message}”</p>}
        </div>
      )}
    </Window>
  )
}
