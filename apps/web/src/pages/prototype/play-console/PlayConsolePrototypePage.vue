<template>
  <!-- PROTOTYPE — the Playing console, backed by the in-memory FlowStore so the
       whole frontend flow (create → roster → play → scoreboard) is playable.
       Throwaway route /prototype/play-console?code=X. See NOTES.md. -->
  <div class="mx-auto min-h-screen max-w-7xl p-3 pb-24 sm:p-4">
    <header class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2 sm:gap-3">
        <img
          alt="logo"
          class="size-10 shrink-0 sm:size-12"
          src="/logo.png">
        <div class="min-w-0">
          <h1 class="truncate text-base font-bold sm:text-lg">
            {{ session.place }}
          </h1>
          <p class="text-[11px] text-surface-500 sm:text-xs">
            รหัส {{ session.code }} · {{ session.config.format }} · {{ modeLabel }} · คิว{{ queueLabel }} ·
            {{ session.games.length }} เกมแล้ว
          </p>
        </div>
      </div>
      <div class="flex w-full gap-2 sm:w-auto">
        <SecondaryButton
          class="flex-1 sm:flex-none"
          label="สลับสนาม"
          size="small"
          @click="reshuffleAll()" />
        <Button
          class="flex-1 sm:flex-none"
          label="จบ Session"
          severity="danger"
          size="small"
          @click="onEndSession()" />
      </div>
    </header>

    <!-- mobile: tabs -->
    <Tabs
      class="lg:hidden"
      value="courts"
      scrollable>
      <Tablist>
        <Tab value="courts">
          สนาม
        </Tab>
        <Tab value="queue">
          คิว ({{ waiting.length }})
        </Tab>
        <Tab value="stats">
          Scoreboard
        </Tab>
      </Tablist>
      <Tabpanels class="!px-1 !pb-2 sm:!px-[1.125rem] sm:!pb-[1.125rem]">
        <Tabpanel value="courts">
          <div class="flex flex-col gap-3 pt-3">
            <CourtCard
              v-for="court in courtViews"
              :key="court.id"
              :can-pause="waiting.length > 0"
              :court="court"
              :team-a="byIds(court.teamA)"
              :team-b="byIds(court.teamB)"
              @end-game="openScore(court.id)"
              @fill="onFillCourt(court.id)"
              @pause-player="pauseOnCourt(court.id, $event)"
              @remove="onRemoveCourt(court.id)"
              @reshuffle="onReshuffleCourt(court.id)" />
            <SecondaryButton
              class="w-full"
              label="+ เพิ่มสนาม (ดึงจากคิว)"
              size="small"
              @click="onAddCourt()" />
          </div>
        </Tabpanel>
        <Tabpanel value="queue">
          <div class="pt-3">
            <div class="mb-2 flex items-center gap-2">
              <span class="text-xs text-surface-400">ลำดับคิว:</span>
              <Selectbutton
                v-model="session.config.queueOrder"
                :allow-empty="false"
                :options="queueOrderOptions"
                option-label="label"
                option-value="value"
                size="small" />
            </div>
            <QueueSection
              :away="away"
              :locked-ids="lockedIds"
              :waiting="waiting"
              @add-latecomer="latecomerOpen = true"
              @manage-locks="locksOpen = true"
              @pause="pauseInQueue($event)"
              @resume="resumeFromAway($event)" />
          </div>
        </Tabpanel>
        <Tabpanel value="stats">
          <div class="pt-3">
            <StatsCard :players="activePlayers" />
          </div>
        </Tabpanel>
      </Tabpanels>
    </Tabs>

    <!-- ipad/desktop: columns -->
    <div class="hidden gap-4 lg:grid lg:grid-cols-[1.2fr_1fr] xl:grid-cols-[1.3fr_1fr_1fr]">
      <section>
        <h2 class="mb-2 text-sm font-semibold text-surface-500">
          สนาม ({{ courtViews.length }})
        </h2>
        <div class="flex flex-col gap-3">
          <CourtCard
            v-for="court in courtViews"
            :key="court.id"
            :can-pause="waiting.length > 0"
            :court="court"
            :team-a="byIds(court.teamA)"
            :team-b="byIds(court.teamB)"
            @end-game="openScore(court.id)"
            @fill="onFillCourt(court.id)"
            @pause-player="pauseOnCourt(court.id, $event)"
            @remove="onRemoveCourt(court.id)"
            @reshuffle="onReshuffleCourt(court.id)" />
          <SecondaryButton
            class="w-full"
            label="+ เพิ่มสนาม (ดึงจากคิว)"
            size="small"
            @click="onAddCourt()" />
        </div>
      </section>
      <section>
        <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-surface-500">
            คิว
          </h2>
          <div class="flex items-center gap-1.5">
            <span class="text-xs text-surface-400">ลำดับ:</span>
            <Selectbutton
              v-model="session.config.queueOrder"
              :allow-empty="false"
              :options="queueOrderOptions"
              option-label="label"
              option-value="value"
              size="small" />
          </div>
        </div>
        <QueueSection
          :away="away"
          :locked-ids="lockedIds"
          :waiting="waiting"
          @add-latecomer="latecomerOpen = true"
          @manage-locks="locksOpen = true"
          @pause="pauseInQueue($event)"
          @resume="resumeFromAway($event)" />
      </section>
      <section class="lg:col-span-2 xl:col-span-1">
        <StatsCard :players="activePlayers" />
      </section>
    </div>

    <ScoreDialog
      :court="activeCourtView"
      :team-a-label="activeCourtView ? names(byIds(activeCourtView.teamA)) : ''"
      :team-b-label="activeCourtView ? names(byIds(activeCourtView.teamB)) : ''"
      :visible="scoreOpen"
      @saved="onScoreSaved($event)"
      @update:visible="scoreOpen = $event" />

    <Dialog
      :visible="latecomerOpen"
      class="w-[24rem] max-w-[95vw]"
      header="เพิ่มคนมาช้า"
      modal
      @update:visible="latecomerOpen = $event">
      <div class="flex flex-col gap-3">
        <Selectbutton
          v-model="latecomerSource"
          :allow-empty="false"
          :options="sourceOptions"
          option-label="label"
          option-value="value" />

        <div
          v-if="latecomerSource === 'signed'"
          class="flex flex-col gap-1.5">
          <label class="text-sm font-medium">คนที่ลงชื่อไว้แต่ยังไม่เช็คอิน (เลือกได้หลายคน)</label>
          <Multiselect
            v-model="latecomerSignedIds"
            :max-selected-labels="3"
            :option-label="signedLabel"
            :options="signedNotArrived"
            option-value="id"
            placeholder="เลือกคน"
            size="small" />
          <small class="text-xs text-surface-400">Member ที่ลงชื่อไว้ — ได้ rank ตามปกติ</small>
        </div>

        <div
          v-else-if="latecomerSource === 'member'"
          class="flex flex-col gap-1.5">
          <label class="text-sm font-medium">สมาชิกก๊วน (ไม่ได้ลงชื่อ แต่อยู่ในกลุ่ม LINE)</label>
          <div class="flex gap-2">
            <Select
              v-model="latecomerMemberName"
              :options="clubMembersNotInRoster"
              class="flex-1"
              placeholder="เลือกสมาชิก"
              size="small" />
            <Select
              v-model="latecomerClass"
              :options="classLadder"
              class="w-20"
              size="small" />
          </div>
          <small class="text-xs text-surface-400">เพิ่มเป็น Member — ได้ rank ตามปกติ (มี LINE identity ในก๊วนอยู่แล้ว)</small>
        </div>

        <div
          v-else
          class="flex gap-2">
          <Inputtext
            v-model="latecomerName"
            class="flex-1"
            placeholder="ชื่อ (คนนอก ไม่มี LINE ในกลุ่ม)" />
          <Select
            v-model="latecomerClass"
            :options="classLadder"
            class="w-20"
            size="small" />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium">คิวเริ่มต้น</label>
          <Selectbutton
            v-model="latecomerCatchUp"
            :allow-empty="false"
            :options="seedOptions"
            option-label="label"
            option-value="value" />
          <small class="text-xs text-surface-400">
            seed มีผลแค่ลำดับคิว — เงิน/สถิติ/rating นับจากเกมจริงเท่านั้น
          </small>
        </div>
      </div>
      <div class="mt-4 flex justify-end gap-2">
        <SecondaryButton
          label="ยกเลิก"
          @click="latecomerOpen = false" />
        <Button
          :disabled="latecomerTargetName === ''"
          label="เพิ่มเข้าคิว"
          @click="confirmLatecomer()" />
      </div>
    </Dialog>

    <Dialog
      :visible="locksOpen"
      class="w-[24rem] max-w-[95vw]"
      header="ล็อคคู่ซ้อม"
      modal
      @update:visible="locksOpen = $event">
      <div class="flex flex-col gap-3">
        <p class="text-xs text-surface-400">
          คู่ที่ล็อคจะอยู่ทีมเดียวกันเสมอ และถูกดึงลงสนามด้วยกันเมื่อถึงคิว (1 คนล็อคได้คู่เดียว)
        </p>
        <div class="flex items-center gap-2">
          <Select
            v-model="lockA"
            :options="lockablePlayers"
            class="flex-1"
            option-label="name"
            option-value="id"
            placeholder="คนที่ 1"
            size="small" />
          <span class="text-surface-400">🔗</span>
          <Select
            v-model="lockB"
            :options="lockablePlayers"
            class="flex-1"
            option-label="name"
            option-value="id"
            placeholder="คนที่ 2"
            size="small" />
        </div>
        <Button
          :disabled="!lockA || !lockB || lockA === lockB"
          label="ล็อคคู่นี้"
          size="small"
          @click="onLockPair()" />
        <div
          v-if="session.lockedPairs.length > 0"
          class="flex flex-col gap-1.5">
          <p class="text-xs font-semibold text-surface-500">
            คู่ที่ล็อคอยู่
          </p>
          <div
            v-for="(pair, index) in session.lockedPairs"
            :key="`${pair[0]}-${pair[1]}`"
            class="flex items-center justify-between rounded-lg border border-surface-200 px-3 py-1.5 text-sm">
            <span>🔗 {{ byId(pair[0]).name }} + {{ byId(pair[1]).name }}</span>
            <button
              class="rounded px-2 py-0.5 text-xs text-surface-400 hover:bg-red-50 hover:text-red-600"
              type="button"
              @click="onUnlockPair(index)">
              ปลดล็อค
            </button>
          </div>
        </div>
        <p
          v-else
          class="rounded-lg border border-dashed border-surface-200 p-3 text-center text-xs text-surface-400">
          ยังไม่มีคู่ที่ล็อค
        </p>
      </div>
    </Dialog>

    <Toast />
    <ConfirmDialog />
    <PrototypeNav />
  </div>
