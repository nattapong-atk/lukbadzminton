// PROTOTYPE — in-memory store wiring the whole frontend flow:
// create → list → roster → start → play (rotate/score) → end → scoreboard.
// No persistence, resets on reload. Delete with the prototypes.
import { defineStore, type PiniaPluginContext } from 'pinia'
import { ref, type Ref } from 'vue'
export type FlowStatus = 'recruiting' | 'preparing' | 'playing' | 'ended'
export type FlowSettlement = 'none' | 'collecting' | 'settled'

export interface FlowPayment {
  amountPaid: number
  paidBy: string
}

export interface FlowPaymentLog {
  id: string
  payerId: string
  coverIds: string[]
  amount: number
  slipDataUrl: string
  submittedAt: string
  status: 'pending' | 'confirmed' | 'rejected'
}

export interface FlowShuttleRow {
  count: number
  pricePer: number
}

export interface FlowOtherExpense {
  name: string
  amount: number
  playerIds: string[]
}
export type FlowPlayerStatus = 'idle' | 'waiting' | 'playing' | 'away'

export interface FlowPlayer {
  id: string
  name: string
  class: string
  isGuest: boolean
  isHost?: boolean
  isAdmin?: boolean
  addedBy?: string
  checkedIn: boolean
  status: FlowPlayerStatus
  realGames: number
  queueSeed: number
  waitSec: number
  wins: number
  pointsFor: number
  pointsAgainst: number
  cost: number
}

export interface FlowCourt {
  id: number
  teamA: string[]
  teamB: string[]
  seconds: number
  streak: number
}

export interface FlowGame {
  courtId: number
  teamA: string[]
  teamB: string[]
  scoreA: number
  scoreB: number
}

export interface FlowConfig {
  format: '2v2' | '1v1'
  rotationMode: 'rotation' | 'winner-stays' | 'play-streak'
  queueOrder: 'p-based' | 'waiting-time'
  skillBalanced: boolean
  avoidRepeat: boolean
  maxWinStreak: number
}

export interface FlowSession {
  code: string
  place: string
  date: string
  time: string
  courtCount: number
  booked: boolean
  hostName: string
  promptPay: string
  status: FlowStatus
  config: FlowConfig
  roster: FlowPlayer[]
  lockedPairs: [string, string][]
  courts: FlowCourt[]
  games: FlowGame[]
  courtFee: number
  courtFeeSplit: 'equal' | 'by-games'
  managementFee: number
  shuttles: FlowShuttleRow[]
  shuttleSplit: 'equal' | 'by-games'
  others: FlowOtherExpense[]
  settlement: FlowSettlement
  payments: Record<string, FlowPayment>
  paymentLogs: FlowPaymentLog[]
}

export interface FlowCreateInput {
  date: Date
  startTime: Date
  endTime: Date
  place: string
  courts: number
  booked: boolean
  signSelf: boolean
}

const P = (
  id: string,
  name: string,
  klass: string,
  extra: Partial<FlowPlayer> = {}
): FlowPlayer => ({
  id,
  name,
  class: klass,
  isGuest: false,
  checkedIn: true,
  status: 'idle',
  realGames: 0,
  queueSeed: 0,
  waitSec: 0,
  wins: 0,
  pointsFor: 0,
  pointsAgainst: 0,
  cost: 0,
  ...extra
})

const defaultConfig = (): FlowConfig => ({
  format: '2v2',
  rotationMode: 'rotation',
  queueOrder: 'p-based',
  skillBalanced: true,
  avoidRepeat: true,
  maxWinStreak: 3
})

