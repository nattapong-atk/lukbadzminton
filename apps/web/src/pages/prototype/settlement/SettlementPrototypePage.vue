<template>
  <!-- PROTOTYPE — Settlement page, role-aware (mock Auth = flow.currentUserName):
       Host/Admin manage via tabs ค่าใช้จ่าย/Log; plain User sees QR + paid list.
       Pay flow: fixed-bottom 💸 button, payer = signed-in user, attach slip → log. -->
  <div class="mx-auto min-h-screen max-w-2xl p-3 pb-52 sm:p-4 sm:pb-52">
    <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <img
          alt="logo"
          class="size-12"
          src="/logo.png">
        <div>
          <h1 class="flex items-center gap-2 text-lg font-bold">
            เก็บเงิน — {{ session.place }}
            <Tag
              :severity="statusSeverity"
              :value="statusLabel"
              class="!px-1.5 !py-0 !text-[10px]" />
          </h1>
          <p class="text-xs text-surface-500">
            {{ session.date }} · รหัส {{ session.code }} · Host: {{ session.hostName }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="text-xs text-surface-400">สวมบทบาท:</span>
        <Select
          v-model="flow.currentUserName"
          :options="rosterNames"
          class="w-28"
          size="small" />
        <Tag
          :severity="isManager ? 'info' : 'secondary'"
          :value="isManager ? 'Host/Admin' : 'Member'"
          class="!px-1.5 !py-0 !text-[10px]" />
      </div>
    </header>

    <!-- ============ draft (not collecting yet) ============ -->
    <template v-if="session.settlement === 'none'">
      <Card
        v-if="isManager"
        class="mb-4">
        <template #title>
          <span class="text-sm font-semibold">กรอกค่าใช้จ่าย (รวม {{ totalMoney.toLocaleString() }}฿)</span>
        </template>
        <template #content>
          <ExpenseFormFields :code="session.code" />
          <div class="mt-4 flex gap-2 border-t border-surface-100 pt-3">
            <SecondaryButton
              class="flex-1"
              label="ยกเลิก"
              size="small"
              @click="router.push(`/prototype/scoreboard?code=${session.code}`)" />
            <Button
              :disabled="totalMoney === 0"
              class="flex-[2]"
              label="ยืนยันเรียกเก็บเงิน"
              size="small"
              @click="onConfirmCollection()" />
          </div>
        </template>
      </Card>
      <Card
        v-else
        class="mb-4">
        <template #content>
          <p class="text-center text-sm text-surface-400">
            Host ยังไม่เริ่มเก็บเงินสำหรับรายการนี้
          </p>
        </template>
      </Card>
    </template>

    <!-- ============ collecting / settled ============ -->
    <template v-else>
      <!-- Host/Admin: tabs -->
      <Tabs
        v-if="isManager"
        value="money"
        scrollable>
        <Tablist>
          <Tab value="money">
            ค่าใช้จ่าย
          </Tab>
          <Tab value="log">
            Log ({{ pendingLogs }} รอตรวจ)
          </Tab>
        </Tablist>
        <Tabpanels class="!px-1 !pb-2 sm:!px-[1.125rem] sm:!pb-[1.125rem]">
          <!-- tab: expenses as table after confirm, edit toggle for host/admin -->
          <Tabpanel value="money">
            <div class="flex flex-col gap-4 pt-3">
              <template v-if="!editExpenses">
                <ExpenseSummaryTable :code="session.code" />
                <SecondaryButton
                  class="w-full"
                  label="✏️ แก้ไขค่าใช้จ่าย"
                  size="small"
                  @click="editExpenses = true" />
              </template>
              <template v-else>
                <ExpenseFormFields :code="session.code" />
                <Button
                  class="w-full"
                  label="เสร็จสิ้น — คำนวณยอดใหม่"
                  size="small"
                  @click="editExpenses = false" />
              </template>
            </div>
          </Tabpanel>

          <!-- tab: logs + per-person check -->
          <Tabpanel value="log">
            <div class="flex flex-col gap-2 pt-3">
              <div
                v-if="session.paymentLogs.length > 0"
                class="flex flex-col gap-1.5">
                <p class="text-xs font-semibold text-surface-500">
                  📜 Log สลิปโอน — ตรวจแล้วกดยืนยัน
                </p>
                <div
                  v-for="log in session.paymentLogs"
                  :key="log.id"
                  :class="log.status === 'pending' ? 'border-amber-200 bg-amber-50' : 'border-surface-200'"
                  class="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5">
                  <div class="flex min-w-0 items-center gap-2.5">
                    <img
                      v-if="log.slipDataUrl"
                      :src="log.slipDataUrl"
                      alt="slip"
                      class="size-12 shrink-0 cursor-pointer rounded object-cover ring-1 ring-surface-200"
                      @click="previewSlip = log.slipDataUrl">
                    <div
                      v-else
                      class="grid size-12 shrink-0 place-items-center rounded bg-surface-100 text-[9px] text-surface-400">
                      ไม่มีสลิป
                    </div>
                    <div class="min-w-0">
                      <p class="text-sm font-medium">
                        {{ nameOf(log.payerId) }} โอน {{ log.amount.toLocaleString() }}฿
                        <Tag
                          :severity="logSeverity(log.status)"
                          :value="logLabel(log.status)"
                          class="ml-1 !px-1.5 !py-0 !text-[10px]" />
                      </p>
                      <p class="truncate text-xs text-surface-500">
                        จ่ายให้: {{ log.coverIds.map((id: string): string => nameOf(id)).join(', ') }} · {{ log.submittedAt }} น.
                      </p>
                    </div>
                  </div>
                  <div
                    v-if="log.status === 'pending'"
                    class="flex gap-1.5">
                    <Button
                      label="✓ ยืนยันจ่ายแล้ว"
                      size="small"
                      @click="onConfirmLog(log.id)" />
                    <SecondaryButton
                      label="✗"
                      size="small"
                      @click="flow.rejectPaymentLog(session.code, log.id)" />
                  </div>
                </div>
              </div>
              <p
                v-else
                class="rounded-lg border border-dashed border-surface-200 p-3 text-center text-xs text-surface-400">
                ยังไม่มีสลิปส่งเข้ามา
              </p>

              <p class="mt-2 text-xs font-semibold text-surface-500">
                เช็คจ่ายรายคน (เงินสด/นอกระบบ)
              </p>
              <div
                v-for="row in owingRows"
                :key="row.id"
                :class="flow.outstanding(session, row.id) === 0
                  ? 'border-primary-200 bg-primary-50'
                  : 'border-surface-200'"
                class="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5">
                <div class="min-w-0">
                  <p class="text-sm font-medium">
                    {{ row.name }}
                  </p>
                  <p class="text-xs text-surface-500">
                    ยอด {{ row.cost }}฿
                    <template v-if="session.payments[row.id]">
                      · จ่ายแล้ว {{ session.payments[row.id].amountPaid }}฿
                      <template v-if="session.payments[row.id].paidBy !== row.id">
                        (โดย {{ nameOf(session.payments[row.id].paidBy) }})
                      </template>
                      <span
                        v-if="flow.outstanding(session, row.id) > 0"
                        class="font-semibold text-red-600"> · ค้างเพิ่ม {{ flow.outstanding(session, row.id) }}฿</span>
                    </template>
                    <span
                      v-else
                      class="font-semibold text-red-600"> · ค้าง {{ row.cost }}฿</span>
                    <Tag
                      v-if="flow.outstanding(session, row.id) > 0 && flow.hasPendingSlip(session, row.id)"
                      class="ml-1 !px-1.5 !py-0 !text-[10px]"
                      severity="warn"
                      value="รอตรวจสลิป" />
                  </p>
                </div>
                <div class="flex items-center gap-1.5">
                  <Button
                    v-if="flow.outstanding(session, row.id) > 0"
                    label="✓ จ่ายแล้ว"
                    size="small"
                    @click="onMarkPaid(row.id)" />
                  <template v-else>
                    <span class="text-sm text-primary-700">✓ จ่ายครบ</span>
                    <button
                      class="rounded px-1.5 py-0.5 text-xs text-surface-400 hover:bg-red-50 hover:text-red-600"
                      type="button"
                      @click="flow.unmarkPaid(session.code, row.id)">
                      ยกเลิก
                    </button>
                  </template>
                </div>
              </div>

              <div
                v-if="groups.length > 0"
                class="rounded-lg bg-surface-50 p-3">
                <p class="mb-2 text-xs font-semibold text-surface-500">
                  สรุปตามผู้จ่าย
                </p>
                <div
                  v-for="group in groups"
                  :key="group.payerId"
                  class="py-0.5 text-sm">
                  <b>{{ nameOf(group.payerId) }}</b> จ่าย <span class="font-mono font-semibold">{{ group.total }}฿</span>
                  <span class="text-xs text-surface-500">— {{ coversLine(group) }}</span>
                </div>
              </div>

              <Button
                v-if="session.settlement === 'collecting'"
                class="w-full"
                label="ปิดการเก็บเงิน"
                severity="danger"
                size="small"
                @click="onCloseSettlement()" />
              <p
                v-else
                class="rounded-lg bg-primary-50 p-2 text-center text-sm font-medium text-primary-800">
                ✅ ปิดยอดแล้ว — push "ขอบคุณทุกคน" เข้ากลุ่ม (mock)
              </p>
            </div>
          </Tabpanel>
        </Tabpanels>
      </Tabs>

      <!-- plain User: QR + own amount + paid list -->
      <template v-else>
        <Card class="mb-4">
          <template #content>
            <div class="flex flex-col items-center gap-3 py-2">
              <p class="text-sm text-surface-500">
                ยอดของคุณ ({{ flow.currentUserName }})
              </p>
              <p class="font-mono text-3xl font-black text-primary-800">
                {{ myOutstanding.toLocaleString() }}฿
              </p>
              <Tag
                v-if="myOutstanding === 0 && myCost > 0"
                severity="success"
                value="จ่ายครบแล้ว ✓" />
              <Tag
                v-else-if="currentPlayer && flow.hasPendingSlip(session, currentPlayer.id)"
                severity="warn"
                value="ส่งสลิปแล้ว — รอ Host ตรวจสอบ" />
              <img
                v-if="promptPayDigits"
                :src="qrUrl"
                alt="PromptPay QR"
                class="size-48 rounded-lg ring-1 ring-surface-200">
              <p
                v-else
                class="text-xs text-surface-400">
                Host ยังไม่ตั้ง PromptPay
              </p>
              <div class="flex flex-wrap items-center justify-center gap-2">
                <span class="font-mono text-sm font-semibold">{{ session.promptPay }}</span>
                <SecondaryButton
                  label="📋 Copy เบอร์"
                  size="small"
                  @click="copyPromptPay()" />
                <a
                  v-if="promptPayDigits"
                  :href="qrUrl"
                  download="promptpay-qr.png"
                  target="_blank">
                  <SecondaryButton
                    label="⬇️ Download QR"
                    size="small" />
                </a>
              </div>
            </div>
          </template>
        </Card>

        <Card class="mb-4">
          <template #title>
            <span class="text-sm font-semibold">ตารางค่าใช้จ่าย</span>
          </template>
          <template #content>
            <ExpenseSummaryTable :code="session.code" />
          </template>
        </Card>
      </template>
    </template>

    <RouterLink
      :to="`/prototype/scoreboard?code=${session.code}`"
      class="mt-2 block">
      <SecondaryButton
        class="w-full"
        label="← กลับไปสรุปผล"
        size="small" />
    </RouterLink>

    <!-- fixed-bottom pay button -->
    <div
      v-if="session.settlement === 'collecting'"
      class="fixed inset-x-0 bottom-14 z-40 mx-auto w-full max-w-2xl px-4">
      <Button
        class="w-full !shadow-lg"
        label="💸 จ่ายเงิน"
        @click="openPayDialog()" />
    </div>

    <!-- pay dialog: payer = signed-in user -->
    <Dialog
      :visible="payDialogOpen"
      class="w-[26rem] max-w-[95vw]"
      header="💸 จ่ายเงิน"
      modal
      @update:visible="payDialogOpen = $event">
      <div class="flex flex-col gap-3">
        <p class="rounded-lg bg-surface-50 px-3 py-2 text-sm">
          ผู้จ่าย: <b>{{ flow.currentUserName }}</b> <span class="text-xs text-surface-400">(จากบัญชีที่ล็อกอิน)</span>
        </p>
        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium">จ่ายให้ใครบ้าง (ยอดค้าง)</label>
          <Multiselect
            v-model="payCoverIds"
            :max-selected-labels="3"
            :option-label="coverLabel"
            :options="unpaidRows"
            option-value="id"
            placeholder="เลือกคน"
            size="small" />
          <small class="text-xs text-surface-500">รวมที่ต้องโอน: <b class="text-primary-700">{{ payTotal.toLocaleString() }}฿</b></small>
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium">แนบสลิปโอน</label>
          <input
            accept="image/*"
            class="text-xs"
            type="file"
            @change="onSlipPicked($event)">
          <img
            v-if="paySlipDataUrl"
            :src="paySlipDataUrl"
            alt="slip preview"
            class="max-h-40 w-fit rounded ring-1 ring-surface-200">
        </div>
      </div>
      <div class="mt-4 flex justify-end gap-2">
        <SecondaryButton
          label="ยกเลิก"
          @click="payDialogOpen = false" />
        <Button
          :disabled="payCoverIds.length === 0 || !paySlipDataUrl"
          label="ส่งสลิปให้ Host ตรวจ"
          @click="submitPay()" />
      </div>
    </Dialog>

    <Dialog
      :visible="previewSlip !== ''"
      class="max-w-[95vw]"
      header="สลิปโอน"
      modal
      @update:visible="previewSlip = ''">
      <img
        :src="previewSlip"
        alt="slip"
        class="max-h-[70vh] rounded">
    </Dialog>

    <PrototypeNav />
    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { useConfirm, useToast } from '@repo/primevue-volt'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'
import ExpenseFormFields from './ExpenseFormFields.vue'
import ExpenseSummaryTable from './ExpenseSummaryTable.vue'
import type { FlowPaymentLog, FlowPlayer, FlowSession } from '../FlowStore'

const route = useRoute()
const router = useRouter()
const flow = usePrototypeFlowStore()
const toast = useToast()
const confirm = useConfirm()

const session = computed((): FlowSession => {
  const code = String(route.query.code ?? '')
  return flow.byCode(code)
    ?? flow.sessions.find((s: FlowSession): boolean => s.status === 'ended')
    ?? flow.sessions[0]
})

// --- mock auth / roles ---

const rosterNames = computed((): string[] => {
  const names = session.value.roster.map((x: FlowPlayer): string => x.name)
  // host can run settlement without being on the roster
  if (!names.includes(session.value.hostName)) names.unshift(session.value.hostName)
  return names
})

const currentPlayer = computed((): FlowPlayer | undefined =>
  session.value.roster.find((x: FlowPlayer): boolean => x.name === flow.currentUserName))

const isManager = computed((): boolean =>
  currentPlayer.value?.isHost === true
  || currentPlayer.value?.isAdmin === true
  || session.value.hostName === flow.currentUserName)

const statusLabel = computed((): string => {
  if (session.value.settlement === 'collecting') return 'เรียกเก็บเงิน'
  if (session.value.settlement === 'settled') return 'สำเร็จ'
  return 'ยังไม่เก็บ'
})

const statusSeverity = computed((): string => {
  if (session.value.settlement === 'collecting') return 'warn'
  if (session.value.settlement === 'settled') return 'success'
  return 'secondary'
})

// --- money ---

const owingBase = computed((): FlowPlayer[] =>
  session.value.roster.filter((x: FlowPlayer): boolean => x.checkedIn && x.realGames > 0))

const owingRows = computed((): FlowPlayer[] =>
  owingBase.value.filter((x: FlowPlayer): boolean => x.cost > 0))

const paidRows = computed((): FlowPlayer[] =>
  owingRows.value.filter((x: FlowPlayer): boolean => flow.outstanding(session.value, x.id) === 0))

const totalMoney = computed((): number =>
  session.value.courtFee
  + session.value.managementFee
  + flow.shuttleTotal(session.value)
  + session.value.others.reduce((sum: number, x: { amount: number }): number => sum + x.amount, 0))

watch(
  (): [number, string, string, number, unknown, unknown] =>
    [session.value.courtFee, session.value.courtFeeSplit, session.value.shuttleSplit,
      session.value.managementFee, session.value.shuttles, session.value.others],
  (): void => flow.updateCosts(session.value),
  { deep: true }
)

const editExpenses = ref<boolean>(false)

const onConfirmCollection = (): void => {
  confirm.require({
    header: 'ยืนยันเรียกเก็บเงิน?',
    message: `ยอดรวม ${totalMoney.value.toLocaleString()}฿ จาก ${owingRows.value.length} คน — เริ่มแล้วจะเปิดสลิปและแจ้งเข้ากลุ่ม`,
    acceptProps: { label: 'เรียกเก็บเลย' },
    rejectProps: { label: 'กลับไปแก้', severity: 'secondary' },
    accept: (): void => {
      flow.startCollection(session.value.code)
      toast.add({
        severity: 'info',
        summary: 'push Flex "เรียกเก็บเงิน" เข้ากลุ่ม (mock)',
        detail: 'ยอดต่อหัว + PromptPay + ปุ่มเปิดสลิป',
        life: 3000
      })
    }
  })
}

// --- QR / PromptPay (user view) ---

const promptPayDigits = computed((): string =>
  session.value.promptPay.replace(/\D/g, ''))

const myCost = computed((): number => currentPlayer.value?.cost ?? 0)

const myOutstanding = computed((): number =>
  currentPlayer.value ? flow.outstanding(session.value, currentPlayer.value.id) : 0)

const qrUrl = computed((): string =>
  myOutstanding.value > 0
    ? `https://promptpay.io/${promptPayDigits.value}/${myOutstanding.value}.png`
    : `https://promptpay.io/${promptPayDigits.value}.png`)

const copyPromptPay = (): void => {
  void navigator.clipboard.writeText(session.value.promptPay)
  toast.add({ severity: 'success', summary: 'คัดลอกแล้ว', detail: session.value.promptPay, life: 2000 })
}

// --- per-person check (Host/Admin, cash) ---

const nameOf = (id: string): string => flow.playerById(session.value, id).name

const onMarkPaid = (playerId: string): void => {
  flow.markPaid(session.value.code, playerId, playerId) // cash: paid by themself
  if (session.value.settlement === 'settled') {
    toast.add({
      severity: 'success',
      summary: 'ครบทุกคน — สำเร็จ',
      detail: 'push "ปิดยอดแล้ว ขอบคุณทุกคน" เข้ากลุ่ม (mock)',
      life: 3000
    })
  }
}

// --- payer groups ---

interface PayerGroupRow {
  payerId: string
  total: number
  covers: { playerId: string, amount: number }[]
}

const groups = computed((): PayerGroupRow[] => flow.payerGroups(session.value))

const coversLine = (group: PayerGroupRow): string =>
  group.covers
    .map((c: { playerId: string, amount: number }): string =>
      `${c.playerId === group.payerId ? 'ตัวเอง' : nameOf(c.playerId)} ${c.amount}฿`)
    .join(' + ')

// --- pay flow (payer = signed-in user) ---

const payDialogOpen = ref<boolean>(false)
const payCoverIds = ref<string[]>([])
const paySlipDataUrl = ref<string>('')
const previewSlip = ref<string>('')

const unpaidRows = computed((): FlowPlayer[] =>
  owingRows.value.filter((x: FlowPlayer): boolean => flow.outstanding(session.value, x.id) > 0))

const payTotal = computed((): number =>
  payCoverIds.value.reduce((sum: number, id: string): number => sum + flow.outstanding(session.value, id), 0))

const coverLabel = (row: FlowPlayer): string =>
  `${row.name} (ค้าง ${flow.outstanding(session.value, row.id)}฿)`

const openPayDialog = (): void => {
  const self = currentPlayer.value
  payCoverIds.value = self && flow.outstanding(session.value, self.id) > 0 ? [self.id] : []
  paySlipDataUrl.value = ''
  payDialogOpen.value = true
}

const onSlipPicked = (event: Event): void => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (): void => {
    paySlipDataUrl.value = String(reader.result ?? '')
  }
  reader.readAsDataURL(file)
}

