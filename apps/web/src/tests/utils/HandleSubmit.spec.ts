import { ref, type Ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handleSubmit, scrollToFirstError } from '@/utils/HandleSubmit'

describe('handleSubmit', (): void => {
  it('returns true when no formRef', async (): Promise<void> => {
    expect(await handleSubmit()).toBe(true)
  })

  it('returns true when ref value is null', async (): Promise<void> => {
    const formRef: Ref<unknown> = ref(null)
    expect(await handleSubmit(formRef)).toBe(true)
  })

  it('returns true when ref has no validate fn', async (): Promise<void> => {
    const formRef: Ref<unknown> = ref({})
    expect(await handleSubmit(formRef)).toBe(true)
  })

  it('returns true when validate resolves valid', async (): Promise<void> => {
    const formRef: Ref<{ validate: () => Promise<{ valid: boolean }> }> = ref({
      validate: vi.fn().mockResolvedValue({ valid: true })
    })
    expect(await handleSubmit(formRef)).toBe(true)
  })

  it('returns false and scrolls to first error element when invalid', async (): Promise<void> => {
    const el = document.createElement('div')
    el.id = 'field-x'
    document.body.appendChild(el)
    const scrollSpy = vi.spyOn(el, 'scrollIntoView').mockImplementation((): void => {})

    const formRef: Ref<{ validate: () => Promise<unknown> }> = ref({
      validate: vi.fn().mockResolvedValue({
        valid: false,
        errors: [{ id: 'field-x' }]
      })
    })

    const result = await handleSubmit(formRef)
    expect(result).toBe(false)
    expect(scrollSpy).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
      inline: 'center'
    })

    document.body.removeChild(el)
  })
})

describe('scrollToFirstError', (): void => {
  let input: HTMLInputElement

  beforeEach((): void => {
    input = document.createElement('input')
    input.setAttribute('name', 'email')
    document.body.appendChild(input)
  })

  afterEach((): void => {
    document.body.innerHTML = ''
  })

  it('no-op when errors object empty', (): void => {
    const scrollSpy = vi.spyOn(input, 'scrollIntoView').mockImplementation((): void => {})
    scrollToFirstError({})
    expect(scrollSpy).not.toHaveBeenCalled()
  })

  it('queries by name selector, scrolls, and focuses with preventScroll', (): void => {
    const scrollSpy = vi.spyOn(input, 'scrollIntoView').mockImplementation((): void => {})
    const focusSpy = vi.spyOn(input, 'focus')
    const querySpy = vi.spyOn(document, 'querySelector')

    scrollToFirstError({ email: {}, name: {} })

    expect(querySpy).toHaveBeenCalledWith('[name="email"],[name="name"]')
    expect(scrollSpy).toHaveBeenCalled()
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true })
  })
})
