<template>
  <!-- PROTOTYPE — Create-Session form: PrimeVue Forms + zod. Throwaway. -->
  <div class="mx-auto min-h-screen max-w-xl p-3 pb-24 sm:p-4">
    <header class="mb-4 flex items-center gap-3">
      <img
        alt="logo"
        class="size-12"
        src="/logo.png">
      <div>
        <h1 class="text-lg font-bold">
          สร้างรายการ
        </h1>
        <p class="text-xs text-surface-500">
          ก๊วนแบดบ้านเรา · ประกาศเข้ากลุ่ม LINE อัตโนมัติ
        </p>
      </div>
    </header>

    <Card>
      <template #content>
        <Form
          :initial-values="initialValues"
          :resolver="resolver"
          class="flex flex-col gap-4"
          @submit="void onFormSubmit($event)">
          <FormField
            v-slot="$field"
            class="flex flex-col gap-1"
            name="date">
            <label class="text-sm font-medium">วันที่ตี</label>
            <DatePicker
              :min-date="new Date()"
              date-format="dd/mm/yy"
              fluid
              show-icon />
            <small
              v-if="$field?.invalid"
              class="text-red-500">{{ $field.error?.message }}</small>
          </FormField>

          <div class="grid grid-cols-2 gap-3">
            <FormField
              v-slot="$field"
              class="flex flex-col gap-1"
              name="startTime">
              <label class="text-sm font-medium">เริ่ม</label>
              <DatePicker
                hour-format="24"
                fluid
                time-only />
              <small
                v-if="$field?.invalid"
                class="text-red-500">{{ $field.error?.message }}</small>
            </FormField>
            <FormField
              v-slot="$field"
              class="flex flex-col gap-1"
              name="endTime">
              <label class="text-sm font-medium">เลิก</label>
              <DatePicker
                hour-format="24"
                fluid
                time-only />
              <small
                v-if="$field?.invalid"
                class="text-red-500">{{ $field.error?.message }}</small>
            </FormField>
          </div>

          <FormField
            v-slot="$field"
            class="flex flex-col gap-1"
            name="place">
            <label class="text-sm font-medium">สถานที่</label>
            <InputText
              placeholder="เช่น สนามแบดลาดพร้าว 71"
              fluid />
            <small
              v-if="$field?.invalid"
              class="text-red-500">{{ $field.error?.message }}</small>
          </FormField>

          <div class="grid grid-cols-2 items-end gap-3">
            <FormField
              v-slot="$field"
              class="flex flex-col gap-1"
              name="courts">
              <label class="text-sm font-medium">จำนวนสนาม</label>
              <InputNumber
                :max="10"
                :min="1"
                fluid
                show-buttons />
              <small
                v-if="$field?.invalid"
                class="text-red-500">{{ $field.error?.message }}</small>
            </FormField>
            <FormField
              class="flex items-center gap-2 pb-2"
              name="booked">
              <ToggleSwitch input-id="booked" />
              <label
                class="text-sm"
                for="booked">จองสนามแล้ว</label>
            </FormField>
          </div>

          <FormField
            class="flex flex-col gap-1"
            name="description">
            <label class="text-sm font-medium">รายละเอียดเพิ่มเติม (ไม่บังคับ)</label>
            <Textarea
              placeholder="เช่น มือใหม่ตีได้ เอาน้ำมาเอง"
              rows="2"
              auto-resize
              fluid />
          </FormField>

          <FormField
            class="flex items-center gap-2"
            name="signSelf">
            <Checkbox
              input-id="signSelf"
              binary />
            <label
              class="text-sm"
              for="signSelf">ลงชื่อตัวเองด้วยเลย</label>
          </FormField>

          <Button
            label="สร้างรายการ + ประกาศเข้ากลุ่ม"
            type="submit"
            fluid />
        </Form>
      </template>
    </Card>

    <PrototypeNav />
    <Toast />
  </div>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { Form, FormField, useToast } from '@repo/primevue-volt'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import { usePrototypeFlowStore } from '../FlowStore'
import PrototypeNav from '../PrototypeNav.vue'

const initialValues = {
  date: null,
  startTime: null,
  endTime: null,
  place: '',
  courts: 2,
  booked: true,
  description: '',
  signSelf: true
}

const schema = z
  .object({
    date: z.date({ error: 'เลือกวันที่' }),
    startTime: z.date({ error: 'เลือกเวลาเริ่ม' }),
    endTime: z.date({ error: 'เลือกเวลาเลิก' }),
    place: z.string().min(1, 'กรอกสถานที่'),
    courts: z.number({ error: 'กรอกจำนวนสนาม' }).int().min(1, 'อย่างน้อย 1').max(10, 'ไม่เกิน 10'),
    booked: z.boolean(),
    description: z.string(),
    signSelf: z.boolean()
  })
  .refine((v: { startTime: Date, endTime: Date }): boolean => v.endTime > v.startTime, {
    message: 'เวลาเลิกต้องหลังเวลาเริ่ม',
    path: ['endTime']
  })

const resolver = zodResolver(schema)

const toast = useToast()
const flow = usePrototypeFlowStore()
const router = useRouter()

const onFormSubmit = async (event: FormSubmitEvent): Promise<void> => {
  if (!event.valid) return
  const values = event.values as {
    date: Date
    startTime: Date
    endTime: Date
    place: string
    courts: number
    booked: boolean
    signSelf: boolean
  }
  const code = flow.createSession(values)
  await router.push(`/prototype/roster?code=${code}`)
  // toast after navigation so the roster page's <Toast> outlet catches it
  toast.add({
    severity: 'success',
    summary: `สร้างรายการแล้ว (รหัส ${code})`,
    detail: 'ประกาศเข้ากลุ่ม LINE พร้อมปุ่มลงชื่อ (prototype — ไม่ส่งจริง)',
    life: 3000
  })
}
</script>
