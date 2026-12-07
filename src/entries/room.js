import { createApp } from 'vue'
// Start the room detail page and load its styles.
import '../styles/style.css'
import '../styles/package.css'
import '../styles/room.css'
import '../styles/checkout.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import RoomDetailView from '../views/RoomDetailView.vue'

initStorage()
createApp(RoomDetailView).mount('#app')
