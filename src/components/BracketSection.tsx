import type { CSSProperties } from 'react'
import type { MatchResult, Section } from '../tournament'
import { MatchCard } from './MatchCard'
import { SectionHeading } from './SectionHeading'

type BracketSectionProps = {
  section: Section
  names: string[]
  results: Record<number, MatchResult>
  onPick: (id: number, entrant: number) => void
}

export function BracketSection({ section, names, results, onPick }: BracketSectionProps) {
  const isUpper = section.title === 'Tournament bracket' || section.title === 'Upper bracket'
  const wins = new Map(section.entrants?.map((entrant) => [entrant, 0]))
  for (const round of section.rounds) {
    for (const match of round.matches) {
      const winner = results[match.id].winner
      if (typeof winner === 'number' && wins.has(winner)) wins.set(winner, wins.get(winner)! + 1)
    }
  }
  return (
    <section className="panel bracket-panel">
      <SectionHeading icon={section.entrants ? 'groups' : 'bracket'}>{section.title}</SectionHeading>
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
        {section.rounds.map((round, index) => (
          <div className="round" key={round.title}>
            <h3>{round.title}</h3>
            <div className={isUpper ? 'round-matches seeded-round' : 'round-matches'}
              style={isUpper ? { '--match-spacing': `${88 * section.rounds[0].matches.length / round.matches.length}px` } as CSSProperties : undefined}>
              {round.matches.map((match) => (
                <div key={match.id} className={isUpper && round.title !== 'Third place'
                  ? `match-slot${index > 0 ? ' feeds-in' : ''}${round.matches.length > 1 ? ' feeds-out' : ''}`
                  : 'match-slot'}>
                  <MatchCard result={results[match.id]} names={names} reset={match.resetOf !== undefined}
                    onPick={(entrant) => onPick(match.id, entrant)} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
