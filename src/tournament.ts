export type Format = 'single' | 'double' | 'groups'
export type Seeding = 'listed' | 'random'

export const formats = {
  single: { label: 'Single elimination', description: 'One loss and you’re out.' },
  double: { label: 'Double elimination', description: 'Two losses to be eliminated.' },
  groups: { label: 'Group stage', description: 'Round-robin play in groups.' },
}

export type Settings = {
  seeding: Seeding
  thirdPlace: boolean
  resetFinal: boolean
  groupCount: number
  legs: number
}

type Entrant = number
type Slot =
  | { entrant: Entrant }
  | { match: number; outcome: 'winner' | 'loser' }
  | null

type Match = { id: number; name: string; slots: [Slot, Slot]; resetOf?: number }
type Round = { title: string; matches: Match[] }
export type Section = { title: string; rounds: Round[]; entrants?: Entrant[] }
export type Tournament = {
  name: string
  entrants: string[]
  format: Format
  sections: Section[]
  final?: Match
  reset?: Match
}

const winner = (match: Match): Slot => ({ match: match.id, outcome: 'winner' })
const loser = (match: Match): Slot => ({ match: match.id, outcome: 'loser' })

function knockoutMatchName(size: number) {
  if (size === 2) return 'final'
  if (size === 4) return 'semifinal'
  if (size === 8) return 'quarterfinal'
  return `round of ${size}`
}

function seedPositions(size: number) {
  let seeds = [0, 1]
  while (seeds.length < size) {
    const lastSeed = seeds.length * 2 - 1
    seeds = seeds.flatMap((seed) => [seed, lastSeed - seed])
  }
  return seeds
}

function orderEntrants(names: string[], seeding: Seeding) {
  const entrants = [...names]
  if (seeding === 'random') {
    for (let index = entrants.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1))
      const name = entrants[index]
      entrants[index] = entrants[other]
      entrants[other] = name
    }
  }
  return entrants
}

export function createTournament(name: string, names: string[], format: Format, settings: Settings): Tournament {
  const entrants = orderEntrants(names, settings.seeding)
  let nextId = 1
  const availableOutcomes = new Map<number, { winner: boolean; loser: boolean }>()
  const matchNumbers = new Map<string, number>()

  function hasEntrant(slot: Slot) {
    return slot !== null && ('entrant' in slot || availableOutcomes.get(slot.match)?.[slot.outcome] === true)
  }

  function makeMatch(first: Slot, second: Slot, roundName: string, numbered = false): Match {
    const id = nextId++
    const hasFirst = hasEntrant(first)
    const hasSecond = hasEntrant(second)
    const playable = hasFirst && hasSecond
    availableOutcomes.set(id, { winner: hasFirst || hasSecond, loser: playable })

    let name = roundName
    if (numbered && playable) {
      const number = (matchNumbers.get(roundName) ?? 0) + 1
      matchNumbers.set(roundName, number)
      name = `${roundName} #${number}`
    }
    return { id, name, slots: [first, second] }
  }

  const tournament: Tournament = { name, entrants, format, sections: [] }

  if (format === 'groups') {
    const groups: Entrant[][] = Array.from({ length: settings.groupCount }, () => [])
    for (let entrant = 0; entrant < entrants.length; entrant++) {
      groups[entrant % groups.length].push(entrant)
    }
    tournament.sections = groups.map((group, index) => {
      const groupName = `Group ${String.fromCharCode(65 + index)}`
      const rotation: (Entrant | null)[] = [...group]
      if (rotation.length % 2) rotation.push(null)
      const rounds: Round[] = []
      for (let leg = 0; leg < settings.legs; leg++) {
        for (let day = 0; day < rotation.length - 1; day++) {
          const matches: Match[] = []
          for (let pair = 0; pair < rotation.length / 2; pair++) {
            const first = rotation[pair]
            const second = rotation[rotation.length - pair - 1]
            if (first === null || second === null) continue
            const matchName = `${groupName} matchday ${rounds.length + 1}, match ${matches.length + 1}`
            matches.push(leg === 0
              ? makeMatch({ entrant: first }, { entrant: second }, matchName)
              : makeMatch({ entrant: second }, { entrant: first }, matchName))
          }
          rounds.push({ title: `Matchday ${rounds.length + 1}`, matches })
          rotation.splice(1, 0, rotation.pop()!)
        }
      }
      return { title: groupName, rounds, entrants: group }
    })
    return tournament
  }

  const size = 2 ** Math.ceil(Math.log2(entrants.length))
  let slots = seedPositions(size).map<Slot>((seed) => seed < entrants.length ? { entrant: seed } : null)
  const upper: Round[] = []
  while (slots.length > 1) {
    const title = slots.length === 2 ? 'Final' : slots.length === 4 ? 'Semifinals' : `Round of ${slots.length}`
    const roundName = `${format === 'double' ? 'upper ' : ''}${knockoutMatchName(slots.length)}`
    const matches = Array.from({ length: slots.length / 2 }, (_, index) =>
      makeMatch(slots[index * 2], slots[index * 2 + 1], roundName, slots.length > 2),
    )
    upper.push({ title, matches })
    slots = matches.map(winner)
  }
  const upperFinal = upper.at(-1)!.matches[0]
  tournament.sections.push({ title: format === 'single' ? 'Tournament bracket' : 'Upper bracket', rounds: upper })

  if (format === 'single') {
    tournament.final = upperFinal
    if (settings.thirdPlace && entrants.length >= 4) {
      const [first, second] = upper.at(-2)!.matches
      upper.push({ title: 'Third place', matches: [makeMatch(loser(first), loser(second), 'third-place match')] })
    }
    return tournament
  }

  const lower: Round[] = []
  const lowerRoundCount = 2 * (upper.length - 1)
  let lowerRoundNumber = 0
  let survivors = upper[0].matches.map(loser)
  const addLowerRound = (pairings: [Slot, Slot][]) => {
    const roundsRemaining = lowerRoundCount - lower.length - 1
    if (pairings.some(([first, second]) => hasEntrant(first) && hasEntrant(second))) lowerRoundNumber++
    const roundName = roundsRemaining === 0 ? 'lower final'
      : roundsRemaining === 1 ? 'lower semifinal'
        : `lower round ${lowerRoundNumber}`
    const matches = pairings.map(([first, second]) =>
      makeMatch(first, second, roundName, roundsRemaining >= 2),
    )
    lower.push({ title: `Round ${lowerRoundNumber}`, matches })
    survivors = matches.map(winner)
  }
  for (const round of upper.slice(1)) {
    addLowerRound(Array.from({ length: survivors.length / 2 }, (_, pair) =>
      [survivors[pair * 2], survivors[pair * 2 + 1]],
    ))
    // Cross adjacent paths to delay rematches from the upper bracket.
    addLowerRound(round.matches.map((match, position) =>
      [loser(match), survivors[round.matches.length > 1 ? position ^ 1 : position]],
    ))
  }
  if (lower.length) tournament.sections.push({ title: 'Lower bracket', rounds: lower })
  const final = makeMatch(winner(upperFinal), survivors[0], 'grand final')
  const finals: Round[] = [{ title: 'Grand final', matches: [final] }]
  tournament.final = final
  if (settings.resetFinal) {
    const reset = { ...makeMatch(winner(final), loser(final), 'bracket reset'), resetOf: final.id }
    finals.push({ title: 'Bracket reset', matches: [reset] })
    tournament.reset = reset
  }
  tournament.sections.push({ title: 'Finals', rounds: finals })
  return tournament
}

