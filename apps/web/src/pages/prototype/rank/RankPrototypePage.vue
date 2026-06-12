<template>
  <!-- PROTOTYPE — Club Rank computed live from FlowStore games (Elo + Tier + God). Throwaway. -->
  <div class="mx-auto min-h-screen max-w-2xl p-3 pb-24 sm:p-4">
    <header class="mb-4 flex items-center gap-3">
      <img
        alt="logo"
        class="size-12"
        src="/logo.png">
      <div>
        <h1 class="text-lg font-bold">
          Rank ก๊วนแบดบ้านเรา
        </h1>
        <p class="text-xs text-surface-500">
          Elo จากผลเกมจริง (+ ฐานสะสมเดิม) · เฉพาะ Member (Guest ไม่มี Rank) · อัปเดตเมื่อจบรายการ
        </p>
      </div>
    </header>

    <!-- God seat -->
    <Card
      v-if="god"
      class="mb-4 !border-2 !border-amber-400 !bg-gradient-to-r !from-amber-50 !to-yellow-50">
      <template #content>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-4xl">👑</span>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-amber-600">
                God — หนึ่งเดียวของก๊วน
              </p>
              <p class="text-xl font-black">
                {{ god.name }}
              </p>
              <p class="text-xs text-surface-500">
                rating {{ god.rating.toLocaleString() }}
                <template v-if="god.games > 0">
                  · ชนะ {{ god.winRate }}% ({{ god.games }} เกมในแอป)
                </template>
              </p>
            </div>
          </div>
          <Tag
            severity="warn"
            value="#1" />
        </div>
      </template>
    </Card>
    <Card
      v-else
      class="mb-4 !border-2 !border-dashed !border-surface-200">
      <template #content>
        <p class="text-center text-sm text-surface-400">
          👑 ที่นั่ง God ว่าง — ต้องถึง Diamond 3 และเป็นที่ 1 ของก๊วน
        </p>
      </template>
    </Card>

    <!-- ladder -->
    <div class="flex flex-col gap-4">
      <section
        v-for="group in ladder"
        :key="group.tier">
        <h2 class="mb-2 flex items-center gap-2 text-sm font-semibold">
          <span>{{ group.emoji }}</span>
          <span>{{ group.tier }}</span>
          <span class="text-xs font-normal text-surface-400">{{ group.members.length }} คน</span>
        </h2>
        <div class="flex flex-col gap-1.5">
          <div
            v-for="member in group.members"
            :key="member.name"
            class="flex items-center justify-between rounded-lg border border-surface-200 px-3 py-2">
            <div class="flex items-center gap-3">
              <span class="w-7 text-center font-mono text-sm text-surface-400">#{{ rankOf(member) }}</span>
              <div>
                <p class="flex items-center gap-1.5 text-sm font-medium">
                  {{ member.name }}
                  <Tag
                    :value="`div ${member.division}`"
                    class="!px-1.5 !py-0 !text-[10px]"
                    severity="secondary" />
                  <span v-if="member.isGod">👑</span>
                </p>
                <p class="text-xs text-surface-500">
                  {{ member.games }} เกมในแอป<template v-if="member.games > 0">
                    · ชนะ {{ member.winRate }}%
                  </template>
                </p>
              </div>
            </div>
            <div class="text-right">
              <p class="font-mono text-sm font-semibold">
                {{ member.rating.toLocaleString() }}
              </p>
              <p
                :class="member.delta >= 0 ? 'text-primary-600' : 'text-red-500'"
                class="font-mono text-xs">
                {{ member.delta >= 0 ? '+' : '' }}{{ member.delta }}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <PrototypeNav />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'
import type { ClubRankRow } from '../FlowStore'

const flow = usePrototypeFlowStore()

const rows = computed((): ClubRankRow[] => flow.clubRanking())

const god = computed((): ClubRankRow | null =>
  rows.value.find((x: ClubRankRow): boolean => x.isGod) ?? null)

const rankOf = (member: ClubRankRow): number =>
  rows.value.findIndex((x: ClubRankRow): boolean => x.name === member.name) + 1

interface TierGroup {
  tier: string
  emoji: string
  members: ClubRankRow[]
}

const TIERS: { tier: string, emoji: string }[] = [
  { tier: 'Diamond', emoji: '💎' },
  { tier: 'Platinum', emoji: '🟩' },
  { tier: 'Gold', emoji: '🟨' },
  { tier: 'Silver', emoji: '⬜' },
  { tier: 'Bronze', emoji: '🟫' },
  { tier: 'Iron', emoji: '🟤' }
]

const ladder = computed((): TierGroup[] =>
  TIERS
    .map((t: { tier: string, emoji: string }): TierGroup => ({
      ...t,
      members: rows.value.filter((x: ClubRankRow): boolean => x.tier === t.tier && !x.isGod)
    }))
    .filter((g: TierGroup): boolean => g.members.length > 0))
</script>