</template>

<script setup lang="ts">
import { useConfirm, useToast } from '@repo/primevue-volt'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'
import CourtCard from './partials/CourtCard.vue'
import QueueSection from './partials/QueueSection.vue'
import StatsCard from './partials/StatsCard.vue'
import ScoreDialog from './ScoreDialog.vue'
import type { FlowCourt, FlowPlayer, FlowSession } from '../FlowStore'
import type { ProtoCourt } from './mock'

const route = useRoute()
const router = useRouter()
const flow = usePrototypeFlowStore()
const toast = useToast()
const confirm = useConfirm()

const session = computed((): FlowSession => {
  const code = String(route.query.code ?? '')
  return flow.byCode(code)
    ?? flow.sessions.find((s: FlowSession): boolean => s.status === 'playing')
    ?? flow.sessions[0]
})

const activePlayers = computed((): FlowPlayer[] =>
  session.value.roster.filter((x: FlowPlayer): boolean => x.checkedIn))

const waiting = computed((): FlowPlayer[] => flow.waitingQueue(session.value))

const away = computed((): FlowPlayer[] =>
  session.value.roster.filter((x: FlowPlayer): boolean => x.status === 'away'))

// view model: FlowCourt(seconds) -> ProtoCourt(minutes) the partials expect
const courtViews = computed((): ProtoCourt[] =>
  session.value.courts.map((court: FlowCourt): ProtoCourt => ({
    id: court.id,
    teamA: court.teamA,
    teamB: court.teamB,
    minutes: Math.floor(court.seconds / 60),
    streak: court.streak
  })))

