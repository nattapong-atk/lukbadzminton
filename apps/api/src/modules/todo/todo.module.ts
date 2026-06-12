import { Elysia } from 'elysia'
import { FindAllTodoController } from './queries/find-all/find-all.http.controller'
import { FindOneTodoController } from './queries/find-one/find-one.http.controller'
import { CreateTodoController } from './commands/create/create.http.controller'
import { UpdateTodoController } from './commands/update/update.http.controller'
import { DeleteTodoController } from './commands/delete/delete.http.controller'

const TodoModule = new Elysia({ name: 'TodoModule', prefix: '/todos', tags: ['Todo'] })
  .use(FindAllTodoController)
  .use(FindOneTodoController)
  .use(CreateTodoController)
  .use(UpdateTodoController)
  .use(DeleteTodoController)

export default TodoModule
