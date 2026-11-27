import type { App } from 'vue'
import ZodForm from '../components/ZodForm.vue'

// A plain ({ app }) => void function: Quasar runs it as a boot file, and apps without the
// Quasar CLI (such as microfrontends) can call it themselves. quasar/wrappers' boot() only
// returned its argument and is not available outside the Quasar CLI.
export default function register({ app }: { app: App }) {
  app.component('ZodForm', ZodForm)
}
