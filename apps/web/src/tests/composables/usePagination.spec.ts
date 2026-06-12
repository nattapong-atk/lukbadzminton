import { describe, expect, it } from 'vitest'
import { useExtractPagination, useLocalPagination, usePagination } from '@/composables/usePagination'

describe('useExtractPagination', (): void => {
  it('returns defaults when no input', (): void => {
    expect(useExtractPagination()).toEqual({
      page: 1,
      limit: 10,
      count: 0,
      totalPage: 1
    })
  })

  it('overrides defaults with provided values', (): void => {
    expect(useExtractPagination({ page: 3, limit: 50 })).toEqual({
      page: 3,
      limit: 50,
      count: 0,
      totalPage: 1
    })
  })
})

describe('usePagination', (): void => {
  it('returns refs with initial values', (): void => {
    const { search, sortBy, sortOrder, pagination } = usePagination()

    expect(search.value).toBe('')
    expect(sortBy.value).toBe('')
    expect(sortOrder.value).toBe('desc')
    expect(pagination.value).toEqual({ page: 1, totalPage: 1, count: 0, limit: 10 })
  })
})

describe('useLocalPagination', (): void => {
  it('slices items for current page', (): void => {
    const items = Array.from({ length: 25 }, (_v: unknown, i: number): number => i + 1)
    const { displayItems, pagination, updatePagination } = useLocalPagination<number>(items)

    expect(pagination.value.count).toBe(25)
    expect(pagination.value.totalPage).toBe(3)
    expect(displayItems.value).toHaveLength(10)
    expect(displayItems.value[0]).toBe(1)

    pagination.value.page = 3
    updatePagination()
    expect(displayItems.value).toEqual([21, 22, 23, 24, 25])
  })

  it('updateItems replaces collection + recomputes totals', (): void => {
    const { displayItems, pagination, updateItems } = useLocalPagination<number>([])

    expect(pagination.value.totalPage).toBe(1)
    updateItems([1, 2, 3, 4, 5])
    expect(pagination.value.count).toBe(5)
    expect(pagination.value.totalPage).toBe(1)
    expect(displayItems.value).toEqual([1, 2, 3, 4, 5])
  })

  it('empty input keeps totalPage at 1', (): void => {
    const { pagination, displayItems } = useLocalPagination<number>()
    expect(pagination.value.count).toBe(0)
    expect(pagination.value.totalPage).toBe(1)
    expect(displayItems.value).toEqual([])
  })
})
