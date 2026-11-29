import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/login.css'
import { initStorage } from '../lib/data.js'
import LoginView from '../views/LoginView.vue'

initStorage()
createApp(LoginView).mount('#app')
