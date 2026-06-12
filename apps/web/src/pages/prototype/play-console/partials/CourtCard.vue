<template>
  <!-- PROTOTYPE partial — court card: teams left/right, per-player pause,
       per-court reshuffle + end-game. Throwaway. -->
  <Card pt:body="p-3 sm:p-5">
    <template #title>
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm font-semibold sm:text-base">สนาม {{ court.id }}</span>
        <div class="flex items-center gap-2">
          <Tag
            v-if="court.streak > 0"
            :value="`ชนะติด ${court.streak}`"
            class="!px-1.5 !py-0 !text-[10px]"
            severity="warn" />
          <Badge :value="`${court.minutes} นาที`" />
          <button
            class="grid size-6 place-items-center rounded-full text-surface-400 hover:bg-red-50 hover:text-red-600"
            title="ปิดสนามนี้ — ผู้เล่นกลับเข้าคิว"
            type="button"
            @click="emit('remove')">
            ✕
          </button>
        </div>
      </div>
    </template>
    <template #content>
      <div
        v-if="isEmpty"
        class="grid place-items-center gap-2 rounded-lg border-2 border-dashed border-surface-200 p-6">
        <span class="text-sm text-surface-400">สนามว่าง — ทั้งสนามเข้าคิวไปแล้ว</span>
        <Button
          label="ดึงคิวใหม่ลงสนาม"
          size="small"
          @click="emit('fill')" />
      </div>
      <div
        v-else
        class="flex flex-col gap-3">
        <div class="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-1.5 sm:gap-2">
          <div class="flex min-w-0 flex-col gap-2 rounded-lg bg-surface-100 p-1.5 sm:p-2">
            <PlayerSlot
              v-for="player in teamA"
              :key="player.id"
              :disabled="!canPause"
              :player="player"
              @pause="emit('pause-player', $event)" />
          </div>
          <div class="grid place-items-center px-0.5 text-xs font-black text-surface-300 sm:px-1 sm:text-sm">
            VS
          </div>
          <div class="flex min-w-0 flex-col gap-2 rounded-lg bg-surface-100 p-1.5 sm:p-2">
            <PlayerSlot
              v-for="player in teamB"
              :key="player.id"
              :disabled="!canPause"
              :player="player"
              @pause="emit('pause-player', $event)" />
          </div>
        </div>
        <div class="flex gap-1.5 sm:gap-2">
          <SecondaryButton
            class="flex-1 !px-2"
            label="จัดใหม่"
            size="small"
            @click="emit('reshuffle')" />
          <Button
            class="flex-[2] !px-2"
            label="จบเกม — กรอกแต้ม"
            size="small"
            @click="emit('end-game')" />
        </div>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PlayerSlot from './PlayerSlot.vue'
import type { ProtoCourt, ProtoPlayer } from '../mock'

const props = defineProps<{
  court: ProtoCourt
  teamA: ProtoPlayer[]
  teamB: ProtoPlayer[]
  canPause: boolean
}>()

const isEmpty = computed((): boolean => props.teamA.length === 0 && props.teamB.length === 0)

const emit = defineEmits<{
  'end-game': []
  'reshuffle': []
  'remove': []
  'fill': []
  'pause-player': [playerId: string]
}>()
</script>
