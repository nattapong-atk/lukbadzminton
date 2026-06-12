import { Elysia } from 'elysia'
import { UpdateTodoModel } from './update.model'
import { UpdateTodoService } from './update.service'

export const UpdateTodoController = new Elysia({ name: 'UpdateTodoController' })
  .patch('/:id', async ({ params, body }) => {
    const data = await UpdateTodoService.execute(params.id, body)
    return { message: 'success' as const, data }
  }, {
    params: UpdateTodoModel.params,
    body: UpdateTodoModel.body,
    detail: {
      summary: 'Update a todo',
      tags: ['Todo']
    },
    response: {
      200: UpdateTodoModel.response
    }
  })
