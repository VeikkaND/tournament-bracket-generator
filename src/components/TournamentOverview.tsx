import { formats } from '../tournament'
import type { Format } from '../tournament'
import { BracketDiagram } from './BracketDiagram'
import { Icon } from './Icon'
import { SectionHeading } from './SectionHeading'

type TournamentOverviewProps = {
  name: string
  format: Format
  groupCount: number
  canCreate: boolean
  remaining: string
  count: number
}

export function TournamentOverview({ name, format, groupCount, canCreate, remaining, count }: TournamentOverviewProps) {
  return (
    <aside className="panel overview">
      <SectionHeading icon="bracket">Tournament overview</SectionHeading>
      <BracketDiagram format={format} />
      <div className="overview-name">{name.trim() || 'Untitled tournament'}</div>
      <dl className="overview-details">
        <div><dt>Format</dt><dd>{formats[format].label}</dd></div>
        <div><dt>Participants</dt><dd>{count}</dd></div>
        {format === 'groups' && <div><dt>Groups</dt><dd>{groupCount}</dd></div>}
      </dl>
      <button type="submit" className="primary-button" disabled={!canCreate}><Icon name="trophy" size={18} /> Create tournament</button>
      <p className="form-status" aria-live="polite">{remaining}</p>
    </aside>
  )
}
