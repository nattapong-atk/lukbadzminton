import { t } from 'elysia'

export namespace FindAllTodoModel {
  export const item = t.Object({
    id: t.String({ format: 'uuid' }),
    title: t.String({ minLength: 1, maxLength: 120 }),
    description: t.Nullable(t.String({ maxLength: 500 })),
    completed: t.Boolean(),
    createdAt: t.String({ format: 'date-time' }),
    updatedAt: t.String({ format: 'date-time' })
  })
  export type item = typeof item.static

  export const response = t.Object({
    message: t.Literal('success'),
    data: t.Array(item)
  })
  export type response = typeof response.static
}
