import { createApp } from 'vue'
// This file starts the Vue screen used by the matching HTML page.
import '../styles/style.css'
import '../styles/wishlist.css'
import { initStorage } from '../lib/data.js'
import WishlistView from '../views/WishlistView.vue'

initStorage()
createApp(WishlistView).mount('#app')
