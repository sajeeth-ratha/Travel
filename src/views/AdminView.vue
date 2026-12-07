<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { getUsers, getSignedInUser, getAdminPageRedirect, signOut } from '../lib/account.js'
import {
  deletePackage, deleteRoom, getBookings, getPackages, getRooms, savePackage, saveRoom,
  updateBooking, getRoomBookingError, exportDataJSON, importDataJSON
} from '../lib/data.js'
import { getLoyaltyPoints, money } from '../lib/ui.js'

const admin = ref(null)
const activeSection = ref('overview')
const packages = ref([])
const rooms = ref([])
const bookings = ref([])
const customers = ref([])
const search = ref('')
const bookingStatus = ref('all')
const bookingType = ref('all')
const packageCategory = ref('all')
const packageDestination = ref('all')
const roomStatus = ref('all')
const roomCountry = ref('all')
const roomType = ref('all')
const notice = ref({ text: '', type: '' })
const itemDialog = ref(null)
const bookingDialog = ref(null)
const deleteTarget = ref(null)
const itemError = ref('')
const fileInput = ref(null)
const menuOpen = ref(false)

const navItems = [
  { id: 'overview', label: 'Overview', icon: 'space_dashboard' },
  { id: 'bookings', label: 'Bookings', icon: 'confirmation_number' },
  { id: 'packages', label: 'Travel packages', icon: 'luggage' },
  { id: 'rooms', label: 'Hotels & rooms', icon: 'hotel' },
  { id: 'customers', label: 'Customers', icon: 'group' }
]

const packageForm = reactive(blankPackage())
const roomForm = reactive(blankRoom())

function blankPackage() {
  return { id: '', title: '', destination: '', country: '', continent: '', category: '', shortDescription: '', fullDescription: '', price: '', duration: 7, groupSize: '8 Travelers Max', maxGuests: 8, availablePlaces: 8, departureDatesText: '', coverImage: '', status: 'Available', featured: false, deal: false }
}
function blankRoom() {
  return { id: '', name: '', property: '', destination: '', country: '', type: 'Hotel room', price: '', guests: 2, description: '', coverImage: '', availableFrom: '', availableTo: '', status: 'Available', amenitiesText: '' }
}

function loadData() {
  packages.value = getPackages()
  rooms.value = getRooms()
  bookings.value = getBookings()
  customers.value = getUsers().filter(user => user.role === 'traveler').map(({ password, ...user }) => user)
}