const byId = (id: string): FlowPlayer => flow.playerById(session.value, id)
const byIds = (ids: string[]): FlowPlayer[] => ids.map(byId)

const names = (team: FlowPlayer[]): string =>
  team.map((x: FlowPlayer): string => x.name).join(' + ')

const modeLabel = computed((): string => {
  const mode = session.value.config.rotationMode
  if (mode === 'rotation') return 'Rotation'
  if (mode === 'winner-stays') return `Winner Stays (ติดได้ ${session.value.config.maxWinStreak})`
  return 'Play Streak'
})

const queueLabel = computed((): string =>
  session.value.config.queueOrder === 'p-based' ? 'ตามเกม (P)' : 'ตามเวลารอ')

// queueOrder may change mid-session — effective immediately on the queue view,
// applied to picks from the next rotation (05-rotation-queue)
const queueOrderOptions: { label: string, value: string }[] = [
  { label: 'ตามเกม (P)', value: 'p-based' },
  { label: 'ตามเวลารอ', value: 'waiting-time' }
]

watch((): string => session.value.config.queueOrder, (order: string): void => {
  notify(`เปลี่ยนลำดับคิวเป็น "${order === 'p-based' ? 'ตามเกม (P)' : 'ตามเวลารอ'}" — มีผลตั้งแต่รอบถัดไป`)
})