const seedSessions = (): FlowSession[] => ([
  {
    code: 'A3F',
    place: 'สนามแบดลาดพร้าว 71',
    date: 'พฤ 12 มิ.ย.',
    time: '19:00–22:00',
    courtCount: 2,
    booked: true,
    hostName: 'บอส',
    promptPay: '081-234-5678',
    status: 'playing',
    config: defaultConfig(),
    lockedPairs: [],
    roster: [
      P('1', 'บอส', 'N', { isHost: true, isAdmin: true, status: 'playing', realGames: 4, wins: 2, pointsFor: 78, pointsAgainst: 74 }),
      P('2', 'เดียร์', 'S', { isAdmin: true, status: 'playing', realGames: 4, wins: 3, pointsFor: 82, pointsAgainst: 70 }),
      P('3', 'แบงค์', 'N-', { status: 'playing', realGames: 3, wins: 1, pointsFor: 55, pointsAgainst: 60 }),
      P('4', 'กอล์ฟ', 'P-', { status: 'playing', realGames: 5, wins: 4, pointsFor: 102, pointsAgainst: 88 }),
      P('5', 'มายด์', 'N', { status: 'playing', realGames: 3, wins: 1, pointsFor: 52, pointsAgainst: 61 }),
      P('6', 'เจมส์', 'BG+', { status: 'playing', realGames: 2, wins: 0, pointsFor: 30, pointsAgainst: 42 }),
      P('7', 'ปอนด์', 'N+', { status: 'playing', realGames: 4, wins: 2, pointsFor: 76, pointsAgainst: 75 }),
      P('8', 'ฝน', 'S-', { status: 'playing', realGames: 3, wins: 2, pointsFor: 60, pointsAgainst: 54 }),
      P('9', 'ต้น', 'N', { status: 'waiting', realGames: 3, waitSec: 372, wins: 1, pointsFor: 50, pointsAgainst: 58 }),
      P('10', 'แพรว', 'BG', { status: 'waiting', realGames: 2, waitSec: 551, wins: 0, pointsFor: 28, pointsAgainst: 42 }),
      P('11', 'โอ๊ต (แขก)', 'N', { isGuest: true, addedBy: 'บอส', status: 'waiting', realGames: 2, waitSec: 738, wins: 1, pointsFor: 35, pointsAgainst: 38 }),
      P('12', 'จูน', 'N-', { status: 'away', realGames: 1, waitSec: 263, wins: 0, pointsFor: 15, pointsAgainst: 21 })
    ],
    courts: [
      { id: 1, teamA: ['1', '2'], teamB: ['3', '4'], seconds: 660, streak: 2 },
      { id: 2, teamA: ['5', '6'], teamB: ['7', '8'], seconds: 240, streak: 0 }
    ],
    games: [],
    courtFee: 600,
    courtFeeSplit: 'equal',
    managementFee: 0,
    shuttles: [{ count: 12, pricePer: 30 }],
    shuttleSplit: 'by-games',
    others: [{ name: 'น้ำเก๊กฮวย', amount: 40, playerIds: ['1'] }],
    settlement: 'none',
    payments: {},
    paymentLogs: []
  },
  {
    code: 'B7K',
    place: 'S29 แบดมินตัน',
    date: 'เสาร์ 14 มิ.ย.',
    time: '10:00–13:00',
    courtCount: 3,
    booked: true,
    hostName: 'เดียร์',
    promptPay: '089-999-0000',
    status: 'recruiting',
    config: defaultConfig(),
    lockedPairs: [],
    roster: [
      P('1', 'เดียร์', 'S', { isHost: true, isAdmin: true }),
      P('2', 'บอส', 'N', { isAdmin: true }),
      P('3', 'แบงค์', 'N-', { checkedIn: false }),
      P('4', 'กอล์ฟ', 'P-'),
      P('5', 'มายด์', 'N', { checkedIn: false }),
      P('6', 'โอ๊ต', 'N', { isGuest: true, addedBy: 'บอส', checkedIn: false }),
      P('7', 'ฝน', 'S-'),
      P('8', 'แพรว', 'BG', { checkedIn: false })
    ],
    courts: [],
    games: [],
    courtFee: 600,
    courtFeeSplit: 'equal',
    managementFee: 0,
    shuttles: [{ count: 12, pricePer: 30 }],
    shuttleSplit: 'by-games',
    others: [],
    settlement: 'none',
    payments: {},
    paymentLogs: []
  },
  {
    code: 'Z9X',
    place: 'สนามแบดลาดพร้าว 71',
    date: 'อา 8 มิ.ย.',
    time: '17:00–20:00',
    courtCount: 2,
    booked: true,
    hostName: 'บอส',
    promptPay: '081-234-5678',
    status: 'ended',
    config: defaultConfig(),
    lockedPairs: [],
    roster: [
      P('1', 'เดียร์', 'S', { realGames: 6, wins: 5, pointsFor: 126, pointsAgainst: 98, cost: 105 }),
      P('2', 'กอล์ฟ', 'P-', { realGames: 6, wins: 5, pointsFor: 124, pointsAgainst: 101, cost: 105 }),
      P('3', 'บอส', 'N', { isHost: true, isAdmin: true, realGames: 5, wins: 3, pointsFor: 101, pointsAgainst: 95, cost: 95 }),
      P('4', 'ปอนด์', 'N+', { realGames: 5, wins: 3, pointsFor: 99, pointsAgainst: 97, cost: 95 }),
      P('5', 'ฝน', 'S-', { realGames: 5, wins: 2, pointsFor: 92, pointsAgainst: 99, cost: 95 }),
      P('6', 'แบงค์', 'N-', { realGames: 4, wins: 2, pointsFor: 80, pointsAgainst: 82, cost: 85 }),
      P('7', 'มายด์', 'N', { realGames: 4, wins: 2, pointsFor: 78, pointsAgainst: 84, cost: 85 }),
      P('8', 'โอ๊ต', 'N', { isGuest: true, addedBy: 'บอส', realGames: 4, wins: 2, pointsFor: 76, pointsAgainst: 85, cost: 125 }),
      P('9', 'เจมส์', 'BG+', { realGames: 3, wins: 1, pointsFor: 55, pointsAgainst: 63, cost: 75 }),
      P('10', 'ต้น', 'N', { realGames: 3, wins: 1, pointsFor: 52, pointsAgainst: 64, cost: 75 }),
      P('11', 'แพรว', 'BG', { realGames: 3, wins: 1, pointsFor: 50, pointsAgainst: 65, cost: 60 })
    ],
    courts: [],
    games: [
      { courtId: 1, teamA: ['1', '2'], teamB: ['3', '4'], scoreA: 21, scoreB: 18 },
      { courtId: 1, teamA: ['1', '2'], teamB: ['5', '6'], scoreA: 21, scoreB: 15 },
      { courtId: 2, teamA: ['1', '2'], teamB: ['7', '8'], scoreA: 21, scoreB: 17 },
      { courtId: 2, teamA: ['1', '2'], teamB: ['4', '5'], scoreA: 19, scoreB: 21 },
      { courtId: 1, teamA: ['1', '2'], teamB: ['3', '8'], scoreA: 21, scoreB: 12 },
      { courtId: 2, teamA: ['1', '2'], teamB: ['9', '10'], scoreA: 21, scoreB: 9 }
    ],
    courtFee: 600,
    courtFeeSplit: 'equal',
    managementFee: 0,
    shuttles: [{ count: 12, pricePer: 30 }],
    shuttleSplit: 'by-games',
    others: [{ name: 'น้ำเก๊กฮวย', amount: 40, playerIds: ['3'] }],
    settlement: 'collecting',
    payments: {
      1: { amountPaid: 105, paidBy: '1' },
      2: { amountPaid: 105, paidBy: '2' },
      8: { amountPaid: 125, paidBy: '3' }
    }
  }
])

const shuffle = (items: string[]): string[] => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

