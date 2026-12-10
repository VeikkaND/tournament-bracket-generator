import { create } from 'zustand'
import { createTournament, resolveMatches } from './tournament'
import type { Format, Picks, Settings, Tournament } from './tournament'

export type AppView = 'setup' | 'tournament'
export type ParticipantRow = { id: number; name: string }

type TournamentDraft = {
  name: string
  format: Format
  rows: ParticipantRow[]
  nextRowId: number
  participantText: string | null
  settings: Settings
}

type TournamentStore = {
  draft: TournamentDraft
  view: AppView
  tournament?: Tournament
  picks: Picks
  setName: (name: string) => void
  setFormat: (format: Format) => void
  changeSetting: <Key extends keyof Settings>(key: Key, value: Settings[Key]) => void
  updateParticipant: (id: number, name: string) => void
  removeParticipant: (id: number) => void
  addParticipant: () => void
  setParticipantEntryMode: (useText: boolean) => void
  setParticipantText: (text: string) => void
  navigate: (view: AppView) => void
  startTournament: () => boolean
  pickWinner: (id: number, entrant: number) => void
}

function getParticipantNames(draft: TournamentDraft) {
  const names = draft.participantText === null
    ? draft.rows.map((row) => row.name)
    : draft.participantText.split(/\r\n|\n|\r/)
  return names.map((name) => name.trim()).filter(Boolean)
}

export function getSetupDetails(draft: TournamentDraft) {
  const name = draft.name.trim()
  const entrants = getParticipantNames(draft)
  const maxGroups = Math.min(26, Math.max(1, Math.floor(entrants.length / 2)))
  const groupCount = Math.min(draft.settings.groupCount, maxGroups)
  const canCreate = name.length > 0 && entrants.length >= 2
  const remaining = !name && entrants.length < 2
    ? 'Add a title and at least 2 participants.'
    : !name ? 'Add a tournament title.'
    : entrants.length < 2 ? 'Add at least 2 participants.' : ''

  return { name, entrants, maxGroups, groupCount, canCreate, remaining }
}

const initialRows = Array.from({ length: 4 }, (_, id) => ({ id, name: '' }))

export const useTournamentStore = create<TournamentStore>()((set, get) => ({
  draft: {
    name: 'Tournament',
    format: 'single',
    rows: initialRows,
    nextRowId: initialRows.length,
    participantText: null,
    settings: { seeding: 'random', thirdPlace: true, resetFinal: false, groupCount: 1, legs: 1 },
  },
  view: 'setup',
  picks: {},
  setName: (name) => set(({ draft }) => ({ draft: { ...draft, name } })),
  setFormat: (format) => set(({ draft }) => ({ draft: { ...draft, format } })),
  changeSetting: (key, value) => set(({ draft }) => ({
    draft: { ...draft, settings: { ...draft.settings, [key]: value } },
  })),
  updateParticipant: (id, name) => set(({ draft }) => ({
    draft: { ...draft, rows: draft.rows.map((row) => row.id === id ? { ...row, name } : row) },
  })),
  removeParticipant: (id) => {
    const { draft } = get()
    if (draft.rows.length <= 2) return
    set({ draft: { ...draft, rows: draft.rows.filter((row) => row.id !== id) } })
  },
  addParticipant: () => set(({ draft }) => ({
    draft: {
      ...draft,
      rows: [...draft.rows, { id: draft.nextRowId, name: '' }],
      nextRowId: draft.nextRowId + 1,
    },
  })),
  setParticipantEntryMode: (useText) => {
    const { draft } = get()
    if (useText === (draft.participantText !== null)) return
    const names = getParticipantNames(draft)
    if (useText) {
      set({ draft: { ...draft, participantText: names.join('\n') } })
      return
    }

    let nextRowId = draft.nextRowId
    const rows = Array.from({ length: Math.max(draft.rows.length, names.length) }, (_, index) => ({
      id: draft.rows[index]?.id ?? nextRowId++,
      name: names[index] ?? '',
    }))
    set({ draft: { ...draft, rows, nextRowId, participantText: null } })
  },
  setParticipantText: (participantText) => set(({ draft }) => ({ draft: { ...draft, participantText } })),
  navigate: (view) => {
    if (view === 'tournament' && !get().tournament) return
    set({ view })
  },
  startTournament: () => {
    const { draft } = get()
    const { name, entrants, groupCount, canCreate } = getSetupDetails(draft)
    if (!canCreate) return false
    const tournament = createTournament(name, entrants, draft.format, { ...draft.settings, groupCount })
    set({ tournament, picks: {}, view: 'tournament' })
    return true
  },
  pickWinner: (id, entrant) => {
    const { tournament, picks } = get()
    if (!tournament) return

    const match = resolveMatches(tournament, picks)[id]
    if (!match) return
    const [first, second] = match.entrants
    if (typeof first !== 'number' || typeof second !== 'number' || (entrant !== first && entrant !== second)) return

    const next: Picks = { ...picks, [id]: { entrants: [first, second], winner: entrant } }
    const updated = resolveMatches(tournament, next)
    for (const matchId of Object.keys(next).map(Number)) {
      const [currentFirst, currentSecond] = updated[matchId].entrants
      if (next[matchId].entrants[0] !== currentFirst || next[matchId].entrants[1] !== currentSecond) delete next[matchId]
    }
    set({ picks: next })
  },
}))
