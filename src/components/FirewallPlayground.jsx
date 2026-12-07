import { useState } from 'react'
import Stage from './Stage.jsx'
import Icon from './Icon.jsx'
import { useTimeline } from '../hooks/useTimeline.js'

const sources = {
  anyone: 'anyone',
  admin: 'the admin',
  intruder: 'the intruder',
}

const startingRules = [
  { id: 'https', action: 'allow', from: 'anyone', port: 443, on: true },
  { id: 'ssh-admin', action: 'allow', from: 'admin', port: 22, on: true },
  { id: 'ban', action: 'deny', from: 'intruder', port: 'any', on: false },
]

const traffic = [
  { id: 'visit', from: 'visitor', node: 'visit', port: 443, label: 'A visitor opens the website (443)' },
  { id: 'admin', from: 'admin', node: 'admin', port: 22, label: 'The admin connects with SSH (22)' },
  { id: 'bad-ssh', from: 'intruder', node: 'bad', port: 22, label: 'The intruder tries SSH (22)' },
  { id: 'bad-web', from: 'intruder', node: 'bad', port: 443, label: 'The intruder opens the website (443)' },
  { id: 'rdp', from: 'visitor', node: 'visit', port: 3389, label: 'Someone tries remote desktop (3389)' },
]

const nodes = [
  { id: 'visit', icon: 'laptop', label: 'Visitor', x: 13, y: 20 },
  { id: 'admin', icon: 'desktop', label: 'Admin', x: 13, y: 50 },
  { id: 'bad', icon: 'intruder', label: 'Intruder', x: 13, y: 80 },
  { id: 'fw', icon: 'firewall', label: 'Firewall', x: 50, y: 50 },
  { id: 'srv', icon: 'server', label: 'Server', x: 86, y: 50 },
]
const links = [['visit', 'fw'], ['admin', 'fw'], ['bad', 'fw'], ['fw', 'srv']]

const CHECK = 0.6 // time to read one rule

function decide(rules, policy, packet) {
  const active = rules.filter((r) => r.on)
  const hit = active.findIndex((r) => (r.from === 'anyone' || r.from === packet.from) && (r.port === 'any' || r.port === packet.port))
  const rule = active[hit]
  return {
    allowed: (rule ? rule.action : policy) === 'allow',
    ruleId: rule?.id ?? 'default',
    checked: [...active.slice(0, hit < 0 ? active.length : hit + 1).map((r) => r.id), ...(hit < 0 ? ['default'] : [])],
    reason: rule ? `rule ${rules.indexOf(rule) + 1} decided` : 'no rule matched, so the default applies',
  }
}

const portName = (port) => (port === 'any' ? 'all ports' : `port ${port}`)

export default function FirewallPlayground({ animate, speed }) {
  const [rules, setRules] = useState(startingRules)
  const [policy, setPolicy] = useState('deny')
  const [run, setRun] = useState(null)

  // The decision is taken at the moment of sending.
  const packetsFor = (r) => {
    if (!r) return []
    const { packet, result } = r
    const verdict = 1 + result.checked.length * CHECK
    const first = { path: [packet.node, 'fw'], kind: 'req', label: `:${packet.port}`, blocked: !result.allowed, blockAt: verdict }
    return result.allowed ? [first, { path: ['fw', 'srv'], kind: 'res', label: `:${packet.port}`, at: verdict }] : [first]
  }

  const packets = packetsFor(run)
  const duration = run ? 1 + run.result.checked.length * CHECK + (run.result.allowed ? 1 : 0) : 0
  const t = useTimeline({ runKey: run?.n ?? 0, duration, speed, animate })
  const reading = run && t >= 1 ? Math.min(run.result.checked.length - 1, Math.floor((t - 1) / CHECK)) : -1
  const decided = run && t >= 1 + run.result.checked.length * CHECK

  const send = (packet) => setRun((prev) => ({ n: (prev?.n ?? 0) + 1, packet, result: decide(rules, policy, packet) }))

  const edit = (next) => {
    setRules(next)
    setRun(null)
  }
  const move = (i, by) => {
    const next = [...rules]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    edit(next)
  }

  const rowStyle = (id) => {
    if (!run || reading < 0) return 'border-line'
    if (decided && run.result.ruleId === id) return run.result.allowed ? 'border-res bg-res/10' : 'border-block bg-block/10'
    if (run.result.checked[reading] === id) return 'border-accent bg-accent-soft'
    return 'border-line'
  }

  return (
    <div className="space-y-4">
      <p>
        Choose which rules are switched on and in what order, then send an envelope. Try switching on the intruder block and moving it to the
        top: the order changes the result.
      </p>

      <Stage
        nodes={nodes}
        links={links}
        packets={packets}
        marks={run ? { fw: run.result.allowed ? ['Pass', 'yes'] : ['Blocked', 'no'] } : {}}
        t={t}
        duration={duration}
        label="Firewall sandbox"
        className="h-[340px]"
      />

      <p className="min-h-12 font-bold" aria-live="polite">
        {!run && <span className="font-normal text-muted">Nothing sent yet.</span>}
        {run && !decided && <span className="font-normal text-muted">The firewall is reading its rules…</span>}
        {decided && (
          <span className={run.result.allowed ? 'text-res' : 'text-block'}>
            {run.result.allowed ? 'Allowed' : 'Blocked'}: {run.result.reason}.
          </span>
        )}
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-panel p-4">
          <h3 className="mb-2 font-display text-base font-bold">Send an envelope</h3>
          <div className="flex flex-col gap-2">
            {traffic.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => send(p)}
                className="rounded-lg border border-line-strong px-3 py-2 text-left text-sm hover:border-accent hover:text-accent"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4">
          <h3 className="mb-2 font-display text-base font-bold">Your rules</h3>
          <ol className="space-y-2">
            {rules.map((r, i) => (
              <li key={r.id} className={`flex items-center gap-2 rounded-lg border-2 p-2 text-sm ${rowStyle(r.id)}`}>
                <input
                  id={`rule-${r.id}`}
                  type="checkbox"
                  checked={r.on}
                  onChange={() => edit(rules.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))}
                  className="size-5 shrink-0 accent-accent"
                />
                <label htmlFor={`rule-${r.id}`} className={`flex-1 ${r.on ? '' : 'text-muted line-through'}`}>
                  {i + 1}. <strong>{r.action === 'allow' ? 'Allow' : 'Block'}</strong> {sources[r.from]}, {portName(r.port)}
                </label>
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="Move up"
                  className="grid size-8 place-items-center rounded border border-line-strong disabled:opacity-30"
                >
                  <Icon name="up" className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === rules.length - 1}
                  aria-label="Move down"
                  className="grid size-8 place-items-center rounded border border-line-strong disabled:opacity-30"
                >
                  <Icon name="down" className="size-4" />
                </button>
              </li>
            ))}
          </ol>
          <label htmlFor="policy" className={`mt-2 flex flex-wrap items-center gap-2 rounded-lg border-2 p-2 text-sm ${rowStyle('default')}`}>
            For everything else
            <select
              id="policy"
              value={policy}
              onChange={(e) => {
                setPolicy(e.target.value)
                setRun(null)
              }}
              className="h-9 rounded-lg border border-line-strong bg-panel px-2 font-bold"
            >
              <option value="deny">Block</option>
              <option value="allow">Allow</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}
