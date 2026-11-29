import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/admin.css'
import { initStorage } from '../lib/data.js'
import AdminView from '../views/AdminView.vue'

initStorage()
createApp(AdminView).mount('#app')
