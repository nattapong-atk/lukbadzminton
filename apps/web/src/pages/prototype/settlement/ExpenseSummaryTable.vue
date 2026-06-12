<template>
  <!-- PROTOTYPE partial — read-only expense + per-person tables, shared by
       Host/Admin tab and Member view. Throwaway. -->
  <div class="flex flex-col gap-4 overflow-x-auto">
    <table class="w-full text-sm">
      <tbody>
        <tr class="border-b border-surface-100">
          <td class="py-1.5">
            ค่าสนาม <Tag
              :value="session.courtFeeSplit === 'equal' ? 'เท่ากัน' : 'ตามเกม'"
              class="!px-1.5 !py-0 !text-[10px]"
              severity="info" />
          </td>
          <td class="py-1.5 text-right font-mono">
            {{ session.courtFee.toLocaleString() }}฿
          </td>
        </tr>
        <tr
          v-if="session.managementFee > 0"
          class="border-b border-surface-100">
          <td class="py-1.5">
            ค่าบริหารจัดการ <Tag
              class="!px-1.5 !py-0 !text-[10px]"
              severity="info"
              value="ยกเว้น Host" />
          </td>
          <td class="py-1.5 text-right font-mono">
            {{ session.managementFee.toLocaleString() }}฿
          </td>
        </tr>
        <tr
          v-for="(row, index) in session.shuttles"
          :key="`sh-${index}`"
          class="border-b border-surface-100">
          <td class="py-1.5">
            ค่าลูกแบด {{ row.count }} ลูก × {{ row.pricePer }}฿ <Tag
              :value="session.shuttleSplit === 'equal' ? 'เท่ากัน' : 'ตามเกม'"
              class="!px-1.5 !py-0 !text-[10px]"
              severity="info" />
          </td>
          <td class="py-1.5 text-right font-mono">
            {{ (row.count * row.pricePer).toLocaleString() }}฿
          </td>
        </tr>
        <tr
          v-for="item in session.others"
          :key="item.name"
          class="border-b border-surface-100">
          <td class="py-1.5">
            {{ item.name }}
            <span class="text-xs text-surface-400">({{ item.playerIds.map((id: string): string => nameOf(id)).join(', ') }})</span>
          </td>
          <td class="py-1.5 text-right font-mono">
            {{ item.amount.toLocaleString() }}฿
          </td>
        </tr>
        <tr class="font-semibold">
          <td class="py-1.5">
            รวม
          </td>
          <td class="py-1.5 text-right font-mono">
            {{ totalMoney.toLocaleString() }}฿
          </td>
        </tr>
      </tbody>
    </table>

    <table class="w-full text-sm">
      <thead>
        <tr class="text-left text-xs text-surface-500">
          <th class="pb-1.5">
            ยอดต่อคน
          </th>
          <th class="pb-1.5 text-right">
            ยอด
          </th>
          <th class="pb-1.5 text-right">
            สถานะ
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in owingRows"
          :key="row.id"
          class="border-t border-surface-100">
          <td class="py-1.5">
            {{ row.name }}
          </td>
          <td class="py-1.5 text-right font-mono">
            {{ row.cost }}฿
          </td>
          <td class="py-1.5 text-right">
            <Tag
              :severity="statusOf(row.id).severity"
              :value="statusOf(row.id).label"
              class="!px-1.5 !py-0 !text-[10px]" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePrototypeFlowStore } from '../FlowStore'
import type { FlowPlayer, FlowSession } from '../FlowStore'

const props = defineProps<{
  code: string
}>()

const flow = usePrototypeFlowStore()

const session = computed((): FlowSession => {
  const found = flow.byCode(props.code)
  if (!found) throw new Error(`unknown session ${props.code}`)
  return found
})

const owingRows = computed((): FlowPlayer[] =>
  session.value.roster.filter((x: FlowPlayer): boolean =>
    x.checkedIn && x.realGames > 0 && x.cost > 0))

const totalMoney = computed((): number =>
  session.value.courtFee
  + session.value.managementFee
  + flow.shuttleTotal(session.value)
  + session.value.others.reduce((sum: number, x: { amount: number }): number => sum + x.amount, 0))

const nameOf = (id: string): string => flow.playerById(session.value, id).name

const statusOf = (id: string): { label: string, severity: string } => {
  if (flow.outstanding(session.value, id) === 0) return { label: 'จ่ายแล้ว', severity: 'success' }
  if (flow.hasPendingSlip(session.value, id)) return { label: 'รอตรวจสลิป', severity: 'warn' }
  return { label: `ค้าง ${flow.outstanding(session.value, id)}฿`, severity: 'danger' }
}
</script>
