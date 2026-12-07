import { createApp } from 'vue'
// Start the trip search page and load its styles.
import '../styles/style.css'
import '../styles/packages.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import PackagesView from '../views/PackagesView.vue'

initStorage()
createApp(PackagesView).mount('#app')
