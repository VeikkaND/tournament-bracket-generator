import type { AppView } from '../tournamentStore'
import { Icon } from './Icon'

type AppHeaderProps = {
  view: AppView
  hasTournament: boolean
  onNavigate: (view: AppView) => void
}

export function AppHeader({ view, hasTournament, onNavigate }: AppHeaderProps) {
  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <div className="brand"><span className="brand-mark"><Icon name="bracket" size={21} /></span>Bracket<span className="brand-accent">Lab</span></div>
        <nav aria-label="Tournament views">
          <button type="button" className={view === 'setup' ? 'nav-item active' : 'nav-item'} aria-current={view === 'setup' ? 'page' : undefined} onClick={() => onNavigate('setup')}>Setup</button>
          <button type="button" className={view === 'tournament' ? 'nav-item active' : 'nav-item'} aria-current={view === 'tournament' ? 'page' : undefined} disabled={!hasTournament} onClick={() => onNavigate('tournament')}>Tournament</button>
        </nav>
      </div>
    </header>
  )
}
