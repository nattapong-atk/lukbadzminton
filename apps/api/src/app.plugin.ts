import { Elysia } from 'elysia'
import cors from '@elysiajs/cors'
import openapi from '@elysiajs/openapi'
import { logger } from '@tqman/nice-logger'
import { getCorsCredentialsFlag, getOrigins } from './libs/utils/cors.util'

const corsConfig: Parameters<typeof cors>[0] = {
  origin: getOrigins(),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
}

if (getCorsCredentialsFlag()) {
  corsConfig.credentials = true
}

const AppPlugin = new Elysia({ name: 'AppPlugin' })
  .use(cors(corsConfig))
  .use(logger({
    withTimestamp: true,
    enabled: true,
    mode: 'live'
  }))
  .use(openapi({
    documentation: {
      info: {
        title: 'Elysia API',
        version: '1.0.0'
      }
    }
  }))

export default AppPlugin
