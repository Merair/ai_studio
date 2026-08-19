import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'
import { usePlatformStore } from './stores/platform'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

const platform = usePlatformStore(pinia)
platform.start()

app.mount('#app')
