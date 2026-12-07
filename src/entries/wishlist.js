import { createApp } from 'vue'
// Start the saved places page and load its styles.
import '../styles/style.css'
import '../styles/wishlist.css'
import '../styles/theme.css'
import { initStorage } from '../lib/data.js'
import WishlistView from '../views/WishlistView.vue'

initStorage()
createApp(WishlistView).mount('#app')