const notify = (detail: string): void =>
  toast.add({ severity: 'success', summary: 'อัปเดต', detail, life: 3000 })

// --- pause / resume ---

const pauseInQueue = (playerId: string): void => {
  byId(playerId).status = 'away' // wait clock freezes (tick skips away)
  notify(`${byId(playerId).name} พัก — เวลารอหยุดนับ`)
}

const resumeFromAway = (playerId: string): void => {
  byId(playerId).status = 'waiting' // resumes from the frozen wait value
  notify(`${byId(playerId).name} กลับมารอคิว — นับเวลารอต่อจากเดิม`)
}

const pauseOnCourt = (courtId: number, playerId: string): void => {
  const court = session.value.courts.find((x: FlowCourt): boolean => x.id === courtId)
  const substitute = waiting.value[0]
  if (!court || !substitute) return
  const swap = (team: string[]): void => {
    const index = team.indexOf(playerId)
    if (index !== -1) team.splice(index, 1, substitute.id)
  }
  swap(court.teamA)
  swap(court.teamB)
  substitute.status = 'playing'
  substitute.waitSec = 0
  const rester = byId(playerId)
  rester.status = 'away'
  rester.waitSec = 0
  notify(`${rester.name} พักกลางเกม — ${substitute.name} ลงแทน เล่นต่อจากแต้มเดิม`)
}

// --- reshuffle ---

const onReshuffleCourt = (courtId: number): void => {
  flow.reshuffleCourt(session.value.code, courtId)
  const court = session.value.courts.find((x: FlowCourt): boolean => x.id === courtId)
  if (court) notify(`สนาม ${courtId} จัดคู่ใหม่: ${names(byIds(court.teamA))} vs ${names(byIds(court.teamB))}`)
}

const reshuffleAll = (): void => {
  confirm.require({
    header: 'สลับสนามทั้งหมด?',
    message: 'เคลียร์คิวและทุกสนาม แล้วสุ่มคนลงใหม่ทั้งหมด'
      + (session.value.config.skillBalanced ? ' (Skill-Balanced: ถ่วงทีมตาม Class)' : ''),
    acceptProps: { label: 'สลับเลย' },
    rejectProps: { label: 'ยกเลิก', severity: 'secondary' },
    accept: (): void => {
      flow.reshuffleAllCourts(session.value.code)
      notify(session.value.config.skillBalanced
        ? 'สุ่มใหม่ทั้งหมด + ถ่วงทีมตาม Class (แกร่งสุด+อ่อนสุด vs คู่กลาง) แล้ว'
        : 'เคลียร์คิว สุ่มคนลงสนามใหม่ทั้งหมดแล้ว')
    }
  })
}

// --- score / rotation ---

const scoreOpen = ref<boolean>(false)
const activeCourtId = ref<number | null>(null)

const activeCourtView = computed((): ProtoCourt | null =>
  courtViews.value.find((x: ProtoCourt): boolean => x.id === activeCourtId.value) ?? null)

const openScore = (courtId: number): void => {
  activeCourtId.value = courtId
  scoreOpen.value = true
}

