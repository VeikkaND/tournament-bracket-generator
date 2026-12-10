import { useRef } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useTournamentStore } from '../tournamentStore'
import { Icon } from './Icon'
import { SectionHeading } from './SectionHeading'

export function ParticipantsSection({ count }: { count: number }) {
  const { rows, participantText, updateParticipant, removeParticipant, addParticipant, setParticipantEntryMode, setParticipantText } =
    useTournamentStore(useShallow((state) => ({
      rows: state.draft.rows,
      participantText: state.draft.participantText,
      updateParticipant: state.updateParticipant,
      removeParticipant: state.removeParticipant,
      addParticipant: state.addParticipant,
      setParticipantEntryMode: state.setParticipantEntryMode,
      setParticipantText: state.setParticipantText,
    })))
  const listRef = useRef<HTMLDivElement>(null)
  const useText = participantText !== null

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
      <div className="participant-entry-options" role="radiogroup" aria-labelledby="participant-entry-label">
        <span className="field-label" id="participant-entry-label">Input type</span>
        <label>
          <input type="radio" name="participant-entry" value="individual" checked={!useText} onChange={() => setParticipantEntryMode(false)} />
          <span>Individual fields</span>
        </label>
        <label>
          <input type="radio" name="participant-entry" value="multiline" checked={useText} onChange={() => setParticipantEntryMode(true)} />
          <span>Single field</span>
        </label>
      </div>
      <p className="section-description" id="participant-entry-help">
        {useText ? 'Enter or paste one player or team per line.' : 'Enter the players or teams taking part.'}
      </p>
      {useText ? (
        <textarea className="participant-text" rows={6} aria-label="Participant names" aria-describedby="participant-entry-help"
          value={participantText} onChange={(event) => setParticipantText(event.target.value)} />
      ) : (
        <>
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
        </>
      )}
    </section>
  )
}
