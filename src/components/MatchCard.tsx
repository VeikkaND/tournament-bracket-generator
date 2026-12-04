import type { MatchResult } from '../tournament'
import { Icon } from './Icon'

export function MatchCard({ result, names, onPick, reset }: { result: MatchResult; names: string[]; onPick: (entrant: number) => void; reset: boolean }) {
  if (result.inactive) return <div className="inactive-match">Reset not needed</div>
  if (reset && result.entrants[0] === undefined) return <div className="inactive-match">Played if the lower-bracket finalist wins the grand final</div>
  const playable = result.entrants.every((entrant) => typeof entrant === 'number')
  if (result.winner === null) return <div className="inactive-match">Empty matchup</div>
  return (
    <div className="match-card">
      {result.entrants.map((entrant, index) => {
        const selected = typeof entrant === 'number' && entrant === result.winner
        const label = entrant === undefined ? 'To be determined' : entrant === null ? 'Bye' : names[entrant]
        return (
          <button type="button" className={selected ? 'match-entrant selected' : 'match-entrant'} key={index}
            disabled={!playable} aria-pressed={playable ? selected : undefined}
            onClick={() => { if (typeof entrant === 'number') onPick(entrant) }}>
            <span title={label} className={entrant === undefined ? 'match-entrant-undefined' : 'match-entrant-found'}>{label}</span>{selected && <Icon name="check" size={16} />}
          </button>
        )
      })}
    </div>
  )
}
