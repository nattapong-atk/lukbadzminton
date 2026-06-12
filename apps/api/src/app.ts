import { Elysia } from 'elysia'
import AppController from './app.controller'
import AppModule from './app.module'
import AppPlugin from './app.plugin'
import { ErrorHandler } from './libs/middlewares/error-handler'

const PORT = process.env.PORT || Bun.env.PORT || 3000

export const App = new Elysia({ name: 'App', serve: { idleTimeout: 60 } })
  .use(AppPlugin)
  // NOTE: this error handler is lazy loaded when use in AppPlugin will not occur
  .use(ErrorHandler)
  .use(AppController)
  .use(AppModule)
  .listen(PORT)

export type App = typeof App

// eslint-disable-next-line no-console
console.log(
  `🦊 Elysia is running at http://${App.server?.hostname}:${App.server?.port}`
)
