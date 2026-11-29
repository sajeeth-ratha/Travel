import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/package.css'
import '../styles/room.css'
import { initStorage } from '../lib/data.js'
import RoomDetailView from '../views/RoomDetailView.vue'

initStorage()
createApp(RoomDetailView).mount('#app')
