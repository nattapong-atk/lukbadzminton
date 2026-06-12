<template>
  <!-- PROTOTYPE — Preparing step: confirm courts + pick play conditions before the
       first round forms (02-session, 04-matchmaking, 05-rotation-queue). Throwaway. -->
  <div class="mx-auto min-h-screen max-w-xl p-3 pb-24 sm:p-4">
    <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <img
          alt="logo"
          class="size-12"
          src="/logo.png">
        <div>
          <h1 class="flex items-center gap-2 text-lg font-bold">
            {{ session.place }}
            <Tag
              class="!px-1.5 !py-0 !text-[10px]"
              severity="warn"
              value="เตรียมเริ่ม" />
          </h1>
          <p class="text-xs text-surface-500">
            ปิดลงชื่อแล้ว · {{ checkedCount }} คนพร้อมเล่น · รหัส {{ session.code }}
          </p>
        </div>
      </div>
    </header>

    <Card class="mb-4">
      <template #title>
        <span class="text-sm font-semibold">ตั้งค่าการเล่น</span>
      </template>
      <template #content>
        <div class="flex flex-col gap-5">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">รูปแบบ</label>
            <Selectbutton
              v-model="session.config.format"
              :allow-empty="false"
              :options="['2v2', '1v1']" />
            <small class="text-xs text-surface-400">1v1 ใช้ Skill-Balanced ไม่ได้</small>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">โหมดหมุนสนาม (ล็อกหลังเริ่ม)</label>
            <Selectbutton
              v-model="session.config.rotationMode"
              :allow-empty="false"
              :option-label="rotationLabel"
              :options="['rotation', 'winner-stays', 'play-streak']"
              class="flex-wrap" />
            <small class="text-xs text-surface-400">{{ rotationHint }}</small>
          </div>

          <div
            v-if="session.config.rotationMode === 'winner-stays'"
            class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">
              ชนะติดสูงสุด (บังคับลง): <b class="text-primary-700">{{ session.config.maxWinStreak }}</b> เกม
            </label>
            <Slider
              v-model="session.config.maxWinStreak"
              :max="10"
              :min="1"
              class="my-2" />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">ลำดับคิว (เปลี่ยนกลางคันได้)</label>
            <Selectbutton
              v-model="session.config.queueOrder"
              :allow-empty="false"
              :option-label="queueLabel"
              :options="['p-based', 'waiting-time']"
              class="flex-wrap" />
          </div>

          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium">
                Skill-Balanced
              </p>
              <p class="text-xs text-surface-400">
                ถ่วงทีมจาก Class/Rating ในหน้าต่างคิวถัดไป
              </p>
            </div>
            <Toggleswitch
              v-model="session.config.skillBalanced"
              :disabled="session.config.format === '1v1'" />
          </div>

          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium">
                เลี่ยงคู่ซ้ำ/คู่แข่งซ้ำ
              </p>
              <p class="text-xs text-surface-400">
                ใช้เป็น tiebreak สุดท้าย ไม่ทับคิว
              </p>
            </div>
            <Toggleswitch v-model="session.config.avoidRepeat" />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">
              จำนวนสนามที่ใช้จริง: <b class="text-primary-700">{{ session.courtCount }}</b> สนาม
            </label>
            <Slider
              v-model="session.courtCount"
              :max="10"
              :min="1"
              class="my-2" />
            <small class="text-xs text-surface-400">
              จะจัดได้ {{ courtsWillForm }} สนามจาก {{ checkedCount }} คน ({{ perCourt }} คน/สนาม)
            </small>
          </div>
        </div>
      </template>
    </Card>

    <div class="flex gap-2">
      <SecondaryButton
        class="flex-1"
        label="← กลับ"
        @click="onRevert()" />
      <Button
        :disabled="courtsWillForm === 0"
        class="flex-[2]"
        label="จัดสนามรอบแรก เริ่มเล่น →"
        @click="onBegin()" />
    </div>

    <PrototypeNav />
    <Toast />
  </div>
</template>

<script setup lang="ts">
import { useToast } from '@repo/primevue-volt'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'
import type { FlowPlayer, FlowSession } from '../FlowStore'

const route = useRoute()
const router = useRouter()
const flow = usePrototypeFlowStore()
const toast = useToast()

const session = computed((): FlowSession => {
  const code = String(route.query.code ?? '')
  return flow.byCode(code)
    ?? flow.sessions.find((s: FlowSession): boolean => s.status === 'preparing')
    ?? flow.sessions[0]
})

const checkedCount = computed((): number =>
  session.value.roster.filter((x: FlowPlayer): boolean => x.checkedIn).length)

const perCourt = computed((): number => session.value.config.format === '1v1' ? 2 : 4)

const courtsWillForm = computed((): number =>
  Math.min(session.value.courtCount, Math.floor(checkedCount.value / perCourt.value)))

const rotationLabel = (mode: string): string => {
  if (mode === 'rotation') return 'Rotation'
  if (mode === 'winner-stays') return 'Winner Stays'
  return 'Play Streak'
}

const rotationHint = computed((): string => {
  const mode = session.value.config.rotationMode
  if (mode === 'rotation') return 'จบเกมลงหมดทั้ง 4 — ดึงชุดใหม่จากคิว (ค่าเริ่มต้น)'
  if (mode === 'winner-stays') return 'ผู้ชนะอยู่ต่อ ผู้แพ้ลงคิว ดึงผู้ท้าชิงใหม่'
  return 'บล็อก 2 เกม: ผู้ชนะเกมแรกอยู่ต่อ 1 เกม แล้วรีเซ็ตทั้งสนาม (prototype: จำลองแบบ Rotation)'
})

const queueLabel = (order: string): string =>
  order === 'p-based' ? 'ตามจำนวนเกม (P)' : 'ตามเวลารอ'

const onRevert = (): void => {
  flow.revertToRecruiting(session.value.code)
  void router.push(`/prototype/roster?code=${session.value.code}`)
}

const onBegin = (): void => {
  flow.startSession(session.value.code)
  toast.add({
    severity: 'success',
    summary: 'จัดสนามรอบแรกแล้ว',
    detail: `${courtsWillForm.value} สนาม · ${rotationLabel(session.value.config.rotationMode)} · คิว${queueLabel(session.value.config.queueOrder)}`,
    life: 2500
  })
  void router.push(`/prototype/play-console?code=${session.value.code}`)
}
</script>
