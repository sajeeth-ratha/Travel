import { createApp } from 'vue'
// Start the room search page and load its styles.
import '../styles/style.css'
import '../styles/rooms.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import RoomsView from '../views/RoomsView.vue'

initStorage()
createApp(RoomsView).mount('#app')
