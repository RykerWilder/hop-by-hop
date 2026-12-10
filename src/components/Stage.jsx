import Icon from './Icon.jsx'
import { kinds, tones } from './kinds.js'

const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)
const EPS = 1e-6 // times are decimals: make sure 0.9999999 still counts as arrived
const startOf = (p) => p.at ?? 0
const endTime = (p) => startOf(p) + p.path.length - 1

// Works out where every envelope is at time t.
function placePackets(packets, nodes, t, marks) {
  const resting = {}
  return packets.flatMap((p, i) => {
    const hops = p.path.length - 1
    const local = t - startOf(p)
    if (local < 0) return []
    const arrived = local >= hops - EPS
    const blocked = Boolean(p.blocked) && t >= (p.blockAt ?? endTime(p)) - EPS
    const end = p.path[hops]

    if (arrived) {
      // An envelope disappears when another one leaves from the same spot.
      const replaced = packets.some((q) => q !== p && q.path[0] === end && startOf(q) >= endTime(p) - 0.01 && t >= startOf(q))
      if (replaced) return []
      // The device's reaction takes the place of the envelope, unless it was blocked.
      if (marks[end] && !p.blocked) return []
      const slot = resting[end] ?? 0
      resting[end] = slot + 1
      return [{ ...p, id: i, x: nodes[end].x, y: nodes[end].y, lift: 38 + slot * 23, blocked }]
    }

    const seg = Math.floor(local)
    const f = ease(local - seg)
    const a = nodes[p.path[seg]]
    const b = nodes[p.path[seg + 1]]
    return [{ ...p, id: i, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, lift: 0, blocked }]
  })
}

// When to show a device's speech bubble: as soon as the first envelope arrives.
function arrivalAt(packets, id, fallback) {
  const times = packets.filter((p) => p.path.at(-1) === id).map((p) => p.blockAt ?? endTime(p))
  return times.length ? Math.min(...times) : fallback
}

export default function Stage({ nodes, links, zones = [], packets = [], marks = {}, subs = {}, t, duration, label, className = 'h-[400px]' }) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const placed = placePackets(packets, byId, t, marks)
  const busy = new Set(placed.map((p) => p.path.at(-1)))

  const linkKind = (a, b) => {
    const used = packets.find((p) =>
      p.path.some((id, i) => (id === a && p.path[i + 1] === b) || (id === b && p.path[i + 1] === a)),
    )
    return used?.kind
  }

  return (
    <div className="crt-frame">
    <div className={`crt relative isolate w-full overflow-hidden ${className}`} role="img" aria-label={label}>
      {zones.map((z) => (
        <div
          key={z.label}
          className="absolute border border-dashed border-line-strong"
          style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}
        >
          <span className={`glow absolute left-1.5 font-term text-[13px] leading-none text-muted sm:left-2 sm:text-[16px] ${z.labelBottom ? 'bottom-1' : 'top-1'}`}>{z.label}</span>
        </div>
      ))}

      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {links.map(([a, b]) => {
          const kind = linkKind(a, b)
          return (
            <line
              key={`${a}-${b}`}
              x1={byId[a].x}
              y1={byId[a].y}
              x2={byId[b].x}
              y2={byId[b].y}
              vectorEffect="non-scaling-stroke"
              strokeWidth={kind ? 3 : 2}
              className={kind ? `${kinds[kind].stroke} opacity-60` : 'stroke-line-strong'}
            />
          )
        })}
      </svg>

      {nodes.map((n) => {
        const mark = marks[n.id]
        const showMark = mark && t >= arrivalAt(packets, n.id, duration) - EPS
        const sub = subs[n.id] ?? n.sub
        return (
          <div key={n.id} className="absolute" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <div
              className={`absolute -left-[22px] -top-[22px] grid size-11 place-items-center border-2 bg-panel shadow-[inset_0_0_8px_rgb(0_0_0/0.6),0_0_10px_rgb(60_255_150/0.12)] sm:-left-[26px] sm:-top-[26px] sm:size-13 ${
                showMark ? tones[mark[1]] : n.icon === 'intruder' ? 'border-block text-block' : 'border-line-strong text-ink'
              }`}
            >
              <Icon name={n.icon} className="size-6 sm:size-7" />
            </div>
            <div className="glow absolute left-0 top-[24px] w-[92px] -translate-x-1/2 text-center font-term leading-[0.95] sm:top-[29px] sm:w-32">
              <div className="mx-auto w-fit bg-panel/85 px-1 text-[15px] sm:text-[18px]">{n.label}</div>
              {sub && <div className="mx-auto w-fit bg-panel/85 px-1 text-[13px] text-muted sm:text-[15px]">{sub}</div>}
            </div>
            {showMark && (
              <div
                className={`pop pixel-shadow absolute left-0 z-20 whitespace-nowrap border-2 bg-panel px-1.5 font-term text-[15px] leading-[1.15] sm:text-[17px] ${tones[mark[1]]} ${
                  busy.has(n.id) ? '-top-[70px]' : '-top-[48px] sm:-top-[52px]'
                } ${n.x > 80 ? '-translate-x-[72%]' : n.x < 20 ? '-translate-x-[28%]' : '-translate-x-1/2'}`}
              >
                {mark[0]}
              </div>
            )}
          </div>
        )
      })}

      {placed.map((p) => (
        <div
          key={p.id}
          className={`pixel-shadow absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap border border-black px-1.5 py-px font-term text-[15px] leading-[1.1] text-on-kind sm:text-[17px] ${
            p.blocked ? kinds.block.bg : kinds[p.kind].bg
          }`}
          style={{ left: `${p.x}%`, top: `calc(${p.y}% - ${p.lift}px)` }}
        >
          <Icon name={p.blocked ? 'cross' : 'mail'} className="size-3.5" />
          {p.label}
        </div>
      ))}
    </div>
    </div>
  )
}
