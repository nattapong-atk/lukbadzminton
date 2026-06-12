import { Elysia } from 'elysia'
import { CreateTodoModel } from './create.model'
import { CreateTodoService } from './create.service'

export const CreateTodoController = new Elysia({ name: 'CreateTodoController' })
  .post('/', async ({ body, set }) => {
    set.status = 201
    const data = await CreateTodoService.execute(body)
    return { message: 'success' as const, data }
  }, {
    body: CreateTodoModel.body,
    detail: {
      summary: 'Create a new todo',
      tags: ['Todo']
    },
    response: {
      201: CreateTodoModel.response
    }
  })
