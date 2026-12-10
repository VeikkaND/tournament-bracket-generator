import { formats, resolveMatches } from '../tournament'
import { useTournamentStore } from '../tournamentStore'
import { BracketSection } from '../components/BracketSection'
import { DoubleEliminationBracket } from '../components/DoubleEliminationBracket'
import { Icon } from '../components/Icon'

export function TournamentView({ onEdit }: { onEdit: () => void }) {
  const tournament = useTournamentStore((state) => state.tournament)
  const picks = useTournamentStore((state) => state.picks)
  const pickWinner = useTournamentStore((state) => state.pickWinner)
  if (!tournament) return null

  const results = resolveMatches(tournament, picks)
  const finalWinner = tournament.final && results[tournament.final.id].winner
  const reset = tournament.reset && results[tournament.reset.id]
  const champion = reset && !reset.inactive ? reset.winner : finalWinner

  return (
    <main className="shell tournament-page" id="main">
      <div className="intro tournament-intro">
        <div>
          <h1 tabIndex={-1}>{tournament.name}</h1>
          <p>{formats[tournament.format].label} <span aria-hidden="true">·</span> {tournament.entrants.length} participants</p>
        </div>
        <button type="button" className="secondary-button" onClick={onEdit}><Icon name="edit" size={17} /> Back to setup</button>
      </div>
      {typeof champion === 'number' && <div className="champion" role="status"><Icon name="trophy" /> <span>Champion</span><strong>{tournament.entrants[champion]}</strong></div>}
      <p className="match-instruction">Select a participant in a match to record its winner.</p>
      {tournament.format === 'double' ? (
        <DoubleEliminationBracket sections={tournament.sections} names={tournament.entrants} results={results} onPick={pickWinner} />
      ) : tournament.sections.map((section) => (
        <BracketSection key={section.title} section={section} names={tournament.entrants} results={results} onPick={pickWinner} />
      ))}
    </main>
  )
}
