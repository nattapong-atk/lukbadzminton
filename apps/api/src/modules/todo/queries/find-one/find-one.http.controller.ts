import { Elysia } from 'elysia'
import { FindOneTodoModel } from './find-one.model'
import { FindOneTodoService } from './find-one.service'

export const FindOneTodoController = new Elysia({ name: 'FindOneTodoController' })
  .get('/:id', async ({ params }) => {
    const data = await FindOneTodoService.execute(params.id)
    return { message: 'success' as const, data }
  }, {
    params: FindOneTodoModel.params,
    detail: {
      summary: 'Get a todo by ID',
      tags: ['Todo']
    },
    response: {
      200: FindOneTodoModel.response
    }
  })
