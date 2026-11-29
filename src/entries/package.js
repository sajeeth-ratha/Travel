import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/package.css'
import { initStorage } from '../lib/data.js'
import PackageDetailView from '../views/PackageDetailView.vue'

initStorage()
createApp(PackageDetailView).mount('#app')
