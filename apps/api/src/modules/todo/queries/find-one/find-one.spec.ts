import { describe, expect, it } from 'bun:test'
import { FindOneTodoService } from './find-one.service'

describe('find one todo', () => {
  it('returns one todo from the mock database file', async () => {
    const dbPath = `/tmp/elysia-template-api/todo-find-one-${Bun.randomUUIDv7()}.json`
    const seed = [
      {
        id: Bun.randomUUIDv7(),
        title: 'Lookup todo',
        description: null,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    await Bun.write(dbPath, JSON.stringify(seed, null, 2) + '\n')

    const todo = await FindOneTodoService.execute(seed[0]!.id, { dbPath })

    expect(todo.id).toBe(seed[0]!.id)
  })
})
