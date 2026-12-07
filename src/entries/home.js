import { createApp } from 'vue'
// Start the home page and load its styles.
import '../styles/style.css'
import '../styles/home.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import HomeView from '../views/HomeView.vue'

initStorage()
createApp(HomeView).mount('#app')
