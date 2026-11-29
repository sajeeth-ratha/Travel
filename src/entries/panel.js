import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/panel.css'
import { initStorage } from '../lib/data.js'
import PanelView from '../views/PanelView.vue'

initStorage()
createApp(PanelView).mount('#app')
