import { createApiClient } from '@repo/eden'

export const apiClient = createApiClient(import.meta.env.VITE_API_URL)

export { unwrap } from '@repo/eden'
export type { App, Treaty } from '@repo/eden'
