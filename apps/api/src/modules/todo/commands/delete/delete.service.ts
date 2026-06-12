import { BadRequestError } from '@/libs/middlewares/error-handler/domain/exceptions/BadRequestError'

export class DeleteTodoService {
  static async execute (id: string, options?: { dbPath?: string | URL }): Promise<void> {
    const dbPath = options?.dbPath ?? new URL('../../todo.mock.json', import.meta.url)
    const todos = await readTodos(dbPath)
    const index = todos.findIndex((item) => item.id === id)

    if (index === -1) {
      throw new BadRequestError(`Todo with id "${id}" not found`)
    }

    todos.splice(index, 1)
    await writeTodos(dbPath, todos)
  }
}

async function readTodos (dbPath: string | URL): Promise<Array<{ id: string }>> {
  try {
    return await Bun.file(dbPath).json() as Array<{ id: string }>
  } catch {
    return []
  }
}

async function writeTodos (dbPath: string | URL, todos: Array<{ id: string }>): Promise<void> {
  await Bun.write(dbPath, JSON.stringify(todos, null, 2) + '\n')
}
