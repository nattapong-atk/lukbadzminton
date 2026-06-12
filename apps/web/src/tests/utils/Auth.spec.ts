import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthModule from '@/utils/Auth'

interface IFakeAuthStore {
  userToken?: { accessToken?: string } | null
}

let storeImpl: IFakeAuthStore = {}

vi.mock('@/stores/Auth', (): { useAuthStore: () => IFakeAuthStore } => ({
  useAuthStore: (): IFakeAuthStore => storeImpl
}))

async function load (): Promise<typeof AuthModule> {
  return import('@/utils/Auth')
}

describe('Auth utils', (): void => {
  beforeEach((): void => {
    vi.resetModules()
  })

  afterEach((): void => {
    storeImpl = {}
  })

  it('getAccessToken returns token when present', async (): Promise<void> => {
    storeImpl = { userToken: { accessToken: 'tok-1' } }
    const { getAccessToken } = await load()
    expect(getAccessToken()).toBe('tok-1')
  })

  it('getAccessToken returns null when userToken missing', async (): Promise<void> => {
    storeImpl = {}
    const { getAccessToken } = await load()
    expect(getAccessToken()).toBeNull()
  })

  it('getAccessToken returns null when accessToken empty string', async (): Promise<void> => {
    storeImpl = { userToken: { accessToken: '' } }
    const { getAccessToken } = await load()
    expect(getAccessToken()).toBeNull()
  })

  it('getAuthToken wraps token as Bearer header', async (): Promise<void> => {
    storeImpl = { userToken: { accessToken: 'tok-2' } }
    const { getAuthToken } = await load()
    expect(getAuthToken()).toEqual({
      key: 'Authorization',
      value: 'Bearer tok-2'
    })
  })

  it('getAuthToken returns null when no access token', async (): Promise<void> => {
    storeImpl = {}
    const { getAuthToken } = await load()
    expect(getAuthToken()).toBeNull()
  })
})
