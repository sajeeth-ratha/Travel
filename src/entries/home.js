import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/home.css'
import { initStorage } from '../lib/data.js'
import HomeView from '../views/HomeView.vue'

initStorage()
createApp(HomeView).mount('#app')
