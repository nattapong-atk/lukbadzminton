import { ref, type Ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface IHoisted {
  storeMock: { addLoading: ReturnType<typeof vi.fn>, removeLoading: ReturnType<typeof vi.fn> }
  toastMock: { success: ReturnType<typeof vi.fn>, error: ReturnType<typeof vi.fn> }
  handleSubmitMock: ReturnType<typeof vi.fn>
}

const { storeMock, toastMock, handleSubmitMock } = vi.hoisted((): IHoisted => ({
  storeMock: { addLoading: vi.fn(), removeLoading: vi.fn() },
  toastMock: { success: vi.fn(), error: vi.fn() },
  handleSubmitMock: vi.fn()
}))

vi.mock('@/stores/Loading', (): { useLoadingStore: () => typeof storeMock } => ({
  useLoadingStore: (): typeof storeMock => storeMock
}))

vi.mock('@/plugins/Toast.plugin', (): { toast: typeof toastMock } => ({
  toast: toastMock
}))

vi.mock('@/utils/HandleSubmit', (): { handleSubmit: typeof handleSubmitMock } => ({
  handleSubmit: handleSubmitMock
}))

import { handleLoading } from '@/utils/HandleLoading'

describe('handleLoading', (): void => {
  beforeEach((): void => {
    storeMock.addLoading.mockReset()
    storeMock.removeLoading.mockReset()
    toastMock.success.mockReset()
    toastMock.error.mockReset()
    handleSubmitMock.mockReset()
    handleSubmitMock.mockResolvedValue(true)
  })

  it('mutates loadingUnit ref instead of touching store', async (): Promise<void> => {
    const loadingUnit: Ref<boolean> = ref(false)
    const cb = vi.fn().mockResolvedValue('ok')

    await handleLoading(cb, { loadingUnit })

    expect(cb).toHaveBeenCalled()
    expect(storeMock.addLoading).not.toHaveBeenCalled()
    expect(storeMock.removeLoading).not.toHaveBeenCalled()
    expect(loadingUnit.value).toBe(false)
  })

  it('uses store add/remove when no loadingUnit', async (): Promise<void> => {
    const cb = vi.fn().mockResolvedValue('ok')

    const result = await handleLoading(cb)

    expect(storeMock.addLoading).toHaveBeenCalledTimes(1)
    expect(storeMock.removeLoading).toHaveBeenCalledTimes(1)
    expect(result).toBe('ok')
  })

  it('skips callback when form validation fails, still releases loading', async (): Promise<void> => {
    handleSubmitMock.mockResolvedValue(false)
    const cb = vi.fn()

    const result = await handleLoading(cb, { formRef: ref({}) })

    expect(cb).not.toHaveBeenCalled()
    expect(storeMock.removeLoading).toHaveBeenCalledTimes(1)
    expect(result).toBeUndefined()
  })

  it('calls default errorCallback (toast.error + console.error) on throw', async (): Promise<void> => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation((): void => {})
    const cb = vi.fn().mockRejectedValue({ response: { data: { message: 'bad' } } })

    await handleLoading(cb)

    expect(toastMock.error).toHaveBeenCalledWith('bad')
    expect(consoleSpy).toHaveBeenCalled()
    expect(storeMock.removeLoading).toHaveBeenCalledTimes(1)
    consoleSpy.mockRestore()
  })

  it('lets custom errorCallback take over (no toast)', async (): Promise<void> => {
    const cb = vi.fn().mockRejectedValue(new Error('x'))
    const errCb = vi.fn().mockReturnValue(undefined)

    await handleLoading(cb, {}, errCb)

    expect(errCb).toHaveBeenCalled()
    expect(toastMock.error).not.toHaveBeenCalled()
  })

  it('extracts error message from nested message.summary', async (): Promise<void> => {
    vi.spyOn(console, 'error').mockImplementation((): void => {})
    const cb = vi.fn().mockRejectedValue({
      response: { data: { message: { summary: 'ohno' } } }
    })

    await handleLoading(cb)
    expect(toastMock.error).toHaveBeenCalledWith('ohno')
  })

  it('falls back to "เกิดข้อผิดพลาด" when error has no message', async (): Promise<void> => {
    vi.spyOn(console, 'error').mockImplementation((): void => {})
    const cb = vi.fn().mockRejectedValue({})

    await handleLoading(cb)
    expect(toastMock.error).toHaveBeenCalledWith('เกิดข้อผิดพลาด')
  })
})
