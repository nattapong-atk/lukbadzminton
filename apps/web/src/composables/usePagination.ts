import { ref, type Ref } from 'vue'
import type { IPagination } from '@/models/Global.model'

export function useExtractPagination (input?: Partial<IPagination>): IPagination {
  return {
    page: input?.page ?? 1,
    limit: input?.limit ?? 10,
    count: input?.count ?? 0,
    totalPage: input?.totalPage ?? 1
  }
}

export interface IUsePagination {
  search: Ref<string>
  sortBy: Ref<string>
  sortOrder: Ref<'asc' | 'desc'>
  pagination: Ref<IPagination>
  extractPagination: (input?: Partial<IPagination>) => IPagination
}

export function usePagination (): IUsePagination {
  const sortBy = ref<string>('')
  const sortOrder = ref<'asc' | 'desc'>('desc')
  const search = ref<string>('')
  const pagination = ref<IPagination>({
    page: 1,
    totalPage: 1,
    count: 0,
    limit: 10
  })

  return {
    search,
    sortBy,
    sortOrder,
    pagination,
    extractPagination: useExtractPagination
  }
}

interface IUseLocalPagination<T> extends IUsePagination {
  displayItems: Ref<T[]>
  updateItems(updateItems: T[]): void
  updatePagination(): void
}

export function useLocalPagination<T> (inputItems: T[] = []): IUseLocalPagination<T> {
  const { search, sortBy, sortOrder, pagination, extractPagination } = usePagination()

  const items = ref<T[]>([]) as Ref<T[]>
  const displayItems = ref<T[]>([]) as Ref<T[]>

  function updatePagination (): void {
    const startItem = ((pagination.value.page ?? 1) - 1) * (pagination.value.limit ?? 10)
    const endItem = (pagination.value.page ?? 1) * (pagination.value.limit ?? 10)
    displayItems.value = items.value.slice(startItem, endItem)
  }

  function updateItems (updateItems: T[] = []): void {
    items.value = [...updateItems]
    pagination.value.count = updateItems.length
    pagination.value.totalPage = Math.ceil(pagination.value.count / (pagination.value.limit ?? 10)) || 1
    updatePagination()
  }

  updateItems(inputItems)

  return {
    search,
    sortBy,
    sortOrder,
    pagination,
    extractPagination,
    displayItems,
    updateItems,
    updatePagination
  }
}

export default usePagination
