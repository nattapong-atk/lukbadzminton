import { t } from 'elysia'
import { SortOrderEnum } from './enum.common'

export const CommonResponseModel = t.Object({
  message: t.Literal('success')
})
export type CommonResponseModel = typeof CommonResponseModel.static

export const CommonPaginationResponseModel = t.Object({
  message: t.Literal('success'),
  totalPage: t.Number(),
  page: t.Number(),
  limit: t.Number(),
  count: t.Number()
})
export type CommonPaginationResponseModel = typeof CommonPaginationResponseModel.static

export const CommonPaginationModel = t.Object({
  page: t.Integer({ default: 1 }),
  limit: t.Integer({ default: 10 }),
  sortBy: t.Optional(t.String({ default: 'createdAt' })),
  sortOrder: t.Optional(t.Enum(SortOrderEnum, { default: SortOrderEnum.DESC })),
  search: t.Optional(t.String({ default: '' }))
})
export type CommonPaginationModel = typeof CommonPaginationModel.static

export const CommonPaginationSettingModel = t.Omit(CommonPaginationModel, ['sortBy', 'sortOrder', 'search'])
export type CommonPaginationSettingModel = typeof CommonPaginationSettingModel.static
