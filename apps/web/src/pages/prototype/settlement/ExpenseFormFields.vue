<template>
  <!-- PROTOTYPE partial — the editable expense fields, shared by draft + edit modes. Throwaway. -->
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium">ค่าสนาม</label>
      <div class="flex w-full items-stretch">
        <InputNumber
          v-model="session.courtFee"
          :min="0"
          class="flex-1"
          input-class="w-full !rounded-e-none text-right"
          size="small" />
        <span class="flex items-center rounded-e-md border border-s-0 border-surface-300 bg-surface-100 px-2 text-sm text-surface-500">฿</span>
      </div>
      <Selectbutton
        v-model="session.courtFeeSplit"
        :allow-empty="false"
        :options="splitOptions"
        option-label="label"
        option-value="value"
        size="small" />
    </div>

    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium">ค่าบริหารจัดการ (จ่ายให้ Host — หารทุกคนยกเว้น Host)</label>
      <div class="flex w-full items-stretch">
        <InputNumber
          v-model="session.managementFee"
          :min="0"
          class="flex-1"
          input-class="w-full !rounded-e-none text-right"
          size="small" />
        <span class="flex items-center rounded-e-md border border-s-0 border-surface-300 bg-surface-100 px-2 text-sm text-surface-500">฿</span>
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium">ค่าลูกแบด</label>
      <div
        v-for="(row, index) in session.shuttles"
        :key="index"
        class="flex items-center gap-2">
        <div class="flex w-full items-stretch">
          <InputNumber
            v-model="row.count"
            :min="0"
            class="flex-1"
            input-class="w-full !rounded-e-none text-center"
            size="small" />
          <span class="flex items-center rounded-e-md border border-s-0 border-surface-300 bg-surface-100 px-2 text-sm text-surface-500">ลูก</span>
        </div>
        <span class="text-surface-400">×</span>
        <div class="flex w-full items-stretch">
          <span class="flex items-center rounded-s-md border border-e-0 border-surface-300 bg-surface-100 px-2 text-sm text-surface-500">ลูกละ</span>
          <InputNumber
            v-model="row.pricePer"
            :min="0"
            class="flex-1"
            input-class="w-full !rounded-none text-right"
            size="small" />
          <span class="flex items-center rounded-e-md border border-s-0 border-surface-300 bg-surface-100 px-2 text-sm text-surface-500">฿</span>
        </div>
        <span class="w-16 shrink-0 text-right font-mono text-sm">{{ (row.count * row.pricePer).toLocaleString() }}฿</span>
        <button
          :disabled="session.shuttles.length === 1"
          class="shrink-0 rounded px-1.5 py-1 text-xs text-surface-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
          type="button"
          @click="session.shuttles.splice(index, 1)">
          ✕
        </button>
      </div>
      <SecondaryButton
        label="+ เพิ่มแถวลูกแบด"
        size="small"
        @click="session.shuttles.push({ count: 0, pricePer: 30 })" />
      <Selectbutton
        v-model="session.shuttleSplit"
        :allow-empty="false"
        :options="splitOptions"
        option-label="label"
        option-value="value"
        size="small" />
    </div>

    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium">ค่าใช้จ่ายอื่น ๆ (เก็บเฉพาะคนที่เลือก)</label>
      <div
        v-for="(item, index) in session.others"
        :key="index"
        class="flex flex-col gap-1.5 rounded-lg border border-surface-100 p-2">
        <div class="flex items-center gap-2">
          <Inputtext
            v-model="item.name"
            class="min-w-0 flex-1"
            placeholder="เช่น ค่าน้ำ"
            size="small" />
          <div class="flex w-28 shrink-0 items-stretch">
            <InputNumber
              v-model="item.amount"
              :min="0"
              class="min-w-0 flex-1"
              input-class="w-full !rounded-e-none text-right"
              size="small" />
            <span class="flex items-center rounded-e-md border border-s-0 border-surface-300 bg-surface-100 px-2 text-sm text-surface-500">฿</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Multiselect
            v-model="item.playerIds"
            :max-selected-labels="2"
            :options="players"
            class="min-w-0 flex-1"
            option-label="name"
            option-value="id"
            placeholder="เลือกคน"
            size="small" />
          <button
            class="shrink-0 rounded px-1.5 py-1 text-xs text-surface-400 hover:bg-red-50 hover:text-red-600"
            type="button"
            @click="session.others.splice(index, 1)">
            ✕
          </button>
        </div>
      </div>
      <SecondaryButton
        label="+ เพิ่มรายการอื่น"
        size="small"
        @click="session.others.push({ name: '', amount: 0, playerIds: [] })" />
    </div>

    <div class="flex flex-col gap-1.5 border-t border-surface-100 pt-3">
      <label class="text-sm font-medium">PromptPay ของ Host</label>
      <Inputtext
        v-model="session.promptPay"
        placeholder="เบอร์/เลข PromptPay เช่น 081-234-5678"
        size="small" />
    </div>

    <div class="rounded-lg bg-surface-50 p-3">
      <p class="mb-2 text-xs font-semibold text-surface-500">
        ยอดต่อคน (อัปเดตตามที่กรอก)
      </p>
      <div
        v-for="row in players"
        :key="row.id"
        class="flex items-center justify-between py-0.5 text-sm">
        <span>{{ row.name }}</span>
        <span class="font-mono font-semibold">{{ row.cost }}฿</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePrototypeFlowStore } from '../FlowStore'
import type { FlowPlayer, FlowSession } from '../FlowStore'

const splitOptions: { label: string, value: string }[] = [
  { label: 'หารเท่าทุกคน', value: 'equal' },
  { label: 'ตามเกม', value: 'by-games' }
]

const props = defineProps<{
  code: string
}>()

const flow = usePrototypeFlowStore()

// resolved from the store (not a prop) so edits mutate store state, not props
const session = computed((): FlowSession => {
  const found = flow.byCode(props.code)
  if (!found) throw new Error(`unknown session ${props.code}`)
  return found
})

const players = computed((): FlowPlayer[] =>
  session.value.roster.filter((x: FlowPlayer): boolean => x.checkedIn && x.realGames > 0))
</script>
