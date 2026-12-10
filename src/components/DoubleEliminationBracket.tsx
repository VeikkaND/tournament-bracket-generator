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
  const stages = [upper, lower].filter((stage) => stage !== undefined)
  const { hiddenMatches, connections } = getDoubleBracketConnections(stages, finals?.rounds[0].matches[0], matchProps.results)

  return (
    <section className="panel bracket-panel">
      <SectionHeading icon="double">Tournament bracket</SectionHeading>
      <div className="double-bracket-scroll" role="region" aria-label="Double elimination bracket" tabIndex={0}>
        <div className="double-bracket-canvas">
          <BracketConnections connections={connections} />
          {upper && (
            <div className="double-bracket-stage">
              <h3>{upper.title}</h3>
              <BracketSectionContent section={upper} roundHeading="h4" hiddenMatches={hiddenMatches} {...matchProps} />
            </div>
          )}
          {finals && (
            <div className="double-bracket-finals">
              <BracketSectionContent section={finals} hiddenMatches={hiddenMatches} {...matchProps} />
            </div>
          )}
          {lower && (
            <div className="double-bracket-stage">
              <h3>{lower.title}</h3>
              <BracketSectionContent section={lower} roundHeading="h4" hiddenMatches={hiddenMatches} {...matchProps} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