function showNotice(text, type = 'success') {
  notice.value = { text, type }
  window.setTimeout(() => { if (notice.value.text === text) notice.value = { text: '', type: '' } }, 3500)
}
function sectionTitle(id = activeSection.value) {
  return navItems.find(item => item.id === id)?.label || 'Overview'
}
function moneyTotal(list) {
  return list.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0)
}
function isStatus(booking, value) {
  return String(booking.status || '').toLowerCase() === value.toLowerCase()
}
function bookingItem(booking) {
  if (booking.bookingType === 'room' || booking.roomId) {
    const room = rooms.value.find(item => item.id === booking.roomId)
    return room?.name || booking.roomName || 'Room listing no longer available'
  }
  const trip = packages.value.find(item => item.id === booking.packageId)
  return trip?.title || booking.packageTitle || 'Trip listing no longer available'
}
function bookingCustomer(booking) {
  return booking.customerName || customers.value.find(user => user.email === booking.customerEmail)?.name || 'Guest'
}
function bookingTypeLabel(booking) {
  return booking.bookingType === 'room' || booking.roomId ? 'Room' : 'Package'
}
function paymentStatusLabel(booking) {
  return booking.paymentStatus || 'Payment pending'
}
function isUnpaid(booking) {
  return !isStatus(booking, 'cancelled') && paymentStatusLabel(booking) === 'Payment pending'
}
function guestCount(booking) {
  return Number(booking.adults || 0) + Number(booking.children || 0) || Number(booking.guests || 1)
}
function dateLabel(date) {
  if (!date) return '—'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const filteredBookings = computed(() => bookings.value.filter(booking => {
  const q = search.value.trim().toLowerCase()
  const matchesText = !q || `${booking.id} ${booking.bookingRef || ''} ${booking.customerName || ''} ${booking.customerEmail || ''} ${bookingItem(booking)}`.toLowerCase().includes(q)
  return matchesText && (bookingStatus.value === 'all' || isStatus(booking, bookingStatus.value))
    && (bookingType.value === 'all' || bookingTypeLabel(booking).toLowerCase() === bookingType.value)
}))
const filteredPackages = computed(() => packages.value.filter(item => {
  const q = search.value.trim().toLowerCase()
  return (!q || `${item.title} ${item.destination} ${item.country}`.toLowerCase().includes(q))
    && (packageCategory.value === 'all' || item.category === packageCategory.value)
    && (packageDestination.value === 'all' || item.destination === packageDestination.value)
}))
const filteredRooms = computed(() => rooms.value.filter(item => {
  const q = search.value.trim().toLowerCase()
  return (!q || `${item.name} ${item.property} ${item.destination} ${item.country} ${item.type}`.toLowerCase().includes(q))
    && (roomCountry.value === 'all' || item.country === roomCountry.value)
    && (roomType.value === 'all' || item.type === roomType.value)
    && (roomStatus.value === 'all' || (item.status || 'Available') === roomStatus.value)
}))
const filteredCustomers = computed(() => {
  const q = search.value.trim().toLowerCase()
  return customers.value.filter(user => !q || `${user.name} ${user.email} ${user.phone || ''}`.toLowerCase().includes(q))
})
const stats = computed(() => ({
  bookings: bookings.value.length,
  customers: customers.value.length,
  packages: packages.value.length,
  rooms: rooms.value.length,
  confirmed: bookings.value.filter(item => isStatus(item, 'confirmed')).length,
  pending: bookings.value.filter(item => isStatus(item, 'pending')).length,
  unpaid: bookings.value.filter(isUnpaid).length,
  cancelled: bookings.value.filter(item => isStatus(item, 'cancelled')).length,
  revenue: moneyTotal(bookings.value.filter(item => !isStatus(item, 'cancelled')))
}))
const recentBookings = computed(() => [...bookings.value].sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || '')).slice(0, 6))
const latestCustomers = computed(() => [...customers.value].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5))
const popularDestinations = computed(() => {
  const counts = new Map()
  bookings.value.filter(item => !isStatus(item, 'cancelled')).forEach(booking => {
    const destination = booking.bookingType === 'room' || booking.roomId
      ? rooms.value.find(room => room.id === booking.roomId)?.destination || booking.destination
      : packages.value.find(trip => trip.id === booking.packageId)?.destination || booking.destination
    if (destination) counts.set(destination, (counts.get(destination) || 0) + 1)
  })
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
})
const revenueMonths = computed(() => {
  const totals = new Map()
  bookings.value.filter(item => !isStatus(item, 'cancelled') && /^\d{4}-\d{2}/.test(item.bookingDate || '')).forEach(booking => {
    const monthKey = booking.bookingDate.slice(0, 7)
    totals.set(monthKey, (totals.get(monthKey) || 0) + Number(booking.totalPrice || 0))
  })
  return [...totals.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6).map(([month, total]) => ({
    label: new Date(`${month}-15T12:00:00`).toLocaleDateString('en', { month: 'short', year: '2-digit' }), total
  }))
})
const highestMonthlyRevenue = computed(() => Math.max(1, ...revenueMonths.value.map(item => item.total)))
const statusBars = computed(() => [
  { name: 'Confirmed', value: stats.value.confirmed, color: 'confirmed' },
  { name: 'Pending', value: stats.value.pending, color: 'pending' },
  { name: 'Cancelled', value: stats.value.cancelled, color: 'cancelled' }
])
const customerProfile = computed(() => bookingDialog.value?.customerId
  ? customers.value.find(user => user.id === bookingDialog.value.customerId) || null
  : null)
const customerBookings = computed(() => customerProfile.value ? bookings.value.filter(booking =>
  booking.userId === customerProfile.value.id || booking.customerEmail === customerProfile.value.email) : [])

