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

type Match = { id: number; slots: [Slot, Slot]; resetOf?: number }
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
  const makeMatch = (first: Slot, second: Slot): Match => ({ id: nextId++, slots: [first, second] })
  const tournament: Tournament = { name, entrants, format, sections: [] }

  if (format === 'groups') {
    const groups: Entrant[][] = Array.from({ length: settings.groupCount }, () => [])
    for (let entrant = 0; entrant < entrants.length; entrant++) {
      groups[entrant % groups.length].push(entrant)
    }
    tournament.sections = groups.map((group, index) => {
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
            matches.push(leg === 0
              ? makeMatch({ entrant: first }, { entrant: second })
              : makeMatch({ entrant: second }, { entrant: first }))
          }
          rounds.push({ title: `Matchday ${rounds.length + 1}`, matches })
          rotation.splice(1, 0, rotation.pop()!)
        }
      }
      return { title: `Group ${String.fromCharCode(65 + index)}`, rounds, entrants: group }
    })
    return tournament
  }

  const size = 2 ** Math.ceil(Math.log2(entrants.length))
  let slots = seedPositions(size).map<Slot>((seed) => seed < entrants.length ? { entrant: seed } : null)
  const upper: Round[] = []
  while (slots.length > 1) {
    const title = slots.length === 2 ? 'Final' : slots.length === 4 ? 'Semifinals' : `Round of ${slots.length}`
    const matches = Array.from({ length: slots.length / 2 }, (_, index) =>
      makeMatch(slots[index * 2], slots[index * 2 + 1]),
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
      upper.push({ title: 'Third place', matches: [makeMatch(loser(first), loser(second))] })
    }
    return tournament
  }

  const lower: Round[] = []
  let survivors = upper[0].matches.map(loser)
  const addLowerRound = (matches: Match[]) => {
    lower.push({ title: `Round ${lower.length + 1}`, matches })
    survivors = matches.map(winner)
  }
  for (const round of upper.slice(1)) {
    addLowerRound(Array.from({ length: survivors.length / 2 }, (_, pair) =>
      makeMatch(survivors[pair * 2], survivors[pair * 2 + 1]),
    ))
    // Cross adjacent paths to delay rematches from the upper bracket.
    addLowerRound(round.matches.map((match, position) =>
      makeMatch(loser(match), survivors[round.matches.length > 1 ? position ^ 1 : position]),
    ))
  }
  if (lower.length) tournament.sections.push({ title: 'Lower bracket', rounds: lower })
  const final = makeMatch(winner(upperFinal), survivors[0])
  const finals: Round[] = [{ title: 'Grand final', matches: [final] }]
  tournament.final = final
  if (settings.resetFinal) {
    const reset = { ...makeMatch(winner(final), loser(final)), resetOf: final.id }
    finals.push({ title: 'Bracket reset', matches: [reset] })
    tournament.reset = reset
  }
  tournament.sections.push({ title: 'Finals', rounds: finals })
  return tournament
}

export type MatchResult = {
  entrants: [Entrant | null | undefined, Entrant | null | undefined]
  winner?: Entrant | null
  loser?: Entrant | null
  inactive?: boolean
}

export type Picks = Record<number, { entrants: [Entrant, Entrant]; winner: Entrant }>

export function resolveMatches(tournament: Tournament, picks: Picks) {
  const results: Record<number, MatchResult> = {}
  const resolveSlot = (slot: Slot) => {
    if (slot === null) return null
    return 'entrant' in slot ? slot.entrant : results[slot.match]?.[slot.outcome]
  }
  for (const section of tournament.sections) {
    for (const round of section.rounds) {
      for (const match of round.matches) {
        const [first, second] = match.slots.map(resolveSlot)
        const result: MatchResult = { entrants: [first, second] }
        results[match.id] = result
        if (match.resetOf !== undefined) {
          const final = results[match.resetOf]
          if (final.winner === undefined || final.winner === final.entrants[0]) {
            result.entrants = [undefined, undefined]
            result.inactive = final.winner !== undefined
            continue
          }
        }
        if (first === undefined || second === undefined) continue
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
