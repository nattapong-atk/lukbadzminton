import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce } from '@/composables/useDebounce'

describe('UseDebounce', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers()
  })

  afterEach((): void => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('invokes function once after default delay (1500ms)', (): void => {
    const spy = vi.fn()
    const debounced = useDebounce(spy)

    debounced('a')
    debounced('b')
    debounced('c')
    vi.advanceTimersByTime(1499)
    expect(spy).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith('c')
  })

  it('respects custom delay', (): void => {
    const spy = vi.fn()
    const debounced = useDebounce(spy, 200)

    debounced(1)
    vi.advanceTimersByTime(199)
    expect(spy).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(spy).toHaveBeenCalledWith(1)
  })

  it('cancel() prevents pending call', (): void => {
    const spy = vi.fn()
    const debounced = useDebounce(spy, 100)

    debounced('x')
    debounced.cancel()
    vi.advanceTimersByTime(500)
    expect(spy).not.toHaveBeenCalled()
  })

  it('flush() fires immediately and clears timer', (): void => {
    const spy = vi.fn()
    const debounced = useDebounce(spy, 1000)

    debounced('y')
    debounced.flush()
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith('y')

    vi.advanceTimersByTime(2000)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('flush() is a no-op when nothing pending', (): void => {
    const spy = vi.fn()
    const debounced = useDebounce(spy, 100)

    debounced.flush()
    expect(spy).not.toHaveBeenCalled()
  })

  it('preserves this binding', (): void => {
    const ctx = { value: 42, spy: vi.fn() }
    function method (this: typeof ctx): void {
      this.spy(this.value)
    }
    const debounced = useDebounce(method, 50)
    debounced.call(ctx)
    vi.advanceTimersByTime(50)
    expect(ctx.spy).toHaveBeenCalledWith(42)
  })
})
