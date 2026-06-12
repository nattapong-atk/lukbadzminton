<template>
  <!-- PROTOTYPE partial — one on-court player row with a pause action. Throwaway. -->
  <div class="flex min-w-0 items-center justify-between gap-1">
    <span class="flex min-w-0 items-center gap-1">
      <span class="truncate text-xs font-medium sm:text-sm">{{ player.name }}</span>
      <Tag
        :value="player.class"
        class="hidden !px-1.5 !py-0 !text-[10px] sm:inline-flex"
        severity="secondary" />
    </span>
    <button
      :disabled="disabled"
      :title="disabled ? 'ไม่มีคนรอคิวมาแทน' : 'พัก (ดึงคนจากคิวมาแทน)'"
      class="shrink-0 rounded px-1 py-0.5 text-xs text-surface-500 hover:bg-amber-100 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
      type="button"
      @click="emit('pause', player.id)">
      ⏸<span class="hidden sm:inline"> พัก</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { ProtoPlayer } from '../mock'

defineProps<{
  player: ProtoPlayer
  disabled: boolean
}>()

const emit = defineEmits<{
  pause: [playerId: string]
}>()
</script>
