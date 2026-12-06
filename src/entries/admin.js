import { createApp } from 'vue'
// Start the admin page and load its styles.
import '../styles/style.css'
import '../styles/admin.css'
import { initStorage } from '../lib/data.js'
import AdminView from '../views/AdminView.vue'

initStorage()
createApp(AdminView).mount('#app')
