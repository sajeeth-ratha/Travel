import { createApp } from 'vue'
// Start the account page and load its styles.
import '../styles/style.css'
import '../styles/panel.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import PanelView from '../views/PanelView.vue'

initStorage()
createApp(PanelView).mount('#app')
