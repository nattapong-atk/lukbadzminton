<template>
  <Dialog
    :header="`จบเกม — สนาม ${court?.id ?? ''}`"
    :visible="visible"
    class="w-[22rem]"
    modal
    @update:visible="emit('update:visible', $event)">
    <Form
      :initial-values="initialValues"
      :resolver="resolver"
      class="flex flex-col gap-4"
      @submit="onFormSubmit($event)">
      <div class="grid grid-cols-2 gap-3">
        <FormField
          v-slot="$field"
          class="flex flex-col gap-1"
          name="scoreA">
          <label class="text-sm font-medium">{{ teamALabel }}</label>
          <InputNumber
            :max="30"
            :min="0"
            fluid
            show-buttons />
          <small
            v-if="$field?.invalid"
            class="text-red-500">{{ $field.error?.message }}</small>
        </FormField>
        <FormField
          v-slot="$field"
          class="flex flex-col gap-1"
          name="scoreB">
          <label class="text-sm font-medium">{{ teamBLabel }}</label>
          <InputNumber
            :max="30"
            :min="0"
            fluid
            show-buttons />
          <small
            v-if="$field?.invalid"
            class="text-red-500">{{ $field.error?.message }}</small>
        </FormField>
      </div>
      <div class="flex items-center gap-2">
        <Checkbox
          v-model="restCourt"
          input-id="rest-court"
          binary />
        <label
          class="text-sm"
          for="rest-court">จบแล้วเข้าคิวทั้งสนาม (สนามว่างไว้ ไม่ดึงชุดใหม่)</label>
      </div>
      <div class="flex justify-end gap-2">
        <SecondaryButton
          label="ยกเลิก"
          @click="emit('update:visible', false)" />
        <Button
          label="บันทึกผล"
          type="submit" />
      </div>
    </Form>
  </Dialog>
</template>

<script setup lang="ts">
// PROTOTYPE — score-entry form: PrimeVue Forms + zod resolver. Throwaway.
import type { FormSubmitEvent } from '@primevue/forms'
import { Form, FormField } from '@repo/primevue-volt'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { ref } from 'vue'
import { z } from 'zod'
import type { ProtoCourt } from './mock'

defineProps<{
  visible: boolean
  court: ProtoCourt | null
  teamALabel: string
  teamBLabel: string
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'saved': [result: { scoreA: number, scoreB: number, restCourt: boolean }]
}>()

const restCourt = ref<boolean>(false)

const initialValues = { scoreA: 21, scoreB: 18 }

const schema = z
  .object({
    scoreA: z.number({ error: 'กรอกแต้ม' }).int().min(0, 'ต่ำสุด 0').max(30, 'สูงสุด 30'),
    scoreB: z.number({ error: 'กรอกแต้ม' }).int().min(0, 'ต่ำสุด 0').max(30, 'สูงสุด 30')
  })
  .refine((v: { scoreA: number, scoreB: number }): boolean => v.scoreA !== v.scoreB, {
    message: 'เสมอไม่ได้',
    path: ['scoreB']
  })

const resolver = zodResolver(schema)

const onFormSubmit = (event: FormSubmitEvent): void => {
  if (!event.valid) return
  const values = event.values as { scoreA: number, scoreB: number }
  emit('saved', { scoreA: values.scoreA, scoreB: values.scoreB, restCourt: restCourt.value })
  restCourt.value = false
  emit('update:visible', false)
}
</script>
