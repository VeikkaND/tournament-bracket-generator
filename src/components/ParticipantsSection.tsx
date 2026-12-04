import { useRef } from 'react'
import type { ParticipantRow } from '../tournamentStore'
import { Icon } from './Icon'
import { SectionHeading } from './SectionHeading'

type ParticipantsSectionProps = {
  rows: ParticipantRow[]
  count: number
  updateParticipant: (id: number, name: string) => void
  removeParticipant: (id: number) => void
  addParticipant: () => void
}

export function ParticipantsSection({ rows, count, updateParticipant, removeParticipant, addParticipant }: ParticipantsSectionProps) {
  const listRef = useRef<HTMLDivElement>(null)

  function addAndFocusParticipant() {
    addParticipant()
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLInputElement>('.participant-row:last-child input')?.focus())
  }

  return (
    <section className="panel">
      <div className="section-top">
        <SectionHeading icon="users">Participants</SectionHeading>
        <span className="count">{count} added</span>
      </div>
      <p className="section-description">Enter the players or teams taking part.</p>
      <div className="participant-list" ref={listRef}>
        {rows.map((row, index) => (
          <div className="participant-row" key={row.id}>
            <span className="seed-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <input aria-label={`Participant ${index + 1}`} placeholder={`Player or team ${index + 1}`} value={row.name} maxLength={80}
              onChange={(event) => updateParticipant(row.id, event.target.value)} />
            <button type="button" className="icon-button" disabled={rows.length <= 2} aria-label={`Remove participant ${index + 1}`}
              onClick={() => removeParticipant(row.id)}><Icon name="close" size={16} /></button>
          </div>
        ))}
      </div>
      <button type="button" className="add-button" onClick={addAndFocusParticipant}><Icon name="plus" size={17} /> Add participant</button>
    </section>
  )
}
