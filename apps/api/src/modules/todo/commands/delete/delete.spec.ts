import { describe, expect, it } from 'bun:test'
import { DeleteTodoService } from './delete.service'

describe('delete todo', () => {
  it('deletes a todo from the mock database file', async () => {
    const dbPath = `/tmp/elysia-template-api/todo-delete-${Bun.randomUUIDv7()}.json`
    const seed = [
      {
        id: Bun.randomUUIDv7(),
        title: 'Remove item',
        description: null,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    await Bun.write(dbPath, JSON.stringify(seed, null, 2) + '\n')

    await DeleteTodoService.execute(seed[0]!.id, { dbPath })

    const todos = await Bun.file(dbPath).json() as unknown[]
    expect(todos).toHaveLength(0)
  })
})
