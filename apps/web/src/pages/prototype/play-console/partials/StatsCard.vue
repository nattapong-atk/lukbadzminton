<template>
  <!-- PROTOTYPE partial — live Scoreboard, same table as the summary page. Throwaway. -->
  <Card pt:body="p-3 sm:p-5">
    <template #title>
      <span class="text-sm font-semibold">Scoreboard</span>
    </template>
    <template #content>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[22rem] text-sm">
          <thead>
            <tr class="text-left text-xs text-surface-500">
              <th class="pb-2">
                #
              </th>
              <th class="pb-2">
                ชื่อ
              </th>
              <th class="pb-2 text-center">
                เกม
              </th>
              <th class="pb-2 text-center">
                ชนะ–แพ้
              </th>
              <th class="pb-2 text-right">
                แต้มได้–เสีย
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, index) in rows"
              :key="row.id"
              :class="{ 'font-semibold': index === 0 && row.wins > 0 }"
              class="border-t border-surface-100">
              <td class="py-1.5 font-mono text-surface-400">
                {{ index + 1 }}
              </td>
              <td class="py-1.5">
                <span
                  v-if="showStatus"
                  :class="dotClass(player(row.id).status)"
                  class="mr-1.5 inline-block size-2 rounded-full" />
                {{ row.name }}
                <Tag
                  v-if="row.isGuest"
                  class="ml-1 !px-1.5 !py-0 !text-[10px]"
                  severity="warn"
                  value="Guest" />
              </td>
              <td class="py-1.5 text-center font-mono">
                {{ row.realGames }}
              </td>
              <td class="py-1.5 text-center font-mono">
                {{ row.wins }}–{{ row.realGames - row.wins }}
              </td>
              <td class="py-1.5 text-right font-mono">
                {{ row.pointsFor }}–{{ row.pointsAgainst }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { FlowPlayer } from '../../FlowStore'

const props = withDefaults(defineProps<{
  players: FlowPlayer[]
  showStatus?: boolean
}>(), {
  showStatus: true
})

// same ordering as the summary page: wins, then point difference
const rows = computed((): FlowPlayer[] =>
  [...props.players].sort((a: FlowPlayer, b: FlowPlayer): number =>
    b.wins - a.wins || (b.pointsFor - b.pointsAgainst) - (a.pointsFor - a.pointsAgainst)))

const player = (id: string): FlowPlayer => {
  const found = props.players.find((x: FlowPlayer): boolean => x.id === id)
  if (!found) throw new Error(`unknown player ${id}`)
  return found
}

const dotClass = (status: string): string => {
  if (status === 'playing') return 'bg-blue-500'
  if (status === 'waiting') return 'bg-primary-500'
  if (status === 'away') return 'bg-amber-400'
  return 'bg-surface-300'
}
</script>