const onScoreSaved = (result: { scoreA: number, scoreB: number, restCourt: boolean }): void => {
  if (activeCourtId.value === null) return
  const courtId = activeCourtId.value
  const nextNames = flow.recordGame(session.value.code, courtId, result.scoreA, result.scoreB, result.restCourt)
  if (result.restCourt) {
    notify(`บันทึก ${result.scoreA}:${result.scoreB} — ทั้งสนามเข้าคิว สนาม ${courtId} ว่าง กด "ดึงคิวใหม่" เมื่อพร้อม`)
  } else {
    notify(`บันทึก ${result.scoreA}:${result.scoreB} — สนาม ${courtId} รอบใหม่: ${nextNames}`)
  }
}

const onAddCourt = (): void => {
  const ok = flow.addCourt(session.value.code)
  if (ok) {
    const court = session.value.courts[session.value.courts.length - 1]
    notify(`เปิดสนาม ${court.id}: ${names(byIds([...court.teamA, ...court.teamB]))}`)
  } else {
    toast.add({ severity: 'warn', summary: 'เปิดสนามไม่ได้', detail: 'คนในคิวไม่พอ', life: 2500 })
  }
}

const onFillCourt = (courtId: number): void => {
  const ok = flow.fillCourt(session.value.code, courtId)
  if (ok) {
    const court = session.value.courts.find((x: FlowCourt): boolean => x.id === courtId)
    if (court) notify(`สนาม ${courtId} ลงชุดใหม่: ${names(byIds([...court.teamA, ...court.teamB]))}`)
  } else {
    toast.add({ severity: 'warn', summary: 'ดึงคิวไม่ได้', detail: 'คนในคิวไม่พอ', life: 2500 })
  }
}

const onRemoveCourt = (courtId: number): void => {
  confirm.require({
    header: `ลบสนาม ${courtId}?`,
    message: 'ผู้เล่นทั้ง 4 คนจะกลับเข้าคิว — เปิดสนามคืนได้จากปุ่มเพิ่มสนาม',
    acceptProps: { label: 'ลบสนาม', severity: 'danger' },
    rejectProps: { label: 'ยกเลิก', severity: 'secondary' },
    accept: (): void => {
      flow.removeCourt(session.value.code, courtId)
      notify(`ลบสนาม ${courtId} แล้ว — ผู้เล่นกลับเข้าคิว`)
    }
  })
}

// --- latecomer ---

const classLadder: string[] = ['BG-', 'BG', 'BG+', 'N-', 'N', 'N+', 'S-', 'S', 'S+', 'P-', 'P', 'P+', 'C-', 'C', 'C+']
const latecomerOpen = ref<boolean>(false)
const latecomerName = ref<string>('')
const latecomerClass = ref<string>('N')
const latecomerCatchUp = ref<boolean>(true)
const latecomerSource = ref<'signed' | 'member' | 'guest'>('signed')
const latecomerSignedIds = ref<string[]>([])
const latecomerMemberName = ref<string | null>(null)

const sourceOptions: { label: string, value: string }[] = [
  { label: 'ลงชื่อไว้แล้ว', value: 'signed' },
  { label: 'สมาชิกก๊วน', value: 'member' },
  { label: 'Guest ใหม่', value: 'guest' }
]

const signedNotArrived = computed((): FlowPlayer[] =>
  session.value.roster.filter((x: FlowPlayer): boolean => !x.checkedIn))

const signedLabel = (row: FlowPlayer): string => `${row.name} (${row.class})`

const clubMembersNotInRoster = computed((): string[] => {
  const inRoster = new Set(session.value.roster.map((x: FlowPlayer): string => x.name))
  return flow.clubMemberNames().filter((name: string): boolean => !inRoster.has(name))
})

// boolean options break PrimeVue's resolveFieldData (blank labels) — use objects
const seedOptions: { label: string, value: boolean }[] = [
  { label: 'ให้เล่นเร็ว (ตามเก็บ)', value: true },
  { label: 'ไม่ลัดคิว (ค่าเฉลี่ย P)', value: false }
]

const resetLatecomer = (): void => {
  latecomerOpen.value = false
  latecomerName.value = ''
  latecomerClass.value = 'N'
  latecomerCatchUp.value = true
  latecomerSignedIds.value = []
  latecomerMemberName.value = null
}