function goToSection(id) {
  activeSection.value = id
  search.value = ''
  menuOpen.value = false
}
function openPackage(item = null) {
  Object.assign(packageForm, blankPackage(), item ? {
    ...item,
    maxGuests: item.maxGuests || Number.parseInt(item.groupSize, 10) || 8,
    availablePlaces: item.availablePlaces ?? item.maxGuests ?? Number.parseInt(item.groupSize, 10) ?? 8,
    departureDatesText: (item.departureDates || []).join(', ')
  } : {})
  itemError.value = ''
  itemDialog.value = 'package'
}
function openRoom(item = null) {
  Object.assign(roomForm, blankRoom(), item ? { ...item, amenitiesText: (item.amenities || []).join(', ') } : {})
  itemError.value = ''
  itemDialog.value = 'room'
}
function savePackageForm() {
  itemError.value = ''
  const departureDates = packageForm.departureDatesText.split(',').map(date => date.trim()).filter(Boolean)
  const maxGuests = Number(packageForm.maxGuests)
  const availablePlaces = Number(packageForm.availablePlaces)
  if (!Number.isInteger(maxGuests) || maxGuests < 1 || !Number.isInteger(availablePlaces) || availablePlaces < 0 || availablePlaces > maxGuests) {
    itemError.value = 'Enter a valid guest limit and available places.'
    return
  }
  const item = {
    ...packageForm,
    title: packageForm.title.trim(), destination: packageForm.destination.trim(), country: packageForm.country.trim(),
    price: Number(packageForm.price), duration: Number(packageForm.duration), maxGuests, availablePlaces,
    groupSize: `${maxGuests} Travelers Max`, departureDates,
    gallery: packageForm.coverImage ? [packageForm.coverImage, ...(packageForm.gallery || []).filter(image => image !== packageForm.coverImage)] : packageForm.gallery || []
  }
  try {
    savePackage(item)
    itemDialog.value = null
    loadData()
    showNotice(item.id ? 'Package details saved.' : 'Package added to the catalogue.')
  } catch (error) { itemError.value = error.message }
}
function saveRoomForm() {
  itemError.value = ''
  const item = {
    ...roomForm,
    name: roomForm.name.trim(), property: roomForm.property.trim(), destination: roomForm.destination.trim(), country: roomForm.country.trim(),
    price: Number(roomForm.price), guests: Number(roomForm.guests), amenities: roomForm.amenitiesText.split(',').map(text => text.trim()).filter(Boolean),
    gallery: roomForm.coverImage ? [roomForm.coverImage, ...(roomForm.gallery || []).filter(image => image !== roomForm.coverImage)] : roomForm.gallery || []
  }
  try {
    saveRoom(item)
    itemDialog.value = null
    loadData()
    showNotice(item.id ? 'Room details saved.' : 'Room added to the catalogue.')
  } catch (error) { itemError.value = error.message }
}
function removePackage(item) {
  deleteTarget.value = { type: 'package', item }
}
function removeRoom(item) {
  deleteTarget.value = { type: 'room', item }
}
function confirmDelete() {
  if (!deleteTarget.value) return
  if (deleteTarget.value.type === 'package') deletePackage(deleteTarget.value.item.id)
  else deleteRoom(deleteTarget.value.item.id)
  const type = deleteTarget.value.type
  deleteTarget.value = null
  loadData()
  showNotice(`${type === 'package' ? 'Package' : 'Room'} removed. Existing bookings were kept.`)
}
function updateStatus(booking, status) {
  if (status === 'Confirmed' && (booking.bookingType === 'room' || booking.roomId)) {
    const roomError = getRoomBookingError({ roomId: booking.roomId, checkIn: booking.travelDate, checkOut: booking.checkOutDate, guests: guestCount(booking), ignoreBookingId: booking.id })
    if (roomError) { showNotice(roomError, 'error'); loadData(); return }
  }
  try {
    const updated = updateBooking(booking.id, { status })
    if (!updated) throw new Error('Booking could not be updated.')
    loadData(); showNotice(`Booking status changed to ${status.toLowerCase()}.`)
  } catch (error) { showNotice(error.message, 'error') }
}
function openBooking(booking) { bookingDialog.value = { ...booking, customerId: customers.value.find(user => user.email === booking.customerEmail)?.id || '' } }
function openCustomer(user) {
  bookingDialog.value = { customerId: user.id, customerView: true }
}
function loyaltyFor(user) { return getLoyaltyPoints(bookings.value.filter(booking => booking.userId === user.id || booking.customerEmail === user.email)) }
function logout() { signOut(); window.location.href = 'login.html' }
function exportData() {
  const file = new Blob([exportDataJSON()], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'wanderlust-demo-data.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  showNotice('A copy of the demo data was exported.')
}
async function importData(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const imported = importDataJSON(await file.text())
  if (imported) { loadData(); showNotice('Demo data imported successfully.') }
  else showNotice('That file is not valid Wanderlust data.', 'error')
  event.target.value = ''
}

onMounted(() => {
  admin.value = getSignedInUser()
  const redirect = getAdminPageRedirect(admin.value)
  if (redirect) { window.location.href = redirect; return }
  loadData()
})
</script>

<template>
  <div v-if="admin" class="admin-shell">
    <aside class="admin-sidebar" :class="{ 'menu-open': menuOpen }">
      <a class="admin-brand" href="index.html"><img src="/assets/wanderlust-mountain-logo.png" alt="Wanderlust"><span>Agency desk<small>TRAVEL MANAGEMENT</small></span></a>
      <div class="admin-nav-title">WORKSPACE</div>
      <nav aria-label="Administrator navigation">
        <button v-for="item in navItems" :key="item.id" :class="{ active: activeSection === item.id }" @click="goToSection(item.id)"><span class="material-symbols-outlined">{{ item.icon }}</span>{{ item.label }}<b v-if="item.id === 'bookings' && stats.unpaid">{{ stats.unpaid }}</b></button>
      </nav>
      <div class="admin-sidebar-bottom"><div class="admin-security-note"><span class="material-symbols-outlined">info</span><p>Demo portal<br><small>Changes stay in this browser.</small></p></div><button class="admin-logout" @click="logout"><span class="material-symbols-outlined">logout</span>Log out</button></div>
    </aside>

    <main class="admin-main">
      <header class="admin-topbar"><button class="admin-menu-button" aria-label="Open menu" @click="menuOpen = !menuOpen"><span class="material-symbols-outlined">menu</span></button><div class="admin-breadcrumb">Wanderlust <span>/</span> {{ sectionTitle() }}</div><div class="admin-top-user"><span class="admin-avatar">{{ (admin.name || 'A').slice(0, 1) }}</span><div><b>{{ admin.name }}</b><small>Administrator</small></div><button title="Log out" @click="logout"><span class="material-symbols-outlined">logout</span></button></div></header>
      <div class="admin-content">
        <div v-if="notice.text" class="admin-toast" :class="notice.type" role="status"><span class="material-symbols-outlined">{{ notice.type === 'error' ? 'error' : 'check_circle' }}</span>{{ notice.text }}<button aria-label="Dismiss message" @click="notice.text = ''">×</button></div>

        <template v-if="activeSection === 'overview'">
          <div class="admin-page-heading"><div><p class="admin-kicker">AGENCY OVERVIEW</p><h1>Welcome back, {{ admin.name }}</h1><p>Here’s what’s happening across your bookings and listings.</p></div><button class="admin-button primary" @click="goToSection('bookings')"><span class="material-symbols-outlined">confirmation_number</span>View bookings</button></div>
          <div class="admin-stats-grid">
            <article class="admin-stat"><div><span>Total bookings</span><span class="material-symbols-outlined">confirmation_number</span></div><strong>{{ stats.bookings }}</strong><small>All booking records</small></article>
            <article class="admin-stat"><div><span>Total customers</span><span class="material-symbols-outlined">group</span></div><strong>{{ stats.customers }}</strong><small>Traveller accounts</small></article>
            <article class="admin-stat"><div><span>Travel packages</span><span class="material-symbols-outlined">luggage</span></div><strong>{{ stats.packages }}</strong><small>Listed trips</small></article>
            <article class="admin-stat"><div><span>Hotel rooms</span><span class="material-symbols-outlined">hotel</span></div><strong>{{ stats.rooms }}</strong><small>Standalone stays</small></article>
            <article class="admin-stat emphasis"><div><span>Booking revenue</span><span class="material-symbols-outlined">payments</span></div><strong>{{ money(stats.revenue) }}</strong><small>Excludes cancelled bookings</small></article>
            <article class="admin-stat status-stat"><div><span>Booking status</span><span class="material-symbols-outlined">donut_small</span></div><strong>{{ stats.confirmed }} <small>confirmed</small></strong><p>{{ stats.pending }} pending · {{ stats.cancelled }} cancelled</p></article>
            <article class="admin-stat unpaid-stat"><div><span>Unpaid bookings</span><span class="material-symbols-outlined">credit_card_off</span></div><strong>{{ stats.unpaid }}</strong><small>Payment pending, not cancelled</small></article>
          </div>
          <div class="admin-overview-grid">
            <section class="admin-panel"><div class="admin-panel-heading"><div><h2>Recent bookings</h2><p>Latest activity from the booking list</p></div><button class="admin-text-button" @click="goToSection('bookings')">All bookings →</button></div>
              <div v-if="recentBookings.length" class="admin-table-wrap"><table><thead><tr><th>Customer</th><th>Trip or stay</th><th>Date booked</th><th>Booking status</th><th>Payment status</th><th>Total</th></tr></thead><tbody><tr v-for="booking in recentBookings" :key="booking.id" @click="openBooking(booking)"><td><b>{{ bookingCustomer(booking) }}</b><small>{{ booking.customerEmail || '—' }}</small></td><td>{{ bookingItem(booking) }}</td><td>{{ dateLabel(booking.bookingDate) }}</td><td><span class="admin-status" :class="String(booking.status || 'pending').toLowerCase()">{{ booking.status || 'Pending' }}</span></td><td><span class="admin-payment-status" :class="paymentStatusLabel(booking) === 'Payment pending' ? 'unpaid' : 'paid'">{{ paymentStatusLabel(booking) }}</span></td><td>{{ money(booking.totalPrice) }}</td></tr></tbody></table></div>
              <div v-else class="admin-empty"><span class="material-symbols-outlined">event_busy</span><b>No bookings yet</b><p>New reservations will appear here.</p></div>
            </section>
            <section class="admin-panel"><div class="admin-panel-heading"><div><h2>Booking status</h2><p>Current reservation breakdown</p></div></div><div class="admin-bars"><div v-for="bar in statusBars" :key="bar.name" class="admin-bar-row"><div><span>{{ bar.name }}</span><b>{{ bar.value }}</b></div><div class="admin-bar-track"><i :class="bar.color" :style="{ width: `${stats.bookings ? bar.value / stats.bookings * 100 : 0}%` }"></i></div></div></div><div class="admin-destinations"><h3>Popular destinations</h3><div v-if="popularDestinations.length"><div v-for="[destination, count] in popularDestinations" :key="destination"><span>{{ destination }}</span><b>{{ count }} bookings</b></div></div><p v-else class="admin-muted">Destinations appear here when bookings are made.</p></div><div class="admin-revenue"><div class="admin-revenue-heading"><h3>Revenue overview</h3><span>By booking month</span></div><div v-if="revenueMonths.length" class="admin-revenue-bars"><div v-for="month in revenueMonths" :key="month.label" :title="`${month.label}: ${money(month.total)}`"><i :style="{ height: `${Math.max(8, month.total / highestMonthlyRevenue * 100)}%` }"></i><small>{{ month.label }}</small></div></div><p v-else class="admin-muted">Revenue will appear when bookings are recorded.</p></div></section>
            <section class="admin-panel"><div class="admin-panel-heading"><div><h2>Latest customers</h2><p>Registered traveller accounts</p></div><button class="admin-text-button" @click="goToSection('customers')">View customers →</button></div><div v-if="latestCustomers.length" class="admin-customer-list"><button v-for="user in latestCustomers" :key="user.id" @click="openCustomer(user)"><span class="admin-avatar">{{ user.name?.slice(0, 1) || 'T' }}</span><span><b>{{ user.name }}</b><small>{{ user.email }}</small></span><span class="material-symbols-outlined">chevron_right</span></button></div><div v-else class="admin-empty compact">No customer accounts yet.</div></section>
            <section class="admin-panel quick-panel"><div class="admin-panel-heading"><div><h2>Quick actions</h2><p>Manage your travel catalogue</p></div></div><button class="admin-quick-action" @click="openPackage()"><span class="material-symbols-outlined">add_circle</span><span><b>Add a travel package</b><small>Create a destination offer</small></span><span class="material-symbols-outlined">arrow_forward</span></button><button class="admin-quick-action" @click="openRoom()"><span class="material-symbols-outlined">add_home</span><span><b>Add a hotel room</b><small>List a standalone stay</small></span><span class="material-symbols-outlined">arrow_forward</span></button><button class="admin-quick-action" @click="exportData()"><span class="material-symbols-outlined">download</span><span><b>Export demo data</b><small>Save a JSON backup</small></span><span class="material-symbols-outlined">arrow_forward</span></button><button class="admin-quick-action" @click="fileInput?.click()"><span class="material-symbols-outlined">upload_file</span><span><b>Import demo data</b><small>Restore a JSON backup</small></span><span class="material-symbols-outlined">arrow_forward</span></button></section>
          </div>
        </template>

        <template v-else-if="activeSection === 'bookings'">
          <div class="admin-page-heading"><div><p class="admin-kicker">RESERVATIONS</p><h1>Booking management</h1><p>Review and update booking status. Customer and price details stay unchanged.</p></div></div>
          <div class="admin-filter-row"><label class="admin-search"><span class="material-symbols-outlined">search</span><input v-model="search" placeholder="Search name, email or booking ID"></label><select v-model="bookingStatus" aria-label="Filter by status"><option value="all">All statuses</option><option>Pending</option><option>Confirmed</option><option>Cancelled</option></select><select v-model="bookingType" aria-label="Filter by type"><option value="all">All types</option><option value="package">Packages</option><option value="room">Rooms</option></select><span class="admin-result-count">{{ filteredBookings.length }} bookings</span></div>
          <section class="admin-panel"><div class="admin-table-wrap"><table class="wide-table"><thead><tr><th>Booking ID</th><th>Customer</th><th>Type / item</th><th>Booking date</th><th>Travel / check-in</th><th>Guests</th><th>Total</th><th>Booking status</th><th>Payment status</th><th>Action</th></tr></thead><tbody><tr v-for="booking in filteredBookings" :key="booking.id"><td><button class="admin-id-button" @click="openBooking(booking)">{{ booking.bookingRef || booking.id }}</button></td><td><b>{{ bookingCustomer(booking) }}</b><small>{{ booking.customerEmail || '—' }}</small></td><td><span class="admin-type-tag">{{ bookingTypeLabel(booking) }}</span><small>{{ bookingItem(booking) }}</small></td><td>{{ dateLabel(booking.bookingDate) }}</td><td>{{ dateLabel(booking.travelDate) }}<small v-if="booking.checkOutDate">to {{ dateLabel(booking.checkOutDate) }}</small></td><td>{{ guestCount(booking) }}</td><td><b>{{ money(booking.totalPrice) }}</b></td><td><span class="admin-status" :class="String(booking.status || 'pending').toLowerCase()">{{ booking.status || 'Pending' }}</span></td><td><span class="admin-payment-status" :class="paymentStatusLabel(booking) === 'Payment pending' ? 'unpaid' : 'paid'">{{ paymentStatusLabel(booking) }}</span></td><td><select class="status-select" :value="booking.status || 'Pending'" :aria-label="`Update booking status for ${booking.bookingRef || booking.id}`" @change="updateStatus(booking, $event.target.value)"><option>Pending</option><option>Confirmed</option><option>Cancelled</option></select></td></tr></tbody></table></div><div v-if="!filteredBookings.length" class="admin-empty"><span class="material-symbols-outlined">search_off</span><b>No bookings found</b><p>Try changing your search or filters.</p></div></section>
        </template>

      <template v-else-if="activeSection === 'packages'">
          <div class="admin-page-heading"><div><p class="admin-kicker">TRIP CATALOGUE</p><h1>Travel packages</h1><p>Keep package details, pricing and departure dates up to date.</p></div><button class="admin-button primary" @click="openPackage()"><span class="material-symbols-outlined">add</span>Add package</button></div>
          <div class="admin-filter-row"><label class="admin-search"><span class="material-symbols-outlined">search</span><input v-model="search" placeholder="Search package or destination"></label><select v-model="packageDestination"><option value="all">All destinations</option><option v-for="place in [...new Set(packages.map(item => item.destination).filter(Boolean))].sort()" :key="place">{{ place }}</option></select><select v-model="packageCategory"><option value="all">All categories</option><option v-for="category in [...new Set(packages.map(item => item.category).filter(Boolean))].sort()" :key="category">{{ category }}</option></select><span class="admin-result-count">{{ filteredPackages.length }} packages</span></div>
          <section class="admin-panel"><div class="admin-table-wrap"><table><thead><tr><th>Package</th><th>Destination</th><th>Category</th><th>Duration</th><th>Price</th><th>Places</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr v-for="item in filteredPackages" :key="item.id"><td class="admin-item-cell"><img :src="item.coverImage" :alt="''"><span><b>{{ item.title }}</b><small>{{ item.country || 'Country not set' }}</small></span></td><td>{{ item.destination }}</td><td>{{ item.category || '—' }}</td><td>{{ item.duration }} days</td><td><b>{{ money(item.price) }}</b></td><td>{{ item.availablePlaces ?? item.maxGuests ?? Number.parseInt(item.groupSize, 10) ?? '—' }} / {{ item.maxGuests || Number.parseInt(item.groupSize, 10) || '—' }}</td><td><span class="admin-status" :class="(item.status || 'Available').toLowerCase()">{{ item.status || 'Available' }}</span></td><td class="admin-actions"><button title="Edit package" @click="openPackage(item)"><span class="material-symbols-outlined">edit</span></button><button :title="item.status === 'Unavailable' ? 'Make available' : 'Mark unavailable'" @click="savePackage({ ...item, status: item.status === 'Unavailable' ? 'Available' : 'Unavailable' }); loadData(); showNotice('Package availability updated.')"><span class="material-symbols-outlined">{{ item.status === 'Unavailable' ? 'visibility' : 'visibility_off' }}</span></button><button class="delete" title="Delete package" @click="removePackage(item)"><span class="material-symbols-outlined">delete</span></button></td></tr></tbody></table></div><div v-if="!filteredPackages.length" class="admin-empty">No packages match the current filters.</div></section>
        </template>

        <template v-else-if="activeSection === 'rooms'">
          <div class="admin-page-heading"><div><p class="admin-kicker">STAY CATALOGUE</p><h1>Hotels & rooms</h1><p>Manage standalone stays, nightly rates and guest capacity.</p></div><button class="admin-button primary" @click="openRoom()"><span class="material-symbols-outlined">add</span>Add room</button></div>
          <div class="admin-filter-row"><label class="admin-search"><span class="material-symbols-outlined">search</span><input v-model="search" placeholder="Search room, hotel or location"></label><select v-model="roomCountry"><option value="all">All countries</option><option v-for="country in [...new Set(rooms.map(item => item.country).filter(Boolean))].sort()" :key="country">{{ country }}</option></select><select v-model="roomType"><option value="all">All room types</option><option v-for="type in [...new Set(rooms.map(item => item.type).filter(Boolean))].sort()" :key="type">{{ type }}</option></select><select v-model="roomStatus"><option value="all">All availability</option><option>Available</option><option>Unavailable</option></select><span class="admin-result-count">{{ filteredRooms.length }} rooms</span></div>
          <section class="admin-panel"><div class="admin-table-wrap"><table><thead><tr><th>Room / hotel</th><th>Location</th><th>Type</th><th>Nightly price</th><th>Guests</th><th>Check-in window</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr v-for="item in filteredRooms" :key="item.id"><td class="admin-item-cell"><img :src="item.coverImage" :alt="''"><span><b>{{ item.name }}</b><small>{{ item.property }}</small></span></td><td>{{ item.destination }}, {{ item.country }}</td><td>{{ item.type || 'Room' }}</td><td><b>{{ money(item.price) }}</b> / night</td><td>{{ item.guests }}</td><td>{{ item.availableFrom ? dateLabel(item.availableFrom) : 'Any date' }} – {{ item.availableTo ? dateLabel(item.availableTo) : 'Open' }}</td><td><span class="admin-status" :class="(item.status || 'Available').toLowerCase()">{{ item.status || 'Available' }}</span></td><td class="admin-actions"><button title="Edit room" @click="openRoom(item)"><span class="material-symbols-outlined">edit</span></button><button :title="item.status === 'Unavailable' ? 'Make available' : 'Mark unavailable'" @click="saveRoom({ ...item, status: item.status === 'Unavailable' ? 'Available' : 'Unavailable' }); loadData(); showNotice('Room availability updated.')"><span class="material-symbols-outlined">{{ item.status === 'Unavailable' ? 'visibility' : 'visibility_off' }}</span></button><button class="delete" title="Delete room" @click="removeRoom(item)"><span class="material-symbols-outlined">delete</span></button></td></tr></tbody></table></div><div v-if="!filteredRooms.length" class="admin-empty">No rooms match the current filters.</div></section>
        </template>

        <template v-else>
          <div class="admin-page-heading"><div><p class="admin-kicker">TRAVELLER DIRECTORY</p><h1>Customers</h1><p>View customer contact details, loyalty balance and booking history.</p></div></div>
          <div class="admin-filter-row"><label class="admin-search"><span class="material-symbols-outlined">search</span><input v-model="search" placeholder="Search customer name, email or phone"></label><span class="admin-result-count">{{ filteredCustomers.length }} customers</span></div>
          <section class="admin-panel"><div class="admin-table-wrap"><table><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Bookings</th><th>Loyalty points</th><th>Profile</th></tr></thead><tbody><tr v-for="user in filteredCustomers" :key="user.id"><td><b>{{ user.name }}</b><small>Joined {{ dateLabel(user.createdAt?.slice(0, 10)) }}</small></td><td>{{ user.email }}</td><td>{{ user.phone || '—' }}</td><td>{{ bookings.filter(item => item.userId === user.id || item.customerEmail === user.email).length }}</td><td>{{ loyaltyFor(user) }}</td><td><button class="admin-text-button" @click="openCustomer(user)">View profile →</button></td></tr></tbody></table></div><div v-if="!filteredCustomers.length" class="admin-empty">No customer accounts match your search.</div></section>
        </template>
      </div>
    </main>

    <div v-if="itemDialog" class="admin-modal-backdrop" @click.self="itemDialog = null"><section class="admin-modal" role="dialog" aria-modal="true" :aria-label="itemDialog === 'package' ? 'Package details' : 'Room details'"><header><div><p class="admin-kicker">CATALOGUE</p><h2>{{ itemDialog === 'package' ? (packageForm.id ? 'Edit package' : 'Add package') : (roomForm.id ? 'Edit room' : 'Add room') }}</h2></div><button class="admin-modal-close" aria-label="Close" @click="itemDialog = null">×</button></header>
      <form v-if="itemDialog === 'package'" class="admin-form" @submit.prevent="savePackageForm"><label>Package name<input v-model="packageForm.title" required maxlength="100"></label><div class="admin-form-grid"><label>Destination<input v-model="packageForm.destination" required></label><label>Country<input v-model="packageForm.country" required></label><label>Category<input v-model="packageForm.category" placeholder="Beach & Island"></label><label>Continent<input v-model="packageForm.continent" placeholder="Europe"></label><label>Price per traveller ($)<input v-model.number="packageForm.price" type="number" min="1" step="1" required></label><label>Duration (days)<input v-model.number="packageForm.duration" type="number" min="1" required></label><label>Maximum guests<input v-model.number="packageForm.maxGuests" type="number" min="1" required></label><label>Available places<input v-model.number="packageForm.availablePlaces" type="number" min="0" required></label><label>Status<select v-model="packageForm.status"><option>Available</option><option>Unavailable</option></select></label></div><label>Departure dates (comma-separated, YYYY-MM-DD)<input v-model="packageForm.departureDatesText" placeholder="2027-05-10, 2027-08-20"></label><label>Card image URL or local path<input v-model="packageForm.coverImage" placeholder="/images/travel/photo-...jpg"></label><label>Short description<textarea v-model="packageForm.shortDescription" rows="2"></textarea></label><label>Full description<textarea v-model="packageForm.fullDescription" rows="4"></textarea></label><p v-if="itemError" class="admin-form-error" role="alert">{{ itemError }}</p><footer><button type="button" class="admin-button secondary" @click="itemDialog = null">Cancel</button><button class="admin-button primary" type="submit">Save package</button></footer></form>
      <form v-else class="admin-form" @submit.prevent="saveRoomForm"><label>Room name<input v-model="roomForm.name" required></label><div class="admin-form-grid"><label>Hotel name<input v-model="roomForm.property" required></label><label>Room type<input v-model="roomForm.type" placeholder="Deluxe suite"></label><label>Destination<input v-model="roomForm.destination" required></label><label>Country<input v-model="roomForm.country" required></label><label>Price per night ($)<input v-model.number="roomForm.price" type="number" min="1" required></label><label>Maximum guests<input v-model.number="roomForm.guests" type="number" min="1" required></label><label>First available check-in<input v-model="roomForm.availableFrom" type="date"></label><label>Last available check-in<input v-model="roomForm.availableTo" type="date"></label><label>Status<select v-model="roomForm.status"><option>Available</option><option>Unavailable</option></select></label></div><label>Image URL or local path<input v-model="roomForm.coverImage" placeholder="/images/travel/photo-...jpg"></label><label>Amenities (comma-separated)<input v-model="roomForm.amenitiesText" placeholder="Wi-Fi, Breakfast, Sea view"></label><label>Description<textarea v-model="roomForm.description" rows="3"></textarea></label><p v-if="itemError" class="admin-form-error" role="alert">{{ itemError }}</p><footer><button type="button" class="admin-button secondary" @click="itemDialog = null">Cancel</button><button class="admin-button primary" type="submit">Save room</button></footer></form>
    </section></div>

    <div v-if="bookingDialog" class="admin-modal-backdrop" @click.self="bookingDialog = null"><section class="admin-modal details-modal" role="dialog" aria-modal="true" :aria-label="bookingDialog.customerView ? 'Customer details' : 'Booking details'"><header><div><p class="admin-kicker">{{ bookingDialog.customerView ? 'CUSTOMER PROFILE' : 'RESERVATION' }}</p><h2>{{ bookingDialog.customerView ? (customerProfile?.name || 'Customer') : (bookingDialog.bookingRef || bookingDialog.id) }}</h2></div><button class="admin-modal-close" aria-label="Close" @click="bookingDialog = null">×</button></header>
      <template v-if="bookingDialog.customerView"><dl class="admin-detail-list"><div><dt>Name</dt><dd>{{ customerProfile?.name }}</dd></div><div><dt>Email</dt><dd>{{ customerProfile?.email }}</dd></div><div><dt>Phone</dt><dd>{{ customerProfile?.phone || 'Not provided' }}</dd></div><div><dt>Loyalty points</dt><dd>{{ customerProfile ? loyaltyFor(customerProfile) : 0 }}</dd></div></dl><h3>Booking history</h3><div v-if="customerBookings.length" class="admin-mini-bookings"><div v-for="booking in customerBookings" :key="booking.id"><span><b>{{ bookingItem(booking) }}</b><small>{{ dateLabel(booking.travelDate) }} · {{ booking.status }}</small></span><b>{{ money(booking.totalPrice) }}</b></div></div><p v-else class="admin-muted">No bookings are linked to this customer yet.</p></template>
      <template v-else><dl class="admin-detail-list"><div><dt>Customer</dt><dd>{{ bookingCustomer(bookingDialog) }}</dd></div><div><dt>Email</dt><dd>{{ bookingDialog.customerEmail || '—' }}</dd></div><div><dt>Phone</dt><dd>{{ bookingDialog.customerPhone || 'Not provided' }}</dd></div><div><dt>Booking type</dt><dd>{{ bookingTypeLabel(bookingDialog) }}</dd></div><div><dt>Package or room</dt><dd>{{ bookingItem(bookingDialog) }}</dd></div><div><dt>Travel / check-in</dt><dd>{{ dateLabel(bookingDialog.travelDate) }}</dd></div><div v-if="bookingDialog.checkOutDate"><dt>Check-out</dt><dd>{{ dateLabel(bookingDialog.checkOutDate) }}</dd></div><div><dt>Guests</dt><dd>{{ guestCount(bookingDialog) }}</dd></div><div><dt>Total</dt><dd>{{ money(bookingDialog.totalPrice) }}</dd></div><div><dt>Booking status</dt><dd>{{ bookingDialog.status }}</dd></div><div><dt>Payment status</dt><dd>{{ paymentStatusLabel(bookingDialog) }}</dd></div><div><dt>Payment method</dt><dd>{{ bookingDialog.paymentMethod || 'Not recorded' }}</dd></div><div><dt>Special requests</dt><dd>{{ bookingDialog.specialRequests || 'None' }}</dd></div></dl><label class="admin-status-control">Update booking status<select :value="bookingDialog.status || 'Pending'" @change="updateStatus(bookingDialog, $event.target.value); bookingDialog = { ...bookingDialog, status: $event.target.value }"><option>Pending</option><option>Confirmed</option><option>Cancelled</option></select></label></template>
      <footer><button class="admin-button secondary" @click="bookingDialog = null">Close</button></footer>
    </section></div>
    <div v-if="deleteTarget" class="admin-modal-backdrop" @click.self="deleteTarget = null"><section class="admin-modal delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><header><div><p class="admin-kicker">CONFIRM DELETE</p><h2 id="delete-title">Remove this {{ deleteTarget.type }}?</h2></div><button class="admin-modal-close" aria-label="Close" @click="deleteTarget = null">×</button></header><p>“{{ deleteTarget.item.title || deleteTarget.item.name }}” will be removed from the catalogue. Existing bookings will stay in the booking history.</p><footer><button class="admin-button secondary" @click="deleteTarget = null">Keep it</button><button class="admin-button destructive" @click="confirmDelete">Remove {{ deleteTarget.type }}</button></footer></section></div>
    <input ref="fileInput" class="sr-only" type="file" accept="application/json" @change="importData">
  </div>
</template>
