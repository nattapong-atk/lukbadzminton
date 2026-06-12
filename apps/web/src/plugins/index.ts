import type { App } from 'vue'
import { PrimeVueVolt } from '@repo/primevue-volt'
import router from '../router'
import pinia from './Pinia.plugin'

export default function registerPlugins (app: App<Element>): App<Element> {
  return app
    .use(router)
    .use(pinia)
    .use(PrimeVueVolt)
}
