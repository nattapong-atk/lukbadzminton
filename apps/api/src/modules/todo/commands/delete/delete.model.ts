import { t } from 'elysia'

export namespace DeleteTodoModel {
  export const params = t.Object({
    id: t.String({ format: 'uuid' })
  })
  export type params = typeof params.static

  export const response = t.Object({
    message: t.Literal('success')
  })
  export type response = typeof response.static
}
