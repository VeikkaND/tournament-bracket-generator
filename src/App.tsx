import { AppHeader } from './components/AppHeader'
import { SetupView } from './components/SetupView'
import { TournamentView } from './components/TournamentView'
import { useTournamentStore } from './tournamentStore'
import type { AppView } from './tournamentStore'
import './App.css'

function App() {
  const hasTournament = useTournamentStore((state) => Boolean(state.tournament))
  const view = useTournamentStore((state) => state.view)
  const navigate = useTournamentStore((state) => state.navigate)

  function focusView() {
    window.scrollTo(0, 0)
    requestAnimationFrame(() => document.getElementById('main')?.querySelector('h1')?.focus())
  }

  function openView(next: AppView) {
    navigate(next)
    focusView()
  }

  return (
    <>
      <AppHeader view={view} hasTournament={hasTournament} onNavigate={openView} />
      {view === 'tournament' ? (
        <TournamentView onEdit={() => openView('setup')} />
      ) : (
        <SetupView onCreated={focusView} />
      )}
    </>
  )
}

export default App
