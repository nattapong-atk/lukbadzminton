import Elysia from 'elysia'
import TodoModule from './modules/todo/todo.module'

const AppModule = new Elysia({ name: 'AppModule', prefix: '/api' })
  .use(TodoModule)

export default AppModule
