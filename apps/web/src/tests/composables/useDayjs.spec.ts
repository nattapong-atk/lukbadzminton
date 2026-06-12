import { describe, expect, it, vi } from 'vitest'
import { useDayjs } from '@/composables/useDayjs'

describe('useDayjs', (): void => {
  it('formatDurationThai includes hours when >=1 hour', (): void => {
    const $dayjs = useDayjs()
    const oneHourTwoMinThree = (1 * 60 * 60 + 2 * 60 + 3) * 1000
    expect($dayjs.formatDurationThai(oneHourTwoMinThree)).toBe('1.02.03 นาที')
  })

  it('formatDurationThai omits hours when below 1 hour', (): void => {
    const $dayjs = useDayjs()
    const fiveMinThirty = (5 * 60 + 30) * 1000
    expect($dayjs.formatDurationThai(fiveMinThirty)).toBe('05.30 นาที')
  })

  it('formatAgeYear returns "<years> ปี"', (): void => {
    const $dayjs = useDayjs()
    vi.setSystemTime(new Date('2026-05-11T00:00:00Z'))
    expect($dayjs.formatAgeYear('2000-05-11')).toBe('26 ปี')
    vi.useRealTimers()
  })

  it('formatAge returns years, months, days', (): void => {
    const $dayjs = useDayjs()
    vi.setSystemTime(new Date('2026-05-11T00:00:00Z'))
    expect($dayjs.formatAge('2000-02-01')).toMatch(/^\d+ ปี \d+ เดือน \d+ วัน$/)
    vi.useRealTimers()
  })

  it('formatDate/formatTime/formatDateTime return "-" when input missing', (): void => {
    const $dayjs = useDayjs()
    expect($dayjs.formatDate()).toBe('-')
    expect($dayjs.formatTime()).toBe('-')
    expect($dayjs.formatDateTime()).toBe('-')
  })

  it('formatDateRequest returns null when input missing, YYYY-MM-DD otherwise', (): void => {
    const $dayjs = useDayjs()
    expect($dayjs.formatDateRequest()).toBeNull()
    expect($dayjs.formatDateRequest('2026-05-11')).toBe('2026-05-11')
  })

  it('formatDate formats as DD/MM/BBBB (Buddhist year)', (): void => {
    const $dayjs = useDayjs()
    expect($dayjs.formatDate('2026-05-11')).toBe('11/05/2569')
  })

  it('formatTime formats as HH:mm', (): void => {
    const $dayjs = useDayjs()
    expect($dayjs.formatTime('2026-05-11T08:09:00')).toBe('08:09')
  })
})
