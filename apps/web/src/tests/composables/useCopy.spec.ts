import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as UseCopyModule from '@/composables/useCopy'

const toastMock = {
  success: vi.fn(),
  error: vi.fn()
}

vi.mock('@/plugins/Toast.plugin', (): { toast: typeof toastMock } => ({
  toast: toastMock
}))

async function loadUseCopy (): Promise<typeof UseCopyModule> {
  return import('@/composables/useCopy')
}

function setClipboard (writeText: (text: string) => Promise<void>): void {
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
    writable: true
  })
}

describe('UseCopy', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers()
    toastMock.success.mockReset()
    toastMock.error.mockReset()
  })

  afterEach((): void => {
    vi.useRealTimers()
  })

  it('copies text, fires success toast, flips isCopied, resets after 2000ms', async (): Promise<void> => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard(writeText)

    const { useCopy } = await loadUseCopy()
    const { isCopied, copy } = useCopy()

    await copy('hello')
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(toastMock.success).toHaveBeenCalledWith('Copied "hello" to clipboard')
    expect(isCopied.value).toBe(true)

    vi.advanceTimersByTime(2000)
    expect(isCopied.value).toBe(false)
  })

  it('fires error toast and keeps isCopied false on clipboard rejection', async (): Promise<void> => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    setClipboard(writeText)

    const { useCopy } = await loadUseCopy()
    const { isCopied, copy } = useCopy()

    await copy('boom')
    expect(toastMock.error).toHaveBeenCalledWith('Failed to copy to clipboard')
    expect(toastMock.success).not.toHaveBeenCalled()
    expect(isCopied.value).toBe(false)
  })
})
