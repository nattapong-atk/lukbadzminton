import { treaty } from '@elysiajs/eden'
import type { App } from 'api/type'

export type ApiClient = ReturnType<typeof treaty<App>>

type TreatyOptions = Parameters<typeof treaty<App>>[1]

export function createApiClient (baseUrl: string, options?: TreatyOptions): ApiClient {
  return treaty<App>(baseUrl, options)
}

export async function unwrap<T extends { data: unknown, error: unknown }> (
  promise: Promise<T>
): Promise<NonNullable<T['data']>> {
  const result = await promise
  if (result.error) {
    throw result.error
  }
  return result.data as NonNullable<T['data']>
}

export type { App } from 'api/type'
export type { Treaty } from '@elysiajs/eden'
