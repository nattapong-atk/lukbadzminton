import { Elysia } from 'elysia'
import { FindAllTodoModel } from './find-all.model'
import { FindAllTodoService } from './find-all.service'

export const FindAllTodoController = new Elysia({ name: 'FindAllTodoController' })
  .get('/', async () => {
    const data = await FindAllTodoService.execute()
    return { message: 'success' as const, data }
  }, {
    detail: {
      summary: 'Get all todos',
      tags: ['Todo']
    },
    response: {
      200: FindAllTodoModel.response
    }
  })
