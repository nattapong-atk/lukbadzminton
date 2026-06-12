import { t } from 'elysia'

export namespace FindOneTodoModel {
  export const item = t.Object({
    id: t.String({ format: 'uuid' }),
    title: t.String({ minLength: 1, maxLength: 120 }),
    description: t.Nullable(t.String({ maxLength: 500 })),
    completed: t.Boolean(),
    createdAt: t.String({ format: 'date-time' }),
    updatedAt: t.String({ format: 'date-time' })
  })
  export type item = typeof item.static

  export const params = t.Object({
    id: t.String({ format: 'uuid' })
  })
  export type params = typeof params.static

  export const response = t.Object({
    message: t.Literal('success'),
    data: item
  })
  export type response = typeof response.static
}
