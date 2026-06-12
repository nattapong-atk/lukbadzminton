import { describe, expect, it } from 'bun:test'
import { FindAllTodoService } from './find-all.service'

describe('find all todos', () => {
  it('returns all todos from the mock database file', async () => {
    const dbPath = `/tmp/elysia-template-api/todo-find-all-${Bun.randomUUIDv7()}.json`
    const seed = [
      {
        id: Bun.randomUUIDv7(),
        title: 'First todo',
        description: null,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: Bun.randomUUIDv7(),
        title: 'Second todo',
        description: 'Example',
        completed: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    await Bun.write(dbPath, JSON.stringify(seed, null, 2) + '\n')

    const todos = await FindAllTodoService.execute({ dbPath })

    expect(todos).toHaveLength(2)
  })
})
