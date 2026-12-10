import type { MatchResult, Section } from './tournament'

type Match = Section['rounds'][number]['matches'][number]
type Slot = Match['slots'][number]

export type BracketConnection = {
  from: number
  to: number
  through: number[]
  finalist?: number
}

export function getDoubleBracketConnections(
  stages: Section[],
  grandFinal: Match | undefined,
  results: Record<number, MatchResult>,
) {
  const stageMatches = stages.map((stage) => stage.rounds.flatMap((round) => round.matches))
  const matches = new Map(stageMatches.flat().map((match) => [match.id, match]))
  const hiddenMatches = new Set(
    [...matches.keys()].filter((id) => results[id].entrants.includes(null)),
  )

  function findSource(slot: Slot, allowed: ReadonlySet<number>, through: number[] = []):
    Pick<BracketConnection, 'from' | 'through'> | undefined {
    if (!slot || !('match' in slot) || !allowed.has(slot.match)) return
    if (!hiddenMatches.has(slot.match)) return { from: slot.match, through }
    if (slot.outcome === 'loser') return

    // A bye forwards its remaining slot without producing a loser.
    const match = matches.get(slot.match)!
    const openSlot = results[match.id].entrants[0] === null ? 1 : 0
    return findSource(match.slots[openSlot], allowed, [match.id, ...through])
  }

  const connections: BracketConnection[] = []
  for (const stage of stageMatches) {
    const allowed = new Set(stage.map((match) => match.id))
    for (const match of stage) {
      if (hiddenMatches.has(match.id)) continue
      for (const slot of match.slots) {
        const source = findSource(slot, allowed)
        if (source) connections.push({ ...source, to: match.id })
      }
    }
  }

  if (grandFinal) {
    const allowed = new Set(matches.keys())
    grandFinal.slots.forEach((slot, finalist) => {
      const source = findSource(slot, allowed)
      if (source) connections.push({ ...source, to: grandFinal.id, finalist })
    })
  }

  return { hiddenMatches, connections }
}
