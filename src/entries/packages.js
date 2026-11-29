import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/packages.css'
import { initStorage } from '../lib/data.js'
import PackagesView from '../views/PackagesView.vue'

initStorage()
createApp(PackagesView).mount('#app')
