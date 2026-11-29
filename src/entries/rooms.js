import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/rooms.css'
import { initStorage } from '../lib/data.js'
import RoomsView from '../views/RoomsView.vue'

initStorage()
createApp(RoomsView).mount('#app')
