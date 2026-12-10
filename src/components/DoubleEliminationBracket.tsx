import { getDoubleBracketConnections } from '../bracketConnections'
import type { Section } from '../tournament'
import { BracketConnections } from './BracketConnections'
import { BracketSectionContent } from './BracketSection'
import type { BracketSectionProps } from './BracketSection'
import { SectionHeading } from './SectionHeading'

type DoubleEliminationBracketProps = Omit<BracketSectionProps, 'section'> & { sections: Section[] }

export function DoubleEliminationBracket({ sections, ...matchProps }: DoubleEliminationBracketProps) {
  const upper = sections.find((section) => section.title === 'Upper bracket')
  const lower = sections.find((section) => section.title === 'Lower bracket')
  const finals = sections.find((section) => section.title === 'Finals')
  const [grandFinal, ...resetRounds] = finals?.rounds ?? []
  const stages = [upper, lower].filter((stage) => stage !== undefined)
  const { hiddenMatches, connections } = getDoubleBracketConnections(stages, grandFinal?.matches[0], matchProps.results)
  const lowerRounds = lower?.rounds ?? []
  const firstLowerRound = Math.max(0, lowerRounds.findIndex((round) =>
    round.matches.some((match) => !hiddenMatches.has(match.id))))
  // Shift upper rounds with the lower bracket while giving each upper round room for its own column.
  const upperColumns = upper?.rounds.map((_, index) => Math.max(index + 1, index * 2 - firstLowerRound))

  return (
    <section className="panel bracket-panel">
      <SectionHeading icon="double">Tournament bracket</SectionHeading>
      <div className="double-bracket-scroll" role="region" aria-label="Double elimination bracket" tabIndex={0}>
        <div className="double-bracket-canvas">
          <BracketConnections connections={connections} />
          <div className="double-bracket-stages">
            {upper && (
              <div className="double-bracket-stage">
                <h3>{upper.title}</h3>
                <BracketSectionContent section={upper} roundHeading="h4" roundColumns={upperColumns} hiddenMatches={hiddenMatches} {...matchProps} />
              </div>
            )}
            {lower && (
              <div className="double-bracket-stage">
                <h3>{lower.title}</h3>
                <BracketSectionContent section={{ ...lower, rounds: lowerRounds.slice(firstLowerRound) }} roundHeading="h4" hiddenMatches={hiddenMatches} {...matchProps} />
              </div>
            )}
          </div>
          {grandFinal && (
            <div className="double-bracket-finals">
              <BracketSectionContent section={{ title: 'Finals', rounds: [grandFinal] }} hiddenMatches={hiddenMatches} {...matchProps} />
            </div>
          )}
        </div>
      </div>
      {resetRounds.length > 0 && (
        <div className="double-bracket-reset">
          <BracketSectionContent section={{ title: 'Finals', rounds: resetRounds }} {...matchProps} />
        </div>
      )}
    </section>
  )
}
