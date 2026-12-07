import { useEffect, useRef, useState } from 'react'

const HOP_MS = 1100 // time of one hop between two devices at normal speed

// Time is measured in "hops": t = 1.5 means halfway along the second cable.
export function stepDuration(packets = []) {
  return packets.reduce((max, p) => Math.max(max, (p.at ?? 0) + p.path.length - 1, p.blockAt ?? 0), 0)
}

export function useTimeline({ runKey, duration, speed = 1, animate = true }) {
  const [state, setState] = useState({ key: null, t: 0 })
  const speedRef = useRef(speed)
  speedRef.current = speed

  useEffect(() => {
    if (!animate) return
    let frame
    let last = null
    let t = 0
    setState({ key: runKey, t: 0 })
    const tick = (now) => {
      // the first frame only records the starting time
      if (last !== null) t = Math.min(duration, t + (Math.min(now - last, 100) / HOP_MS) * speedRef.current)
      last = now
      setState({ key: runKey, t })
      if (t < duration) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [runKey, duration, animate])

  if (!animate) return duration
  return state.key === runKey ? state.t : 0
}
