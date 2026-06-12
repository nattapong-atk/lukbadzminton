import { beforeEach, describe, expect, it, vi } from 'vitest'

const { cookiesMock } = vi.hoisted((): { cookiesMock: { set: ReturnType<typeof vi.fn>, get: ReturnType<typeof vi.fn> } } => ({
  cookiesMock: {
    set: vi.fn(),
    get: vi.fn()
  }
}))

vi.mock('js-cookie', (): { default: typeof cookiesMock } => ({
  default: cookiesMock
}))

import { accessTokenStorage } from '@/utils/Storage'

describe('accessTokenStorage', (): void => {
  beforeEach((): void => {
    cookiesMock.set.mockReset()
    cookiesMock.get.mockReset()
  })

  describe('setItem', (): void => {
    it('base64-encodes payload and uses Date(expireIn*1000) when expireIn present', (): void => {
      const state = JSON.stringify({
        userToken: { accessToken: 'abc', expireIn: 1_700_000_000 }
      })

      accessTokenStorage.setItem('user_access_token', state)

      expect(cookiesMock.set).toHaveBeenCalledTimes(1)
      const [key, value, opts] = cookiesMock.set.mock.calls[0]
      expect(key).toBe('user_access_token')
      expect(value).toBe(btoa(state))
      expect(opts.expires).toBeInstanceOf(Date)
      expect((opts.expires as Date).getTime()).toBe(1_700_000_000 * 1000)
    })

    it('falls back to 3 (days) when expireIn null', (): void => {
      const state = JSON.stringify({
        userToken: { accessToken: 'abc', expireIn: null }
      })

      accessTokenStorage.setItem('user_access_token', state)

      const [, , opts] = cookiesMock.set.mock.calls[0]
      expect(opts.expires).toBe(3)
    })
  })

  describe('getItem', (): void => {
    it('returns atob-decoded value when cookie present', (): void => {
      const raw = '{"userToken":{"accessToken":"abc"}}'
      cookiesMock.get.mockReturnValue(btoa(raw))

      expect(accessTokenStorage.getItem()).toBe(raw)
      expect(cookiesMock.get).toHaveBeenCalledWith('user_access_token')
    })

    it('returns empty string when cookie missing', (): void => {
      cookiesMock.get.mockReturnValue(undefined)
      expect(accessTokenStorage.getItem()).toBe('')
    })
  })
})
