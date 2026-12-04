import type { FormEvent } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { getSetupDetails, useTournamentStore } from '../tournamentStore'
import { FormatSection } from '../components/FormatSection'
import { FormatSettings } from '../components/FormatSettings'
import { ParticipantsSection } from '../components/ParticipantsSection'
import { TournamentDetails } from '../components/TournamentDetails'
import { TournamentOverview } from '../components/TournamentOverview'

export function SetupView({ onCreated }: { onCreated: () => void }) {
  const { draft, setName, setFormat, updateParticipant, removeParticipant, addParticipant, changeSetting, startTournament } =
    useTournamentStore(useShallow((state) => ({
      draft: state.draft,
      setName: state.setName,
      setFormat: state.setFormat,
      updateParticipant: state.updateParticipant,
      removeParticipant: state.removeParticipant,
      addParticipant: state.addParticipant,
      changeSetting: state.changeSetting,
      startTournament: state.startTournament,
    })))
  const { name, format, rows, settings } = draft
  const { entrants, groupCount, maxGroups, canCreate, remaining } = getSetupDetails(draft)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (startTournament()) onCreated()
  }

  return (
    <main className="shell setup-page" id="main">
      <div className="intro">
        <h1 tabIndex={-1}>Create a tournament</h1>
        <p>Add your participants, choose a format, and generate your bracket.</p>
      </div>

      <form className="setup-layout" onSubmit={handleSubmit}>
        <div className="setup-fields">
          <TournamentDetails name={name} onChange={setName} />
          <ParticipantsSection rows={rows} count={entrants.length} updateParticipant={updateParticipant}
            removeParticipant={removeParticipant} addParticipant={addParticipant} />
          <FormatSection format={format} onChange={setFormat} />
          <FormatSettings format={format} settings={settings} groupCount={groupCount} maxGroups={maxGroups}
            changeSetting={changeSetting} />
        </div>

        <TournamentOverview name={name} format={format} groupCount={groupCount} canCreate={canCreate}
          remaining={remaining} count={entrants.length} />
      </form>
    </main>
  )
}