export type MatchResult = {
  entrants: [Entrant | null | undefined, Entrant | null | undefined]
  pendingLabels?: [string | undefined, string | undefined]
  winner?: Entrant | null
  loser?: Entrant | null
  inactive?: boolean
}

export type Picks = Record<number, { entrants: [Entrant, Entrant]; winner: Entrant }>

export function resolveMatches(tournament: Tournament, picks: Picks) {
  const results: Record<number, MatchResult> = {}
  const matchNames = new Map<number, string>()
  const resolveSlot = (slot: Slot) => {
    if (slot === null) return null
    return 'entrant' in slot ? slot.entrant : results[slot.match]?.[slot.outcome]
  }
  const describePendingSlot = (slot: Slot, entrant: Entrant | null | undefined) => {
    if (entrant !== undefined || !slot || !('match' in slot)) return
    const feeder = results[slot.match]
    if (slot.outcome === 'winner' && feeder.entrants.includes(null)) {
      const remainingSlot = feeder.entrants[0] === null ? 1 : 0
      return feeder.pendingLabels?.[remainingSlot]
    }
    const outcome = slot.outcome === 'winner' ? 'Winner' : 'Loser'
    return `${outcome} of ${matchNames.get(slot.match)}`
  }
  for (const section of tournament.sections) {
    for (const round of section.rounds) {
      for (const match of round.matches) {
        const [first, second] = match.slots.map(resolveSlot)
        const result: MatchResult = { entrants: [first, second] }
        matchNames.set(match.id, match.name)
        results[match.id] = result
        if (match.resetOf !== undefined) {
          const final = results[match.resetOf]
          if (final.winner === undefined || final.winner === final.entrants[0]) {
            result.entrants = [undefined, undefined]
            result.inactive = final.winner !== undefined
            continue
          }
        }
        if (first === undefined || second === undefined) {
          if (tournament.format !== 'groups') {
            result.pendingLabels = [describePendingSlot(match.slots[0], first), describePendingSlot(match.slots[1], second)]
          }
          continue
        }
        if (first === null || second === null) {
          result.winner = first ?? second
          result.loser = null
          continue
        }
        const pick = picks[match.id]
        if (pick?.entrants[0] === first && pick.entrants[1] === second) {
          result.winner = pick.winner
          result.loser = pick.winner === first ? second : first
        }
      }
    }
  }
  return results
}
