// PROTOTYPE — shared view-model types for the play-console partials.
// Live data comes from ../FlowStore; only the types + formatter remain here.

export type ProtoStatus = 'playing' | 'waiting' | 'away'

export interface ProtoPlayer {
  id: string
  name: string
  class: string
  status: ProtoStatus | string
  realGames: number
  waitSec: number
  cost: number
  isGuest?: boolean
}

export interface ProtoCourt {
  id: number
  teamA: string[]
  teamB: string[]
  minutes: number
  streak: number
}

export const formatWait = (sec: number): string => {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