const doAddLatecomer = (): void => {
  let note: string
  let name: string
  if (latecomerSource.value === 'signed' && latecomerSignedIds.value.length > 0) {
    const names: string[] = []
    note = ''
    for (const id of latecomerSignedIds.value) {
      names.push(byId(id).name)
      note = flow.checkInLatecomer(session.value.code, id, latecomerCatchUp.value)
    }
    name = names.join(', ')
  } else if (latecomerSource.value === 'member' && latecomerMemberName.value) {
    name = latecomerMemberName.value
    note = flow.addLatecomer(session.value.code, name, latecomerClass.value, latecomerCatchUp.value, false)
  } else {
    name = latecomerName.value.trim()
    note = flow.addLatecomer(session.value.code, name, latecomerClass.value, latecomerCatchUp.value, true)
  }
  resetLatecomer()
  notify(`${name} เข้าคิวแล้ว — ${note}`)
}

const latecomerTargetName = computed((): string => {
  if (latecomerSource.value === 'signed') {
    return latecomerSignedIds.value.map((id: string): string => byId(id).name).join(', ')
  }
  if (latecomerSource.value === 'member') return latecomerMemberName.value ?? ''
  return latecomerName.value.trim()
})

const confirmLatecomer = (): void => {
  if (latecomerTargetName.value === '') return
  const names = latecomerSource.value === 'signed'
    ? latecomerSignedIds.value.map((id: string): string => byId(id).name)
    : [latecomerTargetName.value]
  const debtors = names
    .map((name: string): { name: string, debt: { amount: number, code: string } | null } =>
      ({ name, debt: flow.debtOf(name) }))
    .filter((x: { debt: { amount: number, code: string } | null }): boolean => x.debt !== null)
  if (debtors.length === 0) {
    doAddLatecomer()
    return
  }
  // outstanding-debt block with Host/Admin override (03-roster)
  confirm.require({
    header: 'มีคนค้างจ่าย',
    message: debtors
      .map((x: { name: string, debt: { amount: number, code: string } | null }): string =>
        `${x.name} ค้าง ${x.debt?.amount}฿ จากรายการ ${x.debt?.code}`)
      .join(' · ') + ' — ปกติลงชื่อเพิ่มไม่ได้จนกว่าจะจ่าย ยืนยันเพิ่มในฐานะ Host/Admin?',
    acceptProps: { label: 'เพิ่มทั้งที่ค้าง', severity: 'danger' },
    rejectProps: { label: 'ยกเลิก', severity: 'secondary' },
    accept: (): void => doAddLatecomer()
  })
}

// --- locked pairs ---

const locksOpen = ref<boolean>(false)
const lockA = ref<string | null>(null)
const lockB = ref<string | null>(null)

const lockablePlayers = computed((): FlowPlayer[] => activePlayers.value)

const lockedIds = computed((): string[] =>
  session.value.lockedPairs.flat())

const onLockPair = (): void => {
  if (!lockA.value || !lockB.value || lockA.value === lockB.value) return
  flow.lockPair(session.value.code, lockA.value, lockB.value)
  notify(`ล็อคคู่ ${byId(lockA.value).name} + ${byId(lockB.value).name} — จะอยู่ทีมเดียวกันเสมอ`)
  lockA.value = null
  lockB.value = null
}

const onUnlockPair = (index: number): void => {
  const pair = session.value.lockedPairs[index]
  if (pair) notify(`ปลดล็อค ${byId(pair[0]).name} + ${byId(pair[1]).name}`)
  flow.unlockPair(session.value.code, index)
}

const onEndSession = (): void => {
  const code = session.value.code
  confirm.require({
    header: 'จบ Session?',
    message: 'ปิดรายการ สรุปผล และอัปเดต Rank — ย้อนกลับไม่ได้',
    acceptProps: { label: 'จบ Session', severity: 'danger' },
    rejectProps: { label: 'ยกเลิก', severity: 'secondary' },
    accept: (): void => {
      flow.endSession(code)
      void router.push(`/prototype/scoreboard?code=${code}`)
    }
  })
}

// --- live clocks: waiting players' wait + court time; away frozen (per spec) ---

let timer: ReturnType<typeof setInterval> | undefined

onMounted((): void => {
  timer = setInterval((): void => {
    for (const player of session.value.roster) {
      if (player.status === 'waiting') player.waitSec += 1
    }
    for (const court of session.value.courts) court.seconds += 1
  }, 1000)
})

onBeforeUnmount((): void => clearInterval(timer))
</script>
