import { describe, expect, it } from 'bun:test'
import { UpdateTodoService } from './update.service'

describe('update todo', () => {
  it('updates a todo in the mock database file', async () => {
    const dbPath = `/tmp/elysia-template-api/todo-update-${Bun.randomUUIDv7()}.json`
    const seed = [
      {
        id: Bun.randomUUIDv7(),
        title: 'Ship API',
        description: null,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    await Bun.write(dbPath, JSON.stringify(seed, null, 2) + '\n')

    const updated = await UpdateTodoService.execute(seed[0]!.id, {
      completed: true
    }, { dbPath })

    expect(updated.completed).toBe(true)
  })
})
