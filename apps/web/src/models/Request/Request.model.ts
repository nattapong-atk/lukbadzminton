import type { IPaginationRequest } from '../Global.model'

export type Locale = 'EN' | 'TH'
export interface IBasePaginationRequest extends IPaginationRequest {
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  locale?: Locale
}
