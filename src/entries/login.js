import { createApp } from 'vue'
// Start the login page and load its styles.
import '../styles/style.css'
import '../styles/login.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import LoginView from '../views/LoginView.vue'

initStorage()
createApp(LoginView).mount('#app')