const shuffle2 = <T>(items: T[]): T[] => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export interface IPrototypeFlowStore {
  sessions: Ref<FlowSession[]>
  currentUserName: Ref<string>
  byCode(code: string): FlowSession | undefined
  playerById(session: FlowSession, id: string): FlowPlayer
  waitingQueue(session: FlowSession): FlowPlayer[]
  updateCosts(session: FlowSession): void
  shuttleTotal(session: FlowSession): number
  createSession(input: FlowCreateInput): string
  toPreparing(code: string): void
  revertToRecruiting(code: string): void
  startSession(code: string): void
  recordGame(code: string, courtId: number, scoreA: number, scoreB: number, restCourt?: boolean): string
  reshuffleCourt(code: string, courtId: number): void
  reshuffleAllCourts(code: string): void
  addCourt(code: string): boolean
  fillCourt(code: string, courtId: number): boolean
  removeCourt(code: string, courtId: number): void
  addLatecomer(code: string, name: string, klass: string, catchUp: boolean, isGuest?: boolean): string
  checkInLatecomer(code: string, playerId: string, catchUp: boolean): string
  clubMemberNames(): string[]
  lockPair(code: string, a: string, b: string): void
  unlockPair(code: string, index: number): void
  endSession(code: string): void
  startCollection(code: string): void
  markPaid(code: string, playerId: string, payerId: string): void
  unmarkPaid(code: string, playerId: string): void
  closeSettlement(code: string): void
  submitPaymentLog(code: string, payerId: string, coverIds: string[], slipDataUrl: string): void
  confirmPaymentLog(code: string, logId: string): void
  rejectPaymentLog(code: string, logId: string): void
  outstanding(session: FlowSession, playerId: string): number
  hasPendingSlip(session: FlowSession, playerId: string): boolean
  debtOf(name: string): { amount: number, code: string } | null
  payerGroups(session: FlowSession): { payerId: string, total: number, covers: { playerId: string, amount: number }[] }[]
  bestPair(session: FlowSession): { names: string, wins: number, games: number } | null
  clubRanking(): ClubRankRow[]
}

export interface ClubRankRow {
  name: string
  rating: number
  delta: number
  games: number
  wins: number
  winRate: number
  tier: string
  division: number
  isGod: boolean
}

// pretend pre-app history so the ladder has spread; real games move it from here
const clubBaseRatings: Record<string, number> = {
  เดียร์: 1780,
  กอล์ฟ: 1690,
  ฝน: 1560,
  บอส: 1495,
  ปอนด์: 1470,
  แบงค์: 1350,
  มายด์: 1280,
  ต้น: 1150,
  จูน: 1050,
  เจมส์: 920,
  แพรว: 815
}

const TIER_BANDS: { tier: string, emoji: string, min: number }[] = [
  { tier: 'Diamond', emoji: '💎', min: 1500 },
  { tier: 'Platinum', emoji: '🟩', min: 1350 },
  { tier: 'Gold', emoji: '🟨', min: 1200 },
  { tier: 'Silver', emoji: '⬜', min: 1050 },
  { tier: 'Bronze', emoji: '🟫', min: 900 },
  { tier: 'Iron', emoji: '🟤', min: 0 }
]

const tierOf = (rating: number): { tier: string, division: number } => {
  const band = TIER_BANDS.find((x: { min: number }): boolean => rating >= x.min) ?? TIER_BANDS[TIER_BANDS.length - 1]
  const index = TIER_BANDS.indexOf(band)
  const ceiling = index === 0 ? band.min + 300 : TIER_BANDS[index - 1].min
  const width = (ceiling - band.min) / 3
  const division = Math.min(3, Math.floor((rating - band.min) / width) + 1)
  return { tier: band.tier, division }
}

