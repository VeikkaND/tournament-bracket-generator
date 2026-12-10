import { useLayoutEffect, useRef, useState } from 'react'
import type { BracketConnection } from '../bracketConnections'

type MatchPosition = { left: number; right: number; center: number; height: number }

function getPaths(canvas: HTMLElement, anchors: Map<number, HTMLElement>, connections: BracketConnection[]) {
  const origin = canvas.getBoundingClientRect()
  const positions = new Map<number, MatchPosition>()
  for (const [id, anchor] of anchors) {
    const rect = anchor.getBoundingClientRect()
    positions.set(id, {
      left: rect.left - origin.left,
      right: rect.right - origin.left,
      center: rect.top - origin.top + rect.height / 2,
      height: rect.height,
    })
  }

  return connections.map(({ from, to, through, finalist }) => {
    const source = positions.get(from)
    const target = positions.get(to)
    if (!source || !target) return ''

    if (finalist !== undefined) {
      // Route around the cards and enter beside the corresponding finalist.
      const bend = Math.max(source.right, target.right) + 10
      const entry = target.center + (finalist === 0 ? -1 : 1) * target.height / 4
      return `M${source.right} ${source.center}H${bend}V${entry}H${target.right}`
    }

    let previous = source
    let path = `M${source.right} ${source.center}`
    for (const id of [...through, to]) {
      const next = positions.get(id)
      if (!next) return ''
      const bend = (previous.right + next.left) / 2
      path += `H${bend}V${next.center}H${id === to ? next.left : next.right}`
      previous = next
    }
    return path
  }).join(' ')
}

export function BracketConnections({ connections }: { connections: BracketConnection[] }) {
  const overlayRef = useRef<SVGSVGElement>(null)
  const [paths, setPaths] = useState('')

  useLayoutEffect(() => {
    const canvas = overlayRef.current?.parentElement
    if (!canvas) return

    const anchors = new Map<number, HTMLElement>()
    for (const slot of canvas.querySelectorAll<HTMLElement>('[data-bracket-match]')) {
      anchors.set(Number(slot.dataset.bracketMatch), slot.querySelector<HTMLElement>('.match-card') ?? slot)
    }
    const update = () => setPaths(getPaths(canvas, anchors, connections))
    update()

    const observer = new ResizeObserver(update)
    observer.observe(canvas)
    for (const anchor of anchors.values()) observer.observe(anchor)
    return () => observer.disconnect()
  }, [connections])

  return (
    <svg ref={overlayRef} className="bracket-connections" aria-hidden="true">
      <path d={paths} />
    </svg>
  )
}