const submitPay = (): void => {
  const self = currentPlayer.value
  if (!self || payCoverIds.value.length === 0) return
  flow.submitPaymentLog(session.value.code, self.id, payCoverIds.value, paySlipDataUrl.value)
  payDialogOpen.value = false
  toast.add({
    severity: 'success',
    summary: 'ส่งสลิปแล้ว',
    detail: `รอ Host/Admin ตรวจและยืนยัน (${payTotal.value.toLocaleString()}฿)`,
    life: 3000
  })
}

// --- logs (Host/Admin) ---

const pendingLogs = computed((): number =>
  session.value.paymentLogs.filter((x: FlowPaymentLog): boolean => x.status === 'pending').length)

const onConfirmLog = (logId: string): void => {
  flow.confirmPaymentLog(session.value.code, logId)
  if (session.value.settlement === 'settled') {
    toast.add({
      severity: 'success',
      summary: 'ครบทุกคน — สำเร็จ',
      detail: 'push "ปิดยอดแล้ว ขอบคุณทุกคน" เข้ากลุ่ม (mock)',
      life: 3000
    })
  }
}

const logLabel = (status: string): string => {
  if (status === 'pending') return 'รอตรวจ'
  if (status === 'confirmed') return 'ยืนยันแล้ว'
  return 'ปฏิเสธ'
}

const logSeverity = (status: string): string => {
  if (status === 'pending') return 'warn'
  if (status === 'confirmed') return 'success'
  return 'danger'
}

const onCloseSettlement = (): void => {
  const remaining = owingRows.value.length - paidRows.value.length
  if (remaining > 0) {
    confirm.require({
      header: 'ปิดทั้งที่ยังค้าง?',
      message: `ยังค้างอยู่ ${remaining} คน — ปิดแล้วถือว่ายกหนี้ให้`,
      acceptProps: { label: 'ปิดยอด', severity: 'danger' },
      rejectProps: { label: 'ยกเลิก', severity: 'secondary' },
      accept: (): void => flow.closeSettlement(session.value.code)
    })
  } else {
    flow.closeSettlement(session.value.code)
  }
}
</script>
