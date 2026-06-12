<template>
  <!-- PROTOTYPE — Roster page (Recruiting): sign-ups, add guest, check-in, Start. Throwaway. -->
  <div class="mx-auto min-h-screen max-w-xl p-3 pb-36 sm:p-4">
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
              severity="success"
              value="เปิดรับ" />
          </h1>
          <p class="text-xs text-surface-500">
            {{ session.date }} · {{ session.time }} · {{ session.courtCount }} สนาม · รหัส {{ session.code }} · Host: {{ session.hostName }}
          </p>
        </div>
      </div>
      <Button
        :disabled="checkedCount < 4 || !hasManager"
        :title="!hasManager ? 'ต้องมี Host หรือ Admin ในรายชื่ออย่างน้อย 1 คน' : (checkedCount < 4 ? 'ต้องเช็คชื่ออย่างน้อย 4 คน' : '')"
        label="เริ่ม →"
        size="small"
        @click="onStart()" />
    </header>

    <p
      v-if="!hasManager"
      class="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
      ⚠️ ไม่มี Host/Admin ในรายชื่อ — เริ่มรายการไม่ได้ ถ้า Host ไม่ว่างวันนั้น ให้ตั้งสมาชิกที่มาเล่นเป็น Admin ก่อน
    </p>

    <Card class="mb-4">
      <template #content>
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
          <span>ลงชื่อแล้ว <b class="text-primary-700">{{ roster.length }}</b> คน</span>
          <span>เช็คชื่อแล้ว <b class="text-primary-700">{{ checkedCount }}</b> คน</span>
          <span>Guest <b>{{ guestCount }}</b> คน</span>
        </div>
      </template>
    </Card>

    <Card>
      <template #title>
        <span class="text-sm font-semibold">รายชื่อ</span>
      </template>
      <template #content>
        <div class="flex flex-col gap-2">
          <div
            v-for="(entry, index) in roster"
            :key="entry.id"
            class="flex items-center gap-2.5 rounded-lg border border-surface-200 p-2.5">
            <span class="w-6 pt-0.5 text-center font-mono text-sm text-surface-400">{{ index + 1 }}</span>
            <Checkbox
              v-model="entry.checkedIn"
              :input-id="`check-${entry.id}`"
              class="mt-0.5"
              binary />
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
              <!-- line 1: name (Guest) by..., delete -->
              <div class="flex items-center justify-between gap-2">
                <label
                  :for="`check-${entry.id}`"
                  class="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span class="truncate font-medium">{{ entry.name }}</span>
                  <Tag
                    v-if="entry.isGuest"
                    class="!px-1.5 !py-0 !text-[10px]"
                    severity="warn"
                    value="Guest" />
                  <Tag
                    v-if="entry.isHost"
                    class="!px-1.5 !py-0 !text-[10px]"
                    value="Host" />
                  <Tag
                    v-else-if="entry.isAdmin"
                    class="!px-1.5 !py-0 !text-[10px]"
                    severity="info"
                    value="Admin" />
                  <Tag
                    v-if="debtFor(entry.name)"
                    :value="`ค้าง ${debtFor(entry.name)?.amount}฿ (${debtFor(entry.name)?.code})`"
                    class="!px-1.5 !py-0 !text-[10px]"
                    severity="danger" />
                  <span
                    v-if="entry.addedBy"
                    class="text-xs text-surface-400">โดย {{ entry.addedBy }}</span>
                </label>
                <button
                  v-if="!entry.isHost"
                  class="shrink-0 rounded px-2 py-1 text-xs text-surface-400 hover:bg-red-50 hover:text-red-600"
                  type="button"
                  @click="removeEntry(entry.id)">
                  ลบ
                </button>
              </div>
              <!-- line 2: class select, appoint admin -->
              <div class="flex items-center justify-between gap-2">
                <Select
                  v-model="entry.class"
                  :options="classLadder"
                  class="w-24"
                  size="small"
                  @change="onClassChange(entry)" />
                <Button
                  v-if="!entry.isGuest && !entry.isHost"
                  class="rounded border border-surface-200 px-2 py-1 text-xs text-surface-500 bg-white hover:bg-primary-50 hover:text-white hover:border-primary-300"
                  type="button"
                  @click="toggleAdmin(entry.id)">
                  {{ entry.isAdmin ? 'ถอด Admin' : 'ตั้งเป็น Admin' }}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <p class="mt-2 text-xs text-surface-400">
          สมาชิกลงชื่อเองผ่านปุ่มในกลุ่ม LINE (#ลงชื่อ {{ session.code }}) — หน้านี้สำหรับ Host/Admin จัดรายชื่อ · Host เป็น Admin คนแรกเสมอ ถอดไม่ได้
        </p>
      </template>
    </Card>

    <Dialog
      :visible="guestDialogOpen"
      class="w-[26rem] max-w-[95vw]"
      header="เพิ่ม Guest / ลงชื่อแทน"
      modal
      @update:visible="guestDialogOpen = $event">
      <div class="flex flex-col gap-2">
        <div
          v-for="(draft, index) in draftGuests"
          :key="index"
          class="flex items-center gap-2">
          <Inputtext
            v-model="draft.name"
            class="flex-1"
            placeholder="ชื่อ"
            @keyup.enter="addDraftRow()" />
          <Select
            v-model="draft.class"
            :options="classLadder"
            class="w-20"
            size="small" />
          <button
            :disabled="draftGuests.length === 1"
            class="rounded px-1.5 py-1 text-xs text-surface-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
            type="button"
            @click="removeDraftRow(index)">
            ✕
          </button>
        </div>
        <SecondaryButton
          label="+ เพิ่มแถว"
          size="small"
          @click="addDraftRow()" />
        <p class="text-xs text-surface-400">
          Enter ในช่องชื่อ = เพิ่มแถวใหม่ · Guest ไม่มี Rank โผล่แค่ Scoreboard รายการนี้
        </p>
      </div>
      <div class="mt-4 flex justify-end gap-2">
        <SecondaryButton
          label="ยกเลิก"
          @click="guestDialogOpen = false" />
        <Button
          :disabled="validDraftCount === 0"
          :label="`เพิ่มทั้งหมด (${validDraftCount})`"
          @click="confirmAddGuests()" />
      </div>
    </Dialog>

    <div class="fixed inset-x-0 bottom-14 z-40 mx-auto w-full max-w-xl px-4">
      <Button
        class="w-full !shadow-lg"
        label="+ เพิ่ม Guest / ลงชื่อแทน (ทีละหลายคนได้)"
        @click="openGuestDialog()" />
    </div>

    <PrototypeNav />
    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { useConfirm, useToast } from '@repo/primevue-volt'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'
import type { FlowPlayer, FlowSession } from '../FlowStore'

const route = useRoute()
const router = useRouter()
const flow = usePrototypeFlowStore()

const session = computed((): FlowSession => {
  const code = String(route.query.code ?? 'B7K')
  return flow.byCode(code) ?? flow.sessions[0]
})

const roster = computed((): FlowPlayer[] => session.value.roster)

// real badminton class ladder, weak -> strong (07-rank)
const classLadder: string[] = ['BG-', 'BG', 'BG+', 'N-', 'N', 'N+', 'S-', 'S', 'S+', 'P-', 'P', 'P+', 'C-', 'C', 'C+']

interface ProtoGuestDraft {
  name: string
  class: string
}

const guestDialogOpen = ref<boolean>(false)
const draftGuests = ref<ProtoGuestDraft[]>([{ name: '', class: 'N' }])

const checkedCount = computed((): number =>
  roster.value.filter((x: FlowPlayer): boolean => x.checkedIn).length)

const guestCount = computed((): number =>
  roster.value.filter((x: FlowPlayer): boolean => x.isGuest).length)

// a session can only start with someone able to run it on the roster (02-session)
const hasManager = computed((): boolean =>
  roster.value.some((x: FlowPlayer): boolean => x.isHost === true || x.isAdmin === true))

const toast = useToast()
const confirm = useConfirm()

const validDraftCount = computed((): number =>
  draftGuests.value.filter((x: ProtoGuestDraft): boolean => x.name.trim() !== '').length)

const openGuestDialog = (): void => {
  draftGuests.value = [{ name: '', class: 'N' }]
  guestDialogOpen.value = true
}

const addDraftRow = (): void => {
  draftGuests.value.push({ name: '', class: 'N' })
}

const removeDraftRow = (index: number): void => {
  if (draftGuests.value.length > 1) draftGuests.value.splice(index, 1)
}

const pushGuests = (valid: ProtoGuestDraft[]): void => {
  valid.forEach((draft: ProtoGuestDraft, index: number): void => {
    session.value.roster.push({
      id: `${Date.now()}-${index}`,
      name: draft.name.trim(),
      class: draft.class,
      isGuest: true,
      addedBy: 'คุณ',
      checkedIn: true,
      status: 'idle',
      realGames: 0,
      queueSeed: 0,
      waitSec: 0,
      wins: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      cost: 0
    })
  })
  guestDialogOpen.value = false
  toast.add({
    severity: 'success',
    summary: `เพิ่มแล้ว ${valid.length} คน`,
    detail: valid.map((x: ProtoGuestDraft): string => `${x.name.trim()} (${x.class})`).join(', '),
    life: 3000
  })
}

const debtFor = (name: string): { amount: number, code: string } | null => flow.debtOf(name)

const confirmAddGuests = (): void => {
  const valid = draftGuests.value.filter((x: ProtoGuestDraft): boolean => x.name.trim() !== '')
  const debtors = valid
    .map((x: ProtoGuestDraft): { name: string, debt: { amount: number, code: string } | null } =>
      ({ name: x.name.trim(), debt: flow.debtOf(x.name.trim()) }))
    .filter((x: { debt: { amount: number, code: string } | null }): boolean => x.debt !== null)
  if (debtors.length === 0) {
    pushGuests(valid)
    return
  }
  // outstanding-debt block: only Host/Admin may override, with an explicit warning (03-roster)
  confirm.require({
    header: 'มีคนค้างจ่าย',
    message: debtors
      .map((x: { name: string, debt: { amount: number, code: string } | null }): string =>
        `${x.name} ค้าง ${x.debt?.amount}฿ จากรายการ ${x.debt?.code}`)
      .join(' · ') + ' — ปกติลงชื่อเพิ่มไม่ได้จนกว่าจะจ่าย ยืนยันเพิ่มในฐานะ Host/Admin?',
    acceptProps: { label: 'เพิ่มทั้งที่ค้าง', severity: 'danger' },
    rejectProps: { label: 'ยกเลิก', severity: 'secondary' },
    accept: (): void => pushGuests(valid)
  })
}

const onClassChange = (entry: FlowPlayer): void => {
  toast.add({
    severity: 'success',
    summary: 'ปรับ Class แล้ว',
    detail: `${entry.name} → ${entry.class} (ใช้ถ่วงทีมตอนจัดสนาม)`,
    life: 2500
  })
}

const toggleAdmin = (id: string): void => {
  const entry = roster.value.find((x: FlowPlayer): boolean => x.id === id)
  if (!entry || entry.isGuest || entry.isHost) return
  entry.isAdmin = !entry.isAdmin
  toast.add({
    severity: entry.isAdmin ? 'success' : 'warn',
    summary: entry.isAdmin ? 'ตั้ง Admin แล้ว' : 'ถอด Admin แล้ว',
    detail: `${entry.name} — Host เท่านั้นที่ตั้ง/ถอดได้ (Guest เป็น Admin ไม่ได้)`,
    life: 2500
  })
}

const removeEntry = (id: string): void => {
  const entry = roster.value.find((x: FlowPlayer): boolean => x.id === id)
  session.value.roster = session.value.roster.filter((x: FlowPlayer): boolean => x.id !== id)
  if (entry) toast.add({ severity: 'warn', summary: 'ลบแล้ว', detail: entry.name, life: 2500 })
}

const onStart = (): void => {
  flow.toPreparing(session.value.code)
  void router.push(`/prototype/prepare?code=${session.value.code}`)
}
</script>
