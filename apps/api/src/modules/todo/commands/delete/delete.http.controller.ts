import { Elysia } from 'elysia'
import { DeleteTodoModel } from './delete.model'
import { DeleteTodoService } from './delete.service'

export const DeleteTodoController = new Elysia({ name: 'DeleteTodoController' })
  .delete('/:id', async ({ params }) => {
    await DeleteTodoService.execute(params.id)
    return { message: 'success' as const }
  }, {
    params: DeleteTodoModel.params,
    detail: {
      summary: 'Delete a todo',
      tags: ['Todo']
    },
    response: {
      200: DeleteTodoModel.response
    }
  })
