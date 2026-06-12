<template>
  <!-- PROTOTYPE — floating nav between prototype pages. Dev-only; never ships. -->
  <nav
    v-if="isDev"
    class="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full bg-surface-900 px-2 py-1.5 shadow-xl">
    <RouterLink
      v-for="link in links"
      :key="link.to"
      :class="route.path === link.to
        ? 'bg-primary-500 text-white'
        : 'text-surface-300 hover:bg-white/10'"
      :to="link.to"
      class="shrink-0 rounded-full px-3 py-1 text-xs font-medium">
      {{ link.label }}
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const isDev: boolean = import.meta.env.DEV

const links: { to: string, label: string }[] = [
  { to: '/prototype/sessions', label: 'รายการ' },
  { to: '/prototype/session-create', label: 'สร้าง' },
  { to: '/prototype/roster', label: 'ลงชื่อ' },
  { to: '/prototype/prepare', label: 'ตั้งค่า' },
  { to: '/prototype/play-console', label: 'เล่น' },
  { to: '/prototype/scoreboard', label: 'สรุปผล' },
  { to: '/prototype/settlement', label: 'เก็บเงิน' },
  { to: '/prototype/rank', label: 'Rank' }
]
</script>
