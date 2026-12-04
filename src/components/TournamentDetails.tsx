import { SectionHeading } from './SectionHeading'

type TournamentDetailsProps = {
  name: string
  onChange: (name: string) => void
}

export function TournamentDetails({ name, onChange }: TournamentDetailsProps) {
  return (
    <section className="panel">
      <SectionHeading icon="trophy">Tournament details</SectionHeading>
      <label className="name-field">
        <span className="field-label">Tournament name</span>
        <input value={name} onChange={(event) => onChange(event.target.value)} placeholder="e.g. Friday Night Cup" required maxLength={100} />
      </label>
    </section>
  )
}