export const usePrototypeFlowStore = defineStore('prototypeFlow', (): IPrototypeFlowStore => {
  const sessions = ref<FlowSession[]>(seedSessions())
  // mock Auth — the signed-in person, by name (LINE identity stand-in)
  const currentUserName = ref<string>('บอส')

  const byCode = (code: string): FlowSession | undefined =>
    sessions.value.find((s: FlowSession): boolean => s.code === code)

  const playerById = (session: FlowSession, id: string): FlowPlayer => {
    const found = session.roster.find((x: FlowPlayer): boolean => x.id === id)
    if (!found) throw new Error(`unknown player ${id}`)
    return found
  }

  const waitingQueue = (session: FlowSession): FlowPlayer[] =>
    session.roster
      .filter((x: FlowPlayer): boolean => x.status === 'waiting')
      .sort((a: FlowPlayer, b: FlowPlayer): number =>
        session.config.queueOrder === 'waiting-time'
          ? b.waitSec - a.waitSec || (a.realGames + a.queueSeed) - (b.realGames + b.queueSeed)
          : (a.realGames + a.queueSeed) - (b.realGames + b.queueSeed) || b.waitSec - a.waitSec)

  const playedTogether = (session: FlowSession, a: string, b: string): number =>
    session.games.reduce((count: number, g: FlowGame): number => {
      const sameA = g.teamA.includes(a) && g.teamA.includes(b)
      const sameB = g.teamB.includes(a) && g.teamB.includes(b)
      return count + (sameA || sameB ? 1 : 0)
    }, 0)

  const lockedPartnerOf = (session: FlowSession, id: string): string | undefined => {
    const pair = session.lockedPairs.find((x: [string, string]): boolean => x.includes(id))
    if (!pair) return undefined
    return pair[0] === id ? pair[1] : pair[0]
  }

  // pick `count` players from the queue, slot by slot: queue order first; a picked
  // player's locked partner (if waiting) joins immediately; within a tie-window prefer
  // variety (fewest repeat partnerships vs already picked)
  const pickFromQueue = (session: FlowSession, count: number): string[] => {
    const pool = waitingQueue(session)
    if (pool.length <= count) return pool.map((x: FlowPlayer): string => x.id)
    const key = (x: FlowPlayer): number =>
      session.config.queueOrder === 'waiting-time' ? -x.waitSec : x.realGames + x.queueSeed
    const picked: string[] = []
    while (picked.length < count) {
      const candidates = pool.filter((x: FlowPlayer): boolean => !picked.includes(x.id))
      if (candidates.length === 0) break
      const minKey = Math.min(...candidates.map(key))
      const tieGroup = candidates.filter((x: FlowPlayer): boolean => key(x) === minKey)
      const room = count - picked.length
      // candidate whose locked partner is already picked must join first
      const joiner = tieGroup.find((x: FlowPlayer): boolean => {
        const partner = lockedPartnerOf(session, x.id)
        return partner !== undefined && picked.includes(partner)
      })
      let chosen: FlowPlayer | undefined = joiner
      if (!chosen) {
        // pairs need 2 slots — with 1 slot left prefer an unlocked candidate
        const fits = (x: FlowPlayer): boolean => {
          const partner = lockedPartnerOf(session, x.id)
          const partnerWaiting = partner !== undefined
            && pool.some((y: FlowPlayer): boolean => y.id === partner)
          return !partnerWaiting || room >= 2
        }
        const fitting = tieGroup.filter(fits)
        const fromGroup = fitting.length > 0 ? fitting : tieGroup
        if (session.config.avoidRepeat && session.games.length > 0 && picked.length > 0) {
          let bestScore = Number.POSITIVE_INFINITY
          for (const candidate of fromGroup) {
            const score = picked.reduce((sum: number, other: string): number =>
              sum + playedTogether(session, candidate.id, other), 0)
            if (score < bestScore) {
              bestScore = score
              chosen = candidate
            }
          }
        } else {
          chosen = fromGroup[Math.floor(Math.random() * fromGroup.length)]
        }
      }
      if (!chosen) break
      picked.push(chosen.id)
      const partner = lockedPartnerOf(session, chosen.id)
      if (partner && !picked.includes(partner) && picked.length < count
        && pool.some((y: FlowPlayer): boolean => y.id === partner)) {
        picked.push(partner)
      }
    }
    return picked.slice(0, count)
  }

  // split ids into two teams: locked pairs stay together; avoid-repeat picks the split
  // with the fewest repeat partnerships (history-based); otherwise random
  const formTeams = (session: FlowSession, ids: string[]): { teamA: string[], teamB: string[] } => {
    const teamSize = ids.length / 2
    if (teamSize < 2) {
      const two = shuffle(ids)
      return { teamA: two.slice(0, 1), teamB: two.slice(1) }
    }
    const [first, second, third, fourth] = ids
    const splits: [string[], string[]][] = [
      [[first, second], [third, fourth]],
      [[first, third], [second, fourth]],
      [[first, fourth], [second, third]]
    ]
    const lockOk = (split: [string[], string[]]): boolean =>
      session.lockedPairs.every((pair: [string, string]): boolean => {
        const [a, b] = pair
        if (!ids.includes(a) || !ids.includes(b)) return true
        return split.some((team: string[]): boolean => team.includes(a) && team.includes(b))
      })
    const valid = splits.filter(lockOk)
    const pool = valid.length > 0 ? valid : splits
    let chosen = pool[Math.floor(Math.random() * pool.length)]
    if (session.config.avoidRepeat && session.games.length > 0) {
      let bestScore = Number.POSITIVE_INFINITY
      for (const split of shuffle2(pool)) {
        const score = playedTogether(session, split[0][0], split[0][1])
          + playedTogether(session, split[1][0], split[1][1])
        if (score < bestScore) {
          bestScore = score
          chosen = split
        }
      }
    }
    return { teamA: chosen[0], teamB: chosen[1] }
  }

  const shuttleTotal = (session: FlowSession): number =>
    session.shuttles.reduce((sum: number, row: FlowShuttleRow): number =>
      sum + row.count * row.pricePer, 0)

  const updateCosts = (session: FlowSession): void => {
    const active = session.roster.filter((x: FlowPlayer): boolean => x.checkedIn)
    const totalGames = active.reduce((sum: number, x: FlowPlayer): number => sum + x.realGames, 0)
    const shuttleSum = shuttleTotal(session)
    const split = (amount: number, mode: 'equal' | 'by-games', player: FlowPlayer): number => {
      if (mode === 'equal') return active.length > 0 ? amount / active.length : 0
      return totalGames > 0 ? amount * (player.realGames / totalGames) : 0
    }
    for (const player of session.roster) {
      let cost = 0
      if (player.checkedIn) {
        cost += split(session.courtFee, session.courtFeeSplit, player)
        // management fee: host compensation — split among everyone except the host
        if (session.managementFee > 0 && !player.isHost) {
          const payersCount = active.filter((x: FlowPlayer): boolean => !x.isHost).length
          if (payersCount > 0) cost += session.managementFee / payersCount
        }
        cost += split(shuttleSum, session.shuttleSplit, player)
        // other items: split among the selected people only
        for (const item of session.others) {
          if (item.playerIds.includes(player.id) && item.playerIds.length > 0) {
            cost += item.amount / item.playerIds.length
          }
        }
      }
      player.cost = Math.round(cost)
    }
    // amounts changed while settled -> the difference re-opens collection
    if (session.settlement === 'settled') {
      const reopened = session.roster.some((player: FlowPlayer): boolean =>
        player.checkedIn && player.cost > (session.payments[player.id]?.amountPaid ?? 0))
      if (reopened) session.settlement = 'collecting'
    }
  }

  const createSession = (input: FlowCreateInput): string => {
    const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ123456789'
    const code = Array.from({ length: 3 }, (): string =>
      alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
    const fmtTime = (d: Date): string =>
      `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    // host signs up only if they ticked "ลงชื่อตัวเองด้วยเลย" — they stay Host either way
    const roster: FlowPlayer[] = input.signSelf
      ? [P('1', 'คุณ (Host)', 'N', { isHost: true, isAdmin: true })]
      : []
    sessions.value.unshift({
      code,
      place: input.place,
      date: input.date.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' }),
      time: `${fmtTime(input.startTime)}–${fmtTime(input.endTime)}`,
      courtCount: input.courts,
      booked: input.booked,
      hostName: 'คุณ',
      promptPay: '',
      status: 'recruiting',
      config: defaultConfig(),
      lockedPairs: [],
      roster,
      courts: [],
      games: [],
      courtFee: 0,
      courtFeeSplit: 'equal',
      managementFee: 0,
      shuttles: [{ count: 0, pricePer: 30 }],
      shuttleSplit: 'by-games',
      others: [],
      settlement: 'none',
      payments: {},
      paymentLogs: []
    })
    return code
  }

  const toPreparing = (code: string): void => {
    const session = byCode(code)
    if (session) session.status = 'preparing'
  }

  const revertToRecruiting = (code: string): void => {
    const session = byCode(code)
    if (session) session.status = 'recruiting'
  }

  const startSession = (code: string): void => {
    const session = byCode(code)
    if (!session) return
    const active = session.roster.filter((x: FlowPlayer): boolean => x.checkedIn)
    const teamSize = session.config.format === '1v1' ? 1 : 2
    const perCourt = teamSize * 2
    const courtsToForm = Math.min(session.courtCount, Math.floor(active.length / perCourt))
    const order = shuffle(active.map((x: FlowPlayer): string => x.id))
    session.courts = Array.from({ length: courtsToForm }, (_: unknown, i: number): FlowCourt => {
      const chunk = order.slice(i * perCourt, i * perCourt + perCourt)
      const teams = formTeams(session, chunk)
      return {
        id: i + 1,
        teamA: teams.teamA,
        teamB: teams.teamB,
        seconds: 0,
        streak: 0
      }
    })
    const onCourt = new Set(order.slice(0, courtsToForm * perCourt))
    for (const player of active) {
      player.status = onCourt.has(player.id) ? 'playing' : 'waiting'
      player.waitSec = 0
    }
    session.status = 'playing'
    updateCosts(session)
  }

  const recordGame = (code: string, courtId: number, scoreA: number, scoreB: number, restCourt: boolean = false): string => {
    const session = byCode(code)
    if (!session) return ''
    const court = session.courts.find((x: FlowCourt): boolean => x.id === courtId)
    if (!court) return ''
    const winners = scoreA > scoreB ? court.teamA : court.teamB
    for (const side of [court.teamA, court.teamB] as const) {
      const isA = side === court.teamA
      for (const id of side) {
        const player = playerById(session, id)
        player.realGames += 1
        player.pointsFor += isA ? scoreA : scoreB
        player.pointsAgainst += isA ? scoreB : scoreA
        if (side === winners) player.wins += 1
      }
    }
    session.games.push({ courtId, teamA: [...court.teamA], teamB: [...court.teamB], scoreA, scoreB })

    const losers = winners === court.teamA ? court.teamB : court.teamA
    const teamSize = session.config.format === '1v1' ? 1 : 2
    const toQueue = (ids: string[]): void => {
      for (const id of ids) {
        const player = playerById(session, id)
        player.status = 'waiting'
        player.waitSec = 0
      }
    }
    const seat = (ids: string[]): void => {
      for (const id of ids) {
        const player = playerById(session, id)
        player.status = 'playing'
        player.waitSec = 0
      }
    }

    if (restCourt) {
      // whole court re-queues, nothing is pulled — court stays open but empty
      // until the host taps "ดึงคิวใหม่" (fillCourt)
      for (const id of [...court.teamA, ...court.teamB]) {
        const player = playerById(session, id)
        player.status = 'waiting'
        player.waitSec = 0
      }
      court.teamA = []
      court.teamB = []
      court.seconds = 0
      court.streak = 0
      updateCosts(session)
      return ''
    }

    const mode = session.config.rotationMode
    const winnerStays = mode === 'winner-stays' && court.streak + 1 < session.config.maxWinStreak
    if (mode === 'winner-stays' && winnerStays) {
      // winners stay, losers re-queue, pull challengers
      court.streak += 1
      toQueue(losers)
      const challengers = pickFromQueue(session, teamSize)
      const stayers = [...winners]
      court.teamA = stayers
      court.teamB = challengers.length === teamSize ? challengers : losers.slice(0, teamSize)
      seat(court.teamB)
    } else {
      // rotation (also: winner-stays hitting max streak, play-streak approximated as rotation)
      toQueue([...court.teamA, ...court.teamB])
      const four = pickFromQueue(session, teamSize * 2)
      const teams = formTeams(session, four)
      court.teamA = teams.teamA
      court.teamB = teams.teamB
      court.streak = 0
      seat([...court.teamA, ...court.teamB])
    }
    court.seconds = 0
    updateCosts(session)
    return [...court.teamA, ...court.teamB]
      .map((id: string): string => playerById(session, id).name).join(', ')
  }

  const reshuffleCourt = (code: string, courtId: number): void => {
    const session = byCode(code)
    if (!session) return
    const court = session.courts.find((x: FlowCourt): boolean => x.id === courtId)
    if (!court) return
    const teams = formTeams(session, shuffle([...court.teamA, ...court.teamB]))
    court.teamA = teams.teamA
    court.teamB = teams.teamB
  }

  // class ladder index = strength while ratings are cold (07-rank)
  const CLASS_LADDER: string[] = ['BG-', 'BG', 'BG+', 'N-', 'N', 'N+', 'S-', 'S', 'S+', 'P-', 'P', 'P+', 'C-', 'C', 'C+']

  const strengthOf = (session: FlowSession, id: string): number =>
    CLASS_LADDER.indexOf(playerById(session, id).class)

  // full re-form: clear queue + courts, randomize everyone fresh; SB on -> balance
  // each court strongest+weakest vs the middle pair (locks still respected)
  const reshuffleAllCourts = (code: string): void => {
    const session = byCode(code)
    if (!session) return
    const teamSize = session.config.format === '1v1' ? 1 : 2
    const perCourt = teamSize * 2
    const pool = session.roster.filter((x: FlowPlayer): boolean =>
      x.checkedIn && (x.status === 'playing' || x.status === 'waiting'))
    const order = shuffle(pool.map((x: FlowPlayer): string => x.id))
    const courtsN = Math.min(session.courts.length, Math.floor(order.length / perCourt))
    session.courts = Array.from({ length: courtsN }, (_: unknown, i: number): FlowCourt => {
      const chunk = order.slice(i * perCourt, i * perCourt + perCourt)
      let teamA: string[]
      let teamB: string[]
      if (session.config.skillBalanced && teamSize === 2) {
        const sorted = [...chunk].sort((a: string, b: string): number =>
          strengthOf(session, b) - strengthOf(session, a))
        const lockOk = session.lockedPairs.every((pair: [string, string]): boolean => {
          const [a, b] = pair
          if (!chunk.includes(a) || !chunk.includes(b)) return true
          const split: string[][] = [[sorted[0], sorted[3]], [sorted[1], sorted[2]]]
          return split.some((team: string[]): boolean => team.includes(a) && team.includes(b))
        })
        if (lockOk) {
          teamA = [sorted[0], sorted[3]] // strongest + weakest
          teamB = [sorted[1], sorted[2]] // the middle pair
        } else {
          const teams = formTeams(session, chunk)
          teamA = teams.teamA
          teamB = teams.teamB
        }
      } else {
        const teams = formTeams(session, chunk)
        teamA = teams.teamA
        teamB = teams.teamB
      }
      return { id: i + 1, teamA, teamB, seconds: 0, streak: 0 }
    })
    const onCourt = new Set(order.slice(0, courtsN * perCourt))
    for (const player of pool) {
      player.status = onCourt.has(player.id) ? 'playing' : 'waiting'
      player.waitSec = 0 // queue cleared — everyone restarts fresh
    }
  }

  const addCourt = (code: string): boolean => {
    const session = byCode(code)
    if (!session) return false
    const teamSize = session.config.format === '1v1' ? 1 : 2
    const perCourt = teamSize * 2
    const pool = waitingQueue(session)
    if (pool.length < perCourt) return false
    const four = pickFromQueue(session, perCourt)
    const teams = formTeams(session, four)
    const nextId = session.courts.reduce((max: number, c: FlowCourt): number => Math.max(max, c.id), 0) + 1
    session.courts.push({
      id: nextId,
      teamA: teams.teamA,
      teamB: teams.teamB,
      seconds: 0,
      streak: 0
    })
    for (const id of four) {
      const player = playerById(session, id)
      player.status = 'playing'
      player.waitSec = 0
    }
    return true
  }

  const fillCourt = (code: string, courtId: number): boolean => {
    const session = byCode(code)
    if (!session) return false
    const court = session.courts.find((x: FlowCourt): boolean => x.id === courtId)
    if (!court) return false
    const teamSize = session.config.format === '1v1' ? 1 : 2
    const perCourt = teamSize * 2
    const pool = waitingQueue(session)
    if (pool.length < perCourt) return false
    const four = pickFromQueue(session, perCourt)
    const teams = formTeams(session, four)
    court.teamA = teams.teamA
    court.teamB = teams.teamB
    court.seconds = 0
    court.streak = 0
    for (const id of four) {
      const player = playerById(session, id)
      player.status = 'playing'
      player.waitSec = 0
    }
    return true
  }

  const removeCourt = (code: string, courtId: number): void => {
    const session = byCode(code)
    if (!session) return
    const court = session.courts.find((x: FlowCourt): boolean => x.id === courtId)
    if (!court) return
    for (const id of [...court.teamA, ...court.teamB]) {
      const player = playerById(session, id)
      player.status = 'waiting'
      player.waitSec = 0
    }
    session.courts = session.courts.filter((x: FlowCourt): boolean => x.id !== courtId)
  }

  const groupAvgP = (session: FlowSession): number => {
    const active = session.roster.filter((x: FlowPlayer): boolean => x.checkedIn)
    return active.length > 0
      ? Math.round(active.reduce((sum: number, x: FlowPlayer): number => sum + x.realGames, 0) / active.length)
      : 0
  }

  const seedNote = (seed: number): string =>
    seed === 0 ? 'ได้เล่นเร็ว (seed 0)' : `ไม่ลัดคิว (seed ${seed})`

  // every non-guest name ever seen in the club (mock of the LINE-group member directory)
  const clubMemberNames = (): string[] => {
    const names = new Set<string>(Object.keys(clubBaseRatings))
    for (const session of sessions.value) {
      for (const player of session.roster) {
        if (!player.isGuest) names.add(player.name)
      }
    }
    return [...names].sort((a: string, b: string): number => a.localeCompare(b, 'th'))
  }

  // someone who signed up but wasn't checked in at start arrives late: activate their entry
  const checkInLatecomer = (code: string, playerId: string, catchUp: boolean): string => {
    const session = byCode(code)
    if (!session) return ''
    const player = playerById(session, playerId)
    const seed = catchUp ? 0 : groupAvgP(session)
    player.checkedIn = true
    player.status = 'waiting'
    player.waitSec = 0
    player.queueSeed = seed
    updateCosts(session)
    return seedNote(seed)
  }

  const addLatecomer = (code: string, name: string, klass: string, catchUp: boolean, isGuest: boolean = true): string => {
    const session = byCode(code)
    if (!session) return ''
    // catch-up: seed 0 (plays soon under P-based) — otherwise seed = group avg(P), no queue advantage.
    // realGames always starts at 0; queueSeed never counts toward money/stats (spec 05-rotation-queue)
    const seed = catchUp ? 0 : groupAvgP(session)
    const id = `late-${Date.now()}`
    session.roster.push({
      id,
      name,
      class: klass,
      isGuest,
      addedBy: 'คุณ',
      checkedIn: true,
      status: 'waiting',
      realGames: 0,
      queueSeed: seed,
      waitSec: 0,
      wins: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      cost: 0
    })
    updateCosts(session)
    return seedNote(seed)
  }

  const lockPair = (code: string, a: string, b: string): void => {
    const session = byCode(code)
    if (!session || a === b) return
    // one lock per person — replace any existing lock involving either
    session.lockedPairs = session.lockedPairs.filter((pair: [string, string]): boolean =>
      !pair.includes(a) && !pair.includes(b))
    session.lockedPairs.push([a, b])
    // both already on the same court but split across teams -> re-pair that court now
    const court = session.courts.find((x: FlowCourt): boolean => {
      const ids = [...x.teamA, ...x.teamB]
      return ids.includes(a) && ids.includes(b)
    })
    if (court && !(court.teamA.includes(a) === court.teamA.includes(b))) {
      const teams = formTeams(session, [...court.teamA, ...court.teamB])
      court.teamA = teams.teamA
      court.teamB = teams.teamB
    }
  }

  const unlockPair = (code: string, index: number): void => {
    const session = byCode(code)
    if (!session) return
    session.lockedPairs.splice(index, 1)
  }

  const endSession = (code: string): void => {
    const session = byCode(code)
    if (!session) return
    session.status = 'ended'
    for (const player of session.roster) player.status = 'idle'
    updateCosts(session)
  }

  const outstanding = (session: FlowSession, playerId: string): number => {
    const player = playerById(session, playerId)
    return Math.max(0, player.cost - (session.payments[playerId]?.amountPaid ?? 0))
  }

  const hasPendingSlip = (session: FlowSession, playerId: string): boolean =>
    session.paymentLogs.some((log: FlowPaymentLog): boolean =>
      log.status === 'pending' && log.coverIds.includes(playerId))

  const autoSettle = (session: FlowSession): void => {
    const allPaid = session.roster
      .filter((x: FlowPlayer): boolean => x.checkedIn && x.cost > 0)
      .every((x: FlowPlayer): boolean => outstanding(session, x.id) === 0)
    if (allPaid) session.settlement = 'settled'
  }

  // club-wide outstanding debt lookup by player name (prototype identity = name)
  const debtOf = (name: string): { amount: number, code: string } | null => {
    for (const session of sessions.value) {
      if (session.settlement !== 'collecting') continue
      for (const player of session.roster) {
        if (player.name !== name || !player.checkedIn) continue
        const due = Math.max(0, player.cost - (session.payments[player.id]?.amountPaid ?? 0))
        if (due > 0) return { amount: due, code: session.code }
      }
    }
    return null
  }

  const startCollection = (code: string): void => {
    const session = byCode(code)
    if (!session) return
    session.settlement = 'collecting'
  }

  const markPaid = (code: string, playerId: string, payerId: string): void => {
    const session = byCode(code)
    if (!session) return
    const player = playerById(session, playerId)
    session.payments[playerId] = { amountPaid: player.cost, paidBy: payerId }
    autoSettle(session)
  }

  const unmarkPaid = (code: string, playerId: string): void => {
    const session = byCode(code)
    if (!session) return
    delete session.payments[playerId]
    if (session.settlement === 'settled') session.settlement = 'collecting'
  }

  const submitPaymentLog = (code: string, payerId: string, coverIds: string[], slipDataUrl: string): void => {
    const session = byCode(code)
    if (!session) return
    const amount = coverIds.reduce((sum: number, id: string): number => sum + outstanding(session, id), 0)
    const now = new Date()
    session.paymentLogs.push({
      id: `log-${now.getTime()}`,
      payerId,
      coverIds: [...coverIds],
      amount,
      slipDataUrl,
      submittedAt: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      status: 'pending'
    })
  }

  const confirmPaymentLog = (code: string, logId: string): void => {
    const session = byCode(code)
    if (!session) return
    const log = session.paymentLogs.find((x: FlowPaymentLog): boolean => x.id === logId)
    if (!log || log.status !== 'pending') return
    for (const id of log.coverIds) {
      const player = playerById(session, id)
      session.payments[id] = { amountPaid: player.cost, paidBy: log.payerId }
    }
    log.status = 'confirmed'
    autoSettle(session)
  }

  const rejectPaymentLog = (code: string, logId: string): void => {
    const session = byCode(code)
    if (!session) return
    const log = session.paymentLogs.find((x: FlowPaymentLog): boolean => x.id === logId)
    if (log && log.status === 'pending') log.status = 'rejected'
  }

  const closeSettlement = (code: string): void => {
    const session = byCode(code)
    if (!session) return
    session.settlement = 'settled'
  }

  interface PayerGroup {
    payerId: string
    total: number
    covers: { playerId: string, amount: number }[]
  }

  const payerGroups = (session: FlowSession): PayerGroup[] => {
    const groups = new Map<string, { playerId: string, amount: number }[]>()
    for (const [playerId, payment] of Object.entries(session.payments)) {
      if (payment.amountPaid <= 0) continue
      const list = groups.get(payment.paidBy) ?? []
      list.push({ playerId, amount: payment.amountPaid })
      groups.set(payment.paidBy, list)
    }
    return [...groups.entries()]
      .map(([payerId, covers]: [string, { playerId: string, amount: number }[]]): PayerGroup => ({
        payerId,
        total: covers.reduce((sum: number, x: { amount: number }): number => sum + x.amount, 0),
        covers
      }))
      .sort((a: { total: number }, b: { total: number }): number => b.total - a.total)
  }

  const bestPair = (session: FlowSession): { names: string, wins: number, games: number } | null => {
    const tally = new Map<string, { wins: number, games: number }>()
    for (const game of session.games) {
      for (const side of [game.teamA, game.teamB] as const) {
        if (side.length !== 2) continue
        const key = [...side].sort().join('|')
        const entry = tally.get(key) ?? { wins: 0, games: 0 }
        entry.games += 1
        const won = (side === game.teamA) === (game.scoreA > game.scoreB)
        if (won) entry.wins += 1
        tally.set(key, entry)
      }
    }
    let bestKey = ''
    let best: { wins: number, games: number } | null = null
    for (const [key, entry] of tally) {
      if (!best || entry.wins > best.wins) {
        best = entry
        bestKey = key
      }
    }
    if (!best || bestKey === '') return null
    const names = bestKey
      .split('|')
      .map((id: string): string => playerById(session, id).name)
      .join(' + ')
    return { names, wins: best.wins, games: best.games }
  }

  // Elo over every ended session's games, name-based identity, margin-weighted.
  // Guests (only-ever-guest names) are rated provisionally but excluded from the ladder.
  const clubRanking = (): ClubRankRow[] => {
    const ratings: Record<string, number> = { ...clubBaseRatings }
    const stats: Record<string, { games: number, wins: number }> = {}
    const memberNames = new Set<string>()
    const guestNames = new Set<string>()
    for (const session of sessions.value) {
      for (const player of session.roster) {
        if (player.isGuest) guestNames.add(player.name)
        else memberNames.add(player.name)
      }
    }
    const ended = [...sessions.value].reverse()
      .filter((x: FlowSession): boolean => x.status === 'ended')
    for (const session of ended) {
      const nameOf = (id: string): string => playerById(session, id).name
      for (const game of session.games) {
        const teamA = game.teamA.map(nameOf)
        const teamB = game.teamB.map(nameOf)
        const ratingOf = (name: string): number => ratings[name] ?? 1000
        const avg = (team: string[]): number =>
          team.reduce((sum: number, n: string): number => sum + ratingOf(n), 0) / team.length
        const expectedA = 1 / (1 + 10 ** ((avg(teamB) - avg(teamA)) / 400))
        const aWon = game.scoreA > game.scoreB
        const margin = Math.abs(game.scoreA - game.scoreB)
        const k = 32 * (1 + (margin / 21) * 0.5) // margin-weighted per 07-rank
        const deltaA = k * ((aWon ? 1 : 0) - expectedA)
        for (const name of teamA) ratings[name] = ratingOf(name) + deltaA
        for (const name of teamB) ratings[name] = ratingOf(name) - deltaA
        for (const name of [...teamA, ...teamB]) {
          const entry = stats[name] ?? { games: 0, wins: 0 }
          entry.games += 1
          if ((aWon && teamA.includes(name)) || (!aWon && teamB.includes(name))) entry.wins += 1
          stats[name] = entry
        }
      }
    }
    const rows: ClubRankRow[] = [...memberNames]
      .map((name: string): ClubRankRow => {
        const rating = Math.round(ratings[name] ?? 1000)
        const stat = stats[name] ?? { games: 0, wins: 0 }
        const tier = tierOf(rating)
        return {
          name,
          rating,
          delta: Math.round(rating - (clubBaseRatings[name] ?? 1000)),
          games: stat.games,
          wins: stat.wins,
          winRate: stat.games > 0 ? Math.round((stat.wins / stat.games) * 100) : 0,
          tier: tier.tier,
          division: tier.division,
          isGod: false
        }
      })
      .sort((a: ClubRankRow, b: ClubRankRow): number => b.rating - a.rating)
    // God: #1 among those who reached Diamond 3 (07-rank)
    const diamond3 = rows.filter((x: ClubRankRow): boolean => x.tier === 'Diamond' && x.division === 3)
    if (diamond3.length > 0 && rows[0] === diamond3[0]) rows[0].isGod = true
    return rows
  }

  return {
    sessions,
    currentUserName,
    byCode,
    playerById,
    waitingQueue,
    updateCosts,
    shuttleTotal,
    createSession,
    toPreparing,
    revertToRecruiting,
    startSession,
    recordGame,
    reshuffleCourt,
    reshuffleAllCourts,
    addCourt,
    fillCourt,
    removeCourt,
    addLatecomer,
    checkInLatecomer,
    clubMemberNames,
    lockPair,
    unlockPair,
    endSession,
    startCollection,
    markPaid,
    unmarkPaid,
    closeSettlement,
    submitPaymentLog,
    confirmPaymentLog,
    rejectPaymentLog,
    outstanding,
    hasPendingSlip,
    debtOf,
    payerGroups,
    bestPair,
    clubRanking
  }
}, {
  // survive page reloads within the tab (prototype only) — close the tab to reset seeds.
  // afterHydrate backfills fields added after the state was persisted, so old state
  // never crashes pages when FlowSession's shape grows
  persist: {
    key: 'prototypeFlow-v10',
    storage: sessionStorage,
    afterHydrate: (ctx: PiniaPluginContext): void => {
      const store = ctx.store as unknown as { sessions: FlowSession[], currentUserName: string }
      if (!store.currentUserName) store.currentUserName = 'บอส'
      for (const session of store.sessions ?? []) {
        session.config ??= {
          format: '2v2',
          rotationMode: 'rotation',
          queueOrder: 'p-based',
          skillBalanced: true,
          avoidRepeat: true,
          maxWinStreak: 3
        }
        session.lockedPairs ??= []
        session.courts ??= []
        session.games ??= []
        session.courtFee ??= 0
        session.courtFeeSplit ??= 'equal'
        session.managementFee ??= 0
        session.shuttles ??= [{ count: 0, pricePer: 30 }]
        session.shuttleSplit ??= 'by-games'
        session.others ??= []
        session.settlement ??= 'none'
        session.payments ??= {}
        session.paymentLogs ??= []
        session.promptPay ??= ''
        for (const player of session.roster ?? []) {
          player.queueSeed ??= 0
          player.waitSec ??= 0
          player.wins ??= 0
          player.pointsFor ??= 0
          player.pointsAgainst ??= 0
          player.cost ??= 0
        }
      }
    }
  }
})
