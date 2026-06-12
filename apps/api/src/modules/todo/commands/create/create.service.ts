import { type CreateTodoModel } from './create.model'

export class CreateTodoService {
  static async execute (
    body: CreateTodoModel.body,
    options?: { dbPath?: string | URL }
  ): Promise<CreateTodoModel.item> {
    const dbPath = options?.dbPath ?? new URL('../../todo.mock.json', import.meta.url)
    const todos = await readTodos(dbPath)
    const timestamp = new Date().toISOString()

    const todo: CreateTodoModel.item = {
      id: Bun.randomUUIDv7(),
      title: body.title,
      description: body.description ?? null,
      completed: false,
      createdAt: timestamp,
      updatedAt: timestamp
    }

    todos.push(todo)
    await writeTodos(dbPath, todos)

    return todo
  }
}

async function readTodos (dbPath: string | URL): Promise<CreateTodoModel.item[]> {
  try {
    return await Bun.file(dbPath).json() as CreateTodoModel.item[]
  } catch {
    return []
  }
}

async function writeTodos (dbPath: string | URL, todos: CreateTodoModel.item[]): Promise<void> {
  await Bun.write(dbPath, JSON.stringify(todos, null, 2) + '\n')
}
