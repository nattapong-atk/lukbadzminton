type TPaginationLimit = 5 | 10 | 50 | 100

export interface IPaginationRequest {
  page?: number
  limit?: TPaginationLimit | 9999
}

export interface IPagination extends IPaginationRequest {
  totalPage: number
  count: number
}

export interface IColumn<Row = any> {
  field: keyof Row & string
  header: string
  sortable?: boolean
  value?: (row: Row) => any
}

export interface IMenuItems {
  label: string
  icon?: string
  command?: any
  route?: any
  class?: string
  items?: IMenuItems[]
  [key: string]: any
}

export interface IAuthor {
  id: number | string | null
  firstName: string
  lastName: string
}

export interface IEntity {
  id: number | string | null
  createdAt?: string | null
  deletedAt?: string | null
  updatedAt?: string | null
  createdBy?: IAuthor
  updatedBy?: IAuthor
  acceptedAt?: string | null
  acceptedBy?: IAuthor
  rejectedAt?: string | null
  rejectedBy?: IAuthor
}

export interface IBaseLabelValue {
  key?: string
  type?: 'value' | 'vat' | 'divider'
  label?: string
  value?: string
  labelClass?: string
  valueClass?: string
}

export interface IBaseOptions<T = string | number> {
  title: string
  value: T | null | boolean
}

export type IBaseOption<T = string | number> = IBaseOptions<T>

export interface IFormSelectField {
  key: string
  label: string
  options: Array<IBaseLabelValue | Record<string, unknown>>
  required?: boolean
  optionLabel?: string
  optionValue?: string
  inputClass?: string
}

export interface IAddress {
  subDistrict: string
  district: string
  province: string
  postalCode: string
}

export interface IFormState {
  [key: string]: {
    invalid?: boolean
    error?: { message?: string }
    errors?: Array<{ message?: string }>
  }
}
