<template>
  <!-- PROTOTYPE partial — queue split into waiting vs resting, with admin
       pause/resume actions. Throwaway. -->
  <div class="flex flex-col gap-4 pt-3 lg:pt-0">
    <div>
      <h3 class="mb-2 text-xs font-semibold text-surface-500">
        รอคิว ({{ waiting.length }} คน)
      </h3>
      <div class="flex flex-col gap-2">
        <div
          v-for="(player, index) in waiting"
          :key="player.id"
          class="flex items-center justify-between gap-1.5 rounded-lg border border-surface-200 p-2 sm:p-2.5">
          <div class="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span class="w-5 shrink-0 text-center font-mono text-sm text-surface-400 sm:w-6">#{{ index + 1 }}</span>
            <div class="min-w-0">
              <div class="flex min-w-0 flex-wrap items-center gap-1.5 font-medium">
                {{ player.name }}
                <Tag
                  :value="player.class"
                  class="!px-1.5 !py-0 !text-[10px]"
                  severity="secondary" />
                <span
                  v-if="lockedIds.includes(player.id)"
                  title="ล็อคคู่ซ้อมอยู่">🔗</span>
              </div>
              <div class="text-[11px] text-surface-500 sm:text-xs">
                รอ {{ formatWait(player.waitSec) }} · เล่น {{ player.realGames }} เกม
              </div>
            </div>
          </div>
          <SecondaryButton
            class="shrink-0 !px-2"
            label="พัก"
            size="small"
            @click="emit('pause', player.id)" />
        </div>
        <p
          v-if="waiting.length === 0"
          class="rounded-lg border border-dashed border-surface-200 p-3 text-center text-xs text-surface-400">
          ไม่มีคนรอคิว
        </p>
        <div class="flex gap-2">
          <SecondaryButton
            class="flex-1"
            label="+ เพิ่มคนมาช้า"
            size="small"
            @click="emit('add-latecomer')" />
          <SecondaryButton
            class="flex-1"
            label="🔗 ล็อคคู่ซ้อม"
            size="small"
            @click="emit('manage-locks')" />
        </div>
      </div>
    </div>

    <div>
      <h3 class="mb-2 text-xs font-semibold text-amber-600">
        คนพัก ({{ away.length }} คน) — เวลารอหยุดนับ
      </h3>
      <div class="flex flex-col gap-2">
        <div
          v-for="player in away"
          :key="player.id"
          class="flex items-center justify-between gap-1.5 rounded-lg border border-amber-200 bg-amber-50 p-2 sm:p-2.5">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 font-medium">
              {{ player.name }}
              <Tag
                :value="player.class"
                class="!px-1.5 !py-0 !text-[10px]"
                severity="secondary" />
              <Tag
                class="!px-1.5 !py-0 !text-[10px]"
                severity="warn"
                value="พัก" />
            </div>
            <div class="text-xs text-surface-500">
              รอค้างที่ {{ formatWait(player.waitSec) }} · เล่น {{ player.realGames }} เกม
            </div>
          </div>
          <Button
            class="shrink-0 !px-2"
            label="กลับมารอ"
            size="small"
            @click="emit('resume', player.id)" />
        </div>
        <p
          v-if="away.length === 0"
          class="rounded-lg border border-dashed border-surface-200 p-3 text-center text-xs text-surface-400">
          ไม่มีคนพัก
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatWait } from '../mock'
import type { ProtoPlayer } from '../mock'

withDefaults(defineProps<{
  waiting: ProtoPlayer[]
  away: ProtoPlayer[]
  lockedIds?: string[]
}>(), {
  lockedIds: (): string[] => []
})

const emit = defineEmits<{
  'pause': [playerId: string]
  'resume': [playerId: string]
  'add-latecomer': []
  'manage-locks': []
}>()
</script>
