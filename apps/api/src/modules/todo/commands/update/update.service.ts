import { BadRequestError } from '@/libs/middlewares/error-handler/domain/exceptions/BadRequestError'
import { type UpdateTodoModel } from './update.model'

export class UpdateTodoService {
  static async execute (
    id: string,
    body: UpdateTodoModel.body,
    options?: { dbPath?: string | URL }
  ): Promise<UpdateTodoModel.item> {
    const dbPath = options?.dbPath ?? new URL('../../todo.mock.json', import.meta.url)
    const todos = await readTodos(dbPath)
    const todo = todos.find((item) => item.id === id)

    if (!todo) {
      throw new BadRequestError(`Todo with id "${id}" not found`)
    }

    if (body.title !== undefined) todo.title = body.title
    if (body.description !== undefined) todo.description = body.description
    if (body.completed !== undefined) todo.completed = body.completed
    todo.updatedAt = new Date().toISOString()

    await writeTodos(dbPath, todos)

    return todo
  }
}

async function readTodos (dbPath: string | URL): Promise<UpdateTodoModel.item[]> {
  try {
    return await Bun.file(dbPath).json() as UpdateTodoModel.item[]
  } catch {
    return []
  }
}

async function writeTodos (dbPath: string | URL, todos: UpdateTodoModel.item[]): Promise<void> {
  await Bun.write(dbPath, JSON.stringify(todos, null, 2) + '\n')
}
