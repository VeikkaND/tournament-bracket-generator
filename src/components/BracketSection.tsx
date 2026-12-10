import type { CSSProperties } from 'react'
import type { MatchResult, Section } from '../tournament'
import { MatchCard } from './MatchCard'
import { SectionHeading } from './SectionHeading'

export type BracketSectionProps = {
  section: Section
  names: string[]
  results: Record<number, MatchResult>
  onPick: (id: number, entrant: number) => void
}

export function BracketSection({ section, names, results, onPick }: BracketSectionProps) {
  return (
    <section className="panel bracket-panel">
      <SectionHeading icon={section.entrants ? 'groups' : 'bracket'}>{section.title}</SectionHeading>
      <BracketSectionContent section={section} names={names} results={results} onPick={onPick} />
    </section>
  )
}

export function BracketSectionContent({ section, names, results, onPick, roundHeading: RoundHeading = 'h3', hiddenMatches, roundColumns }:
  BracketSectionProps & { roundHeading?: 'h3' | 'h4'; hiddenMatches?: ReadonlySet<number>; roundColumns?: number[] }) {
  const isSingleElimination = section.title === 'Tournament bracket'
  const isUpper = isSingleElimination || section.title === 'Upper bracket'
  const isLower = section.title === 'Lower bracket'
  const isSeeded = isUpper || isLower
  const showPendingLabels = isSingleElimination || isLower
  const slotHeight = showPendingLabels ? 116 : 108
  const thirdPlaceRound = section.rounds.find((round) => round.title === 'Third place')
  const thirdPlaceMatch = thirdPlaceRound?.matches[0]
  const bracketRounds = section.rounds.filter((round) => round !== thirdPlaceRound)
  const openingMatchVisibility = isUpper
    ? section.rounds[0].matches.map((match) => !results[match.id].entrants.includes(null))
    : []
  const wins = new Map(section.entrants?.map((entrant) => [entrant, 0]))
  for (const round of section.rounds) {
    for (const match of round.matches) {
      const winner = results[match.id].winner
      if (typeof winner === 'number' && wins.has(winner)) wins.set(winner, wins.get(winner)! + 1)
    }
  }
  return (
    <>
      {section.entrants && (
        <table className="standings">
          <caption>Standings</caption>
          <thead><tr><th scope="col">Participant</th><th scope="col">Wins</th></tr></thead>
          <tbody>{[...wins].sort((a, b) => b[1] - a[1]).map(([entrant, count]) => (
            <tr key={entrant}><th scope="row">{names[entrant]}</th><td>{count}</td></tr>
          ))}</tbody>
        </table>
      )}
      <div className="rounds">
        {bracketRounds.map((round, roundIndex) => (
          <div className="round" key={round.title}
            style={isSeeded ? {
              '--match-spacing': `${slotHeight * section.rounds[0].matches.length / round.matches.length}px`,
              gridColumn: roundColumns?.[roundIndex],
            } as CSSProperties : undefined}>
            <RoundHeading>{round.title}</RoundHeading>
            <div className={isSeeded ? 'round-matches seeded-round' : 'round-matches'}>
              {round.matches.map((match, matchIndex) => {
                const anchor = hiddenMatches ? match.id : undefined
                const isHidden = hiddenMatches?.has(match.id) ?? (isUpper && roundIndex === 0 && !openingMatchVisibility[matchIndex])
                if (isHidden) {
                  return <div key={match.id} className="match-slot" data-bracket-match={anchor} aria-hidden="true" />
                }

                const feedsIn = roundIndex === 1
                  ? openingMatchVisibility[matchIndex * 2] || openingMatchVisibility[matchIndex * 2 + 1]
                  : roundIndex > 1
                return (
                  <div key={match.id} data-bracket-match={anchor} className={isUpper && !hiddenMatches
                    ? `match-slot${feedsIn ? ' feeds-in' : ''}${round.matches.length > 1 ? ' feeds-out' : ''}`
                    : 'match-slot'}>
                    <MatchCard result={results[match.id]} names={names} reset={match.resetOf !== undefined}
                      matchName={isSeeded ? match.name : undefined} showPendingLabels={showPendingLabels}
                      onPick={(entrant) => onPick(match.id, entrant)} />
                  </div>
                )
              })}
            </div>
            {round.title === 'Final' && thirdPlaceMatch && (
              <div className="third-place-match">
                <h3>{thirdPlaceRound.title}</h3>
                <MatchCard result={results[thirdPlaceMatch.id]} names={names} reset={false}
                  matchName={thirdPlaceMatch.name} showPendingLabels
                  onPick={(entrant) => onPick(thirdPlaceMatch.id, entrant)} />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
