<template>
  <!-- PROTOTYPE — Session list, backed by the in-memory FlowStore. Throwaway. -->
  <div class="mx-auto min-h-screen max-w-3xl p-3 pb-24 sm:p-4">
    <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <img
          alt="logo"
          class="size-12"
          src="/logo.png">
        <div>
          <h1 class="text-lg font-bold">
            รายการของก๊วน
          </h1>
          <p class="text-xs text-surface-500">
            ก๊วนแบดบ้านเรา · {{ flow.sessions.length }} รายการ
          </p>
        </div>
      </div>
      <RouterLink to="/prototype/session-create">
        <Button
          label="+ สร้างรายการ"
          size="small" />
      </RouterLink>
    </header>

    <Tabs
      v-model:value="filter"
      class="mb-3"
      scrollable>
      <TabList>
        <Tab
          v-for="option in filterOptions"
          :key="option.value"
          :value="option.value">
          {{ option.label }} ({{ countOf(option.value) }})
        </Tab>
      </TabList>
    </Tabs>

    <div class="flex flex-col gap-3">
      <Card
        v-for="item in filteredSessions"
        :key="item.code">
        <template #content>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-semibold">{{ item.place }}</span>
                <Tag
                  :severity="statusSeverity(item.status)"
                  :value="statusLabel(item.status)"
                  class="!px-1.5 !py-0 !text-[10px]" />
                <Tag
                  v-if="item.status === 'ended' && item.settlement !== 'none'"
                  :severity="item.settlement === 'settled' ? 'success' : 'warn'"
                  :value="item.settlement === 'settled' ? 'เก็บเงินสำเร็จ' : 'กำลังเรียกเก็บ'"
                  class="!px-1.5 !py-0 !text-[10px]" />
              </div>
              <p class="mt-0.5 text-xs text-surface-500">
                {{ item.date }} · {{ item.time }} · {{ item.courtCount }} สนาม ·
                {{ item.booked ? 'จองแล้ว' : 'ยังไม่จอง' }} · รหัส {{ item.code }}
              </p>
              <p class="mt-1 text-xs">
                <span class="font-medium text-primary-700">{{ item.roster.length }} คนลงชื่อ</span>
                <span class="text-surface-400"> · Host: {{ item.hostName }}</span>
              </p>
            </div>
            <div class="flex gap-2">
              <RouterLink
                v-if="item.status === 'recruiting'"
                :to="`/prototype/roster?code=${item.code}`">
                <SecondaryButton
                  label="ดูรายชื่อ"
                  size="small" />
              </RouterLink>
              <RouterLink
                v-if="item.status === 'preparing'"
                :to="`/prototype/prepare?code=${item.code}`">
                <Button
                  label="ตั้งค่า + เริ่ม"
                  size="small" />
              </RouterLink>
              <RouterLink
                v-if="item.status === 'playing'"
                :to="`/prototype/play-console?code=${item.code}`">
                <Button
                  label="เข้าสนาม"
                  size="small" />
              </RouterLink>
              <RouterLink
                v-if="item.status === 'ended'"
                :to="`/prototype/scoreboard?code=${item.code}`">
                <SecondaryButton
                  label="ดูสรุปผล"
                  size="small" />
              </RouterLink>
              <RouterLink
                v-if="item.status === 'ended' && item.settlement !== 'none'"
                :to="`/prototype/settlement?code=${item.code}`">
                <Button
                  :label="item.settlement === 'settled' ? 'ดูสลิป' : 'จ่ายเงิน'"
                  size="small" />
              </RouterLink>
            </div>
          </div>
        </template>
      </Card>
      <p
        v-if="filteredSessions.length === 0"
        class="rounded-lg border border-dashed border-surface-200 p-6 text-center text-sm text-surface-400">
        ไม่มีรายการในสถานะนี้
      </p>
    </div>

    <PrototypeNav />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'
import type { FlowSession, FlowStatus } from '../FlowStore'

const flow = usePrototypeFlowStore()

const filter = ref<string>('all')

const filterOptions: { label: string, value: string }[] = [
  { label: 'ทั้งหมด', value: 'all' },
  { label: 'เปิดรับ', value: 'recruiting' },
  { label: 'กำลังตี', value: 'playing' },
  { label: 'จบแล้ว', value: 'ended' }
]

const countOf = (value: string): number =>
  value === 'all'
    ? flow.sessions.length
    : flow.sessions.filter((x: FlowSession): boolean =>
      value === 'recruiting'
        ? x.status === 'recruiting' || x.status === 'preparing'
        : x.status === value).length

const filteredSessions = computed((): FlowSession[] =>
  filter.value === 'all'
    ? flow.sessions
    : flow.sessions.filter((x: FlowSession): boolean =>
      filter.value === 'recruiting'
        ? x.status === 'recruiting' || x.status === 'preparing'
        : x.status === filter.value))

const statusLabel = (status: FlowStatus): string => {
  if (status === 'recruiting') return 'เปิดรับ'
  if (status === 'preparing') return 'เตรียมเริ่ม'
  if (status === 'playing') return 'กำลังตี'
  return 'จบแล้ว'
}

const statusSeverity = (status: FlowStatus): string => {
  if (status === 'recruiting') return 'success'
  if (status === 'preparing') return 'warn'
  if (status === 'playing') return 'info'
  return 'secondary'
}
</script>
