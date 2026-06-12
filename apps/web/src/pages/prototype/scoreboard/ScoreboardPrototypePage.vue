<template>
  <!-- PROTOTYPE — end-of-Session Scoreboard + money, computed from FlowStore. Throwaway. -->
  <div class="mx-auto min-h-screen max-w-2xl p-3 pb-24 sm:p-4">
    <header class="mb-4 flex items-center gap-2 sm:gap-3">
      <img
        alt="logo"
        class="size-10 shrink-0 sm:size-12"
        src="/logo.png">
      <div class="min-w-0">
        <h1 class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-base font-bold sm:text-lg">
          <span class="truncate">สรุปผล — {{ session.place }}</span>
          <Tag
            class="shrink-0 !px-1.5 !py-0 !text-[10px]"
            severity="secondary"
            value="จบแล้ว" />
        </h1>
        <p class="text-[11px] text-surface-500 sm:text-xs">
          {{ session.date }} · {{ session.time }} · {{ totalGames }} เกม ·
          {{ rows.length }} คน (Guest {{ guestCount }}) · รหัส {{ session.code }}
        </p>
      </div>
    </header>

    <!-- best pair highlight -->
    <Card
      v-if="pair"
      class="mb-4 !border-2 !border-amber-300">
      <template #content>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-amber-600">
              🏆 Best Pair ของรอบนี้
            </p>
            <p class="text-lg font-bold">
              {{ pair.names }}
            </p>
            <p class="text-xs text-surface-500">
              ชนะ {{ pair.wins }} จาก {{ pair.games }} เกมที่จับคู่กัน
            </p>
          </div>
          <span class="text-4xl">🏸</span>
        </div>
      </template>
    </Card>

    <!-- scoreboard — same component as the play console -->
    <div class="mb-4">
      <StatsCard
        :players="rows"
        :show-status="false" />
    </div>

    <!-- money lives on the settlement page -->
    <Card class="mb-4">
      <template #content>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="flex items-center gap-2 text-sm text-surface-500">
            ค่าใช้จ่าย / เก็บเงิน
            <Tag
              :severity="settlementSeverity"
              :value="settlementLabel"
              class="!px-1.5 !py-0 !text-[10px]" />
          </p>
          <RouterLink :to="`/prototype/settlement?code=${session.code}`">
            <Button
              :label="session.settlement === 'none' ? 'เรียกเก็บเงิน →' : 'เปิดสลิป →'"
              size="small" />
          </RouterLink>
        </div>
      </template>
    </Card>

    <div class="flex gap-2">
      <RouterLink
        class="flex-1"
        to="/prototype/rank">
        <Button
          label="ดู Rank ก๊วน →"
          fluid />
      </RouterLink>
      <SecondaryButton
        class="flex-1"
        label="แชร์เข้ากลุ่ม LINE" />
    </div>

    <PrototypeNav />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePrototypeFlowStore } from '../FlowStore'
import StatsCard from '../play-console/partials/StatsCard.vue'
import PrototypeNav from '../PrototypeNav.vue'
import type { FlowPlayer, FlowSession } from '../FlowStore'

const route = useRoute()
const flow = usePrototypeFlowStore()

const session = computed((): FlowSession => {
  const code = String(route.query.code ?? '')
  return flow.byCode(code)
    ?? flow.sessions.find((s: FlowSession): boolean => s.status === 'ended')
    ?? flow.sessions[0]
})

const rows = computed((): FlowPlayer[] =>
  session.value.roster
    .filter((x: FlowPlayer): boolean => x.checkedIn && x.realGames > 0)
    .sort((a: FlowPlayer, b: FlowPlayer): number =>
      b.wins - a.wins || (b.pointsFor - b.pointsAgainst) - (a.pointsFor - a.pointsAgainst)))

const guestCount = computed((): number =>
  rows.value.filter((x: FlowPlayer): boolean => x.isGuest).length)

const totalGames = computed((): number => {
  if (session.value.games.length > 0) return session.value.games.length
  // seeded sessions may carry stats without per-game records
  return Math.round(rows.value.reduce((sum: number, x: FlowPlayer): number => sum + x.realGames, 0) / 4)
})

const pair = computed((): { names: string, wins: number, games: number } | null =>
  flow.bestPair(session.value))

const settlementLabel = computed((): string => {
  if (session.value.settlement === 'collecting') return 'เรียกเก็บเงิน'
  if (session.value.settlement === 'settled') return 'สำเร็จ'
  return 'ยังไม่เก็บ'
})

const settlementSeverity = computed((): string => {
  if (session.value.settlement === 'collecting') return 'warn'
  if (session.value.settlement === 'settled') return 'success'
  return 'secondary'
})
</script>
