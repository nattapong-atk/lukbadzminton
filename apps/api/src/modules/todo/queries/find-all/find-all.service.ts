import { type FindAllTodoModel } from './find-all.model'

export class FindAllTodoService {
  static async execute (options?: { dbPath?: string | URL }): Promise<FindAllTodoModel.item[]> {
    const dbPath = options?.dbPath ?? new URL('../../todo.mock.json', import.meta.url)

    try {
      return await Bun.file(dbPath).json() as FindAllTodoModel.item[]
    } catch {
      return []
    }
  }
}
