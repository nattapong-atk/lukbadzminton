import { describe, expect, it, vi } from 'vitest'
import {
  emailNoThai,
  number,
  numberNoDecimal,
  numberTwoDecimal,
  telInput,
  telInputWithPrefix
} from '@/utils/Keypress'

interface IFakeEvent {
  which?: number
  keyCode?: number
  key?: string
  ctrlKey?: boolean
  metaKey?: boolean
  target?: { value: string, selectionStart: number }
  preventDefault: ReturnType<typeof vi.fn>
}

function event (init: Partial<IFakeEvent> = {}): IFakeEvent {
  return {
    preventDefault: vi.fn(),
    ...init
  }
}

describe('number', (): void => {
  it('allows digit charCodes', (): void => {
    const e = event({ which: 49 })
    expect(number(e)).toBe(true)
    expect(e.preventDefault).not.toHaveBeenCalled()
  })

  it('allows "." (46)', (): void => {
    const e = event({ which: 46 })
    expect(number(e)).toBe(true)
  })

  it('blocks letters', (): void => {
    const e = event({ which: 65 })
    expect(number(e)).toBe(false)
    expect(e.preventDefault).toHaveBeenCalled()
  })
})

describe('numberNoDecimal', (): void => {
  it('blocks "." (46)', (): void => {
    const e = event({ which: 46 })
    expect(numberNoDecimal(e)).toBe(false)
    expect(e.preventDefault).toHaveBeenCalled()
  })

  it('blocks digits that push PERCENTAGE > 100', (): void => {
    const e = event({ which: 53 })
    expect(numberNoDecimal(e, 'PERCENTAGE', 99)).toBe(false)
    expect(e.preventDefault).toHaveBeenCalled()
  })

  it('allows digits when PERCENTAGE result <= 100', (): void => {
    const e = event({ which: 48 })
    expect(numberNoDecimal(e, 'PERCENTAGE', 10)).toBe(true)
  })

  it('allows digits with no discountType', (): void => {
    const e = event({ which: 57 })
    expect(numberNoDecimal(e)).toBe(true)
  })
})

describe('telInput', (): void => {
  it('allows "+" (43)', (): void => {
    const e = event({ which: 43 })
    expect(telInput(e)).toBe(true)
  })

  it('blocks "." (46)', (): void => {
    const e = event({ which: 46 })
    expect(telInput(e)).toBe(false)
  })

  it('allows digit 7', (): void => {
    const e = event({ which: 55 })
    expect(telInput(e)).toBe(true)
  })
})

describe('telInputWithPrefix', (): void => {
  it.each([
    [32, 'space'],
    [40, '('],
    [41, ')'],
    [43, '+'],
    [45, '-']
  ])('allows charCode %i (%s)', (which: number): void => {
    const e = event({ which })
    expect(telInputWithPrefix(e)).toBe(true)
  })

  it('falls through to telInput for other codes', (): void => {
    const e = event({ which: 65 })
    expect(telInputWithPrefix(e)).toBe(false)
    expect(e.preventDefault).toHaveBeenCalled()
  })
})

describe('numberTwoDecimal', (): void => {
  it('blocks second "." when already present', (): void => {
    const e = event({
      which: 46,
      target: { value: '1.2', selectionStart: 3 }
    })
    expect(numberTwoDecimal(e)).toBe(false)
    expect(e.preventDefault).toHaveBeenCalled()
  })

  it('blocks third decimal digit', (): void => {
    const e = event({
      which: 51,
      target: { value: '1.23', selectionStart: 4 }
    })
    expect(numberTwoDecimal(e)).toBe(false)
  })

  it('allows digit before decimal even if decimals already full', (): void => {
    const e = event({
      which: 51,
      target: { value: '1.23', selectionStart: 1 }
    })
    expect(numberTwoDecimal(e)).toBe(true)
  })

  it('blocks letters', (): void => {
    const e = event({ which: 65, target: { value: '', selectionStart: 0 } })
    expect(numberTwoDecimal(e)).toBe(false)
  })
})

describe('emailNoThai', (): void => {
  it('blocks Thai characters', (): void => {
    const e = event({ key: 'ก' })
    expect(emailNoThai(e)).toBe(false)
    expect(e.preventDefault).toHaveBeenCalled()
  })

  it('allows ASCII letters', (): void => {
    const e = event({ key: 'a' })
    expect(emailNoThai(e)).toBe(true)
  })

  it('allows Backspace, ArrowLeft, Tab and modifier keys', (): void => {
    expect(emailNoThai(event({ key: 'Backspace' }))).toBe(true)
    expect(emailNoThai(event({ key: 'ArrowLeft' }))).toBe(true)
    expect(emailNoThai(event({ key: 'Tab' }))).toBe(true)
    expect(emailNoThai(event({ key: 'a', ctrlKey: true }))).toBe(true)
    expect(emailNoThai(event({ key: 'a', metaKey: true }))).toBe(true)
  })
})
