import { createApp } from 'vue'
// Start the trip detail page and load its styles.
import '../styles/style.css'
import '../styles/package.css'
import '../styles/checkout.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import PackageDetailView from '../views/PackageDetailView.vue'

initStorage()
createApp(PackageDetailView).mount('#app')
