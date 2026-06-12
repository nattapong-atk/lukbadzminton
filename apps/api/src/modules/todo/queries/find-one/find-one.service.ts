import { BadRequestError } from '@/libs/middlewares/error-handler/domain/exceptions/BadRequestError'
import { type FindOneTodoModel } from './find-one.model'

export class FindOneTodoService {
  static async execute (
    id: string,
    options?: { dbPath?: string | URL }
  ): Promise<FindOneTodoModel.item> {
    const dbPath = options?.dbPath ?? new URL('../../todo.mock.json', import.meta.url)
    const todos = await readTodos(dbPath)
    const todo = todos.find((item) => item.id === id)

    if (!todo) {
      throw new BadRequestError(`Todo with id "${id}" not found`)
    }

    return todo
  }
}

async function readTodos (dbPath: string | URL): Promise<FindOneTodoModel.item[]> {
  try {
    return await Bun.file(dbPath).json() as FindOneTodoModel.item[]
  } catch {
    return []
  }
}
