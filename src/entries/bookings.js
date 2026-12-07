import { createApp } from 'vue'
// Start the bookings page and load its styles.
import '../styles/style.css'
import '../styles/bookings.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import BookingsView from '../views/BookingsView.vue'

initStorage()
createApp(BookingsView).mount('#app')
