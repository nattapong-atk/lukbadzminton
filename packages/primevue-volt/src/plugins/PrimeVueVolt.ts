import PrimeVueConfig from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import type { App, Plugin } from 'vue'

export const PrimeVueVolt: Plugin = {
  install (app: App): void {
    app.use(PrimeVueConfig, { unstyled: true })
    app.use(ToastService)
    app.use(ConfirmationService)
  }
}
