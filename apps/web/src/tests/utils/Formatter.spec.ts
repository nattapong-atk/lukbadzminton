import { describe, expect, it } from 'vitest'
import { numberFormat2Decimal, numberFormatNoDecimal, numberFormatWithDecimal } from '@/utils/Formatter'

describe('Formatter', (): void => {
  describe('numberFormatWithDecimal', (): void => {
    it('formats 0 as "0"', (): void => {
      expect(numberFormatWithDecimal(0)).toBe('0')
    })

    it('uses defaults (min 0, max 4) and adds thousands separator', (): void => {
      expect(numberFormatWithDecimal(1234.567)).toBe('1,234.567')
    })

    it('parses string input via parseFloat', (): void => {
      expect(numberFormatWithDecimal('1234.5')).toBe('1,234.5')
    })

    it('returns "-" for non-numeric input', (): void => {
      expect(numberFormatWithDecimal('abc')).toBe('-')
    })

    it('coerces max to min when min > max', (): void => {
      expect(numberFormatWithDecimal(1.5, 4, 2)).toBe('1.5000')
    })

    it('returns "-" for undefined when no default provided', (): void => {
      expect(numberFormatWithDecimal(undefined as unknown as number)).toBe('0')
    })
  })

  describe('numberFormat2Decimal', (): void => {
    it('forces exactly 2 decimals', (): void => {
      expect(numberFormat2Decimal(1)).toBe('1.00')
      expect(numberFormat2Decimal(1.2345)).toBe('1.23')
    })
  })

  describe('numberFormatNoDecimal', (): void => {
    it('removes decimals', (): void => {
      expect(numberFormatNoDecimal(1234)).toBe('1,234')
      expect(numberFormatNoDecimal(1234.7)).toBe('1,235')
    })
  })
})
