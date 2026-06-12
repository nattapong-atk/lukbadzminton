import { describe, expect, it } from 'bun:test'
import { CreateTodoService } from './create.service'

describe('create todo', () => {
  it('creates a todo in the mock database file', async () => {
    const dbPath = `/tmp/elysia-template-api/todo-create-${Bun.randomUUIDv7()}.json`
    await Bun.write(dbPath, '[]\n')

    const created = await CreateTodoService.execute({
      title: 'Write Todo docs',
      description: 'Document the module'
    }, { dbPath })

    const todos = await Bun.file(dbPath).json() as Array<{ id: string, title: string }>

    expect(created.title).toBe('Write Todo docs')
    expect(todos).toHaveLength(1)
    expect(todos[0]?.id).toBe(created.id)
  })
})
