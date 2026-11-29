<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import TripCard from '../components/TripCard.vue'
import SavedRoomCard from '../components/SavedRoomCard.vue'
import VoucherDialog from '../components/VoucherDialog.vue'
import { signOut, updateAccountProfile } from '../lib/account.js'
import {
  canCancelBooking, cancelBooking, getBookings, getPackages, getRoomById,
  getRooms, getPackageById, updateBooking
} from '../lib/data.js'
import { currentUser, refreshUser, savedIds, toggleSaved } from '../lib/store.js'
import { bookingDateLabel, bookingTitle, getLoyaltyPoints, getUpcomingDepartureDates, localDate, money } from '../lib/ui.js'

const user = currentUser
const bookings = ref([])
const trips = ref([])
const rooms = ref([])

// The account page is split into trips, saved items, rewards, and settings.
const activeTab = ref('trips')
const tripFilter = ref('upcoming') // 'upcoming', 'completed', 'cancelled'

const voucher = ref(null)
const copyFeedback = ref('')
const bookingMessage = ref('')
const settingsProfileStatus = reactive({ text: '', type: '' })
const settingsPasswordStatus = reactive({ text: '', type: '' })

const bookingDialog = ref(null)
const avatarInput = ref(null)
const avatarMessage = ref('')
const settingsPasswordVisible = ref(false)
const editSummary = ref('')

const today = localDate(new Date())

const editForm = reactive({ bookingId: '', customerName: '', customerEmail: '', customerPhone: '', specialRequests: '', travelDate: '', checkOutDate: '', guests: 1 })
const editEstimate = computed(() => {
  const booking = myBookings.value.find(item => item.id === editForm.bookingId)
  if (!booking) return { isRoom: false, guestCount: 1, nights: 0, basePrice: 0, serviceFee: 0, scheduleChangeFee: 0, totalPrice: 0 }

  const isRoom = booking.bookingType === 'room'
  const trip = isRoom ? null : getPackageById(booking.packageId)
  const guestCount = Math.max(1, Number(editForm.guests) || 1)
  const nights = isRoom && editForm.travelDate && editForm.checkOutDate
    ? Math.max(0, Math.round((new Date(`${editForm.checkOutDate}T12:00:00`) - new Date(`${editForm.travelDate}T12:00:00`)) / 86400000))
    : 0
  const basePrice = trip ? Number(trip.price) * guestCount : Number(booking.basePrice)
  const subtotal = trip ? basePrice : basePrice * nights
  const serviceFee = trip ? Math.round(subtotal * 0.03) : Number(booking.serviceFee || 0)
  const dateChanged = editForm.travelDate !== booking.travelDate
    || (isRoom && editForm.checkOutDate !== booking.checkOutDate)
  const scheduleChangeFee = dateChanged ? 25 : Number(booking.scheduleChangeFee || 0)

  return {
    isRoom,
    guestCount,
    nights,
    basePrice,
    serviceFee,
    scheduleChangeFee,
    totalPrice: Math.max(0, subtotal + serviceFee - Number(booking.promoDiscountAmount || 0)
      - Number(booking.pointsDiscountAmount || 0) + scheduleChangeFee)
  }
})
const editCheckOutMin = computed(() => {
  if (!editForm.travelDate) return today
  const nextDay = new Date(`${editForm.travelDate}T12:00:00`)
  nextDay.setDate(nextDay.getDate() + 1)
  return localDate(nextDay)
})
const settingsForm = reactive({ name: '', email: '', phone: '' })
const passwordForm = reactive({ newPassword: '', confirmPassword: '' })

// Itinerary finder input
const lookupRef = ref('')
const lookupMessage = ref('')

function loadData() {
  if (!user.value) return
  bookings.value = getBookings()
  trips.value = getPackages()
  rooms.value = getRooms()
  settingsForm.name = user.value.name
  settingsForm.email = user.value.email
  settingsForm.phone = user.value.phone || ''
}

const memberId = computed(() => {
  if (!user.value) return ''
  return `#WL-${new Date().getFullYear()}-${(user.value.id || 'TRAVELER').replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase()}`
})
const firstName = computed(() => user.value?.name?.trim().split(/\s+/)[0] || 'traveler')
const accountRole = computed(() => user.value?.role === 'admin' ? 'Administrator' : 'Traveler')

const myBookings = computed(() => {
  if (!user.value) return []
  return bookings.value.filter(booking =>
    booking.userId === user.value.id || booking.customerEmail === user.value.email)
})

const upcomingBookings = computed(() => myBookings.value.filter(booking =>
  booking.status !== 'Cancelled' && booking.travelDate >= today))
const nextBooking = computed(() => [...upcomingBookings.value]
  .sort((a, b) => (a.travelDate || '').localeCompare(b.travelDate || ''))[0] || null)
const welcomeImage = computed(() => {
  if (nextBooking.value?.bookingType === 'room') {
    return getRoomById(nextBooking.value.roomId)?.coverImage || trips.value[0]?.coverImage || ''
  }
  return getPackageById(nextBooking.value?.packageId)?.coverImage
    || trips.value.find(trip => trip.featured)?.coverImage
    || trips.value[0]?.coverImage
    || ''
})

const completedBookings = computed(() => myBookings.value.filter(booking =>
  booking.status !== 'Cancelled' && booking.travelDate < today))

const cancelledBookings = computed(() => myBookings.value.filter(booking =>
  booking.status === 'Cancelled'))

const displayedTrips = computed(() => {
  if (tripFilter.value === 'upcoming') {
    return [...upcomingBookings.value].sort((a, b) => (a.travelDate || '').localeCompare(b.travelDate || ''))
  }
  if (tripFilter.value === 'completed') {
    return [...completedBookings.value].sort((a, b) => (b.travelDate || '').localeCompare(a.travelDate || ''))
  }
  if (tripFilter.value === 'cancelled') {
    return [...cancelledBookings.value].sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || ''))
  }
  return myBookings.value
})

const points = computed(() => getLoyaltyPoints(myBookings.value))
const rewardsValue = computed(() => money(points.value / 10))
const totalSpent = computed(() => myBookings.value
  .filter(booking => booking.status !== 'Cancelled')
  .reduce((sum, booking) => sum + (Number(booking.totalPrice) || 0), 0))

const favoriteTrips = computed(() => trips.value.filter(trip => savedIds.value.includes(trip.id)))
const favoriteRooms = computed(() => rooms.value.filter(room => savedIds.value.includes(room.id)))
const savedCount = computed(() => favoriteTrips.value.length + favoriteRooms.value.length)

function switchTab(tab) {
  activeTab.value = tab
  if (history.replaceState) {
    history.replaceState(null, '', `panel.html#${tab}`)
  }
}

function copyMemberId() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(memberId.value).then(() => {
      copyFeedback.value = 'Copied'
      setTimeout(() => { copyFeedback.value = '' }, 2000)
    }).catch(() => {})
  }
}

function wish(id) {
  toggleSaved(id)
}

function viewVoucher(booking) {
  const item = booking.bookingType === 'room' ? getRoomById(booking.roomId) : getPackageById(booking.packageId)
  voucher.value = { booking, item }
}

function finishVoucher() {
  voucher.value = null
}

function cancel(id) {
  const booking = myBookings.value.find(item => item.id === id)
  if (!canCancelBooking(booking)) {
    alert('Bookings can only be cancelled at least 3 days before the travel date.')
    return
  }
  if (confirm('Cancel this booking? This will update the status to Canceled and deduct earned loyalty points.')) {
    cancelBooking(id)
    loadData()
  }
}

function openBookingEdit(booking) {
  if (!canCancelBooking(booking)) {
    alert('Booking changes are available until 3 days before travel.')
    return
  }
  editForm.bookingId = booking.id
  editForm.customerName = booking.customerName || user.value.name
  editForm.customerEmail = booking.customerEmail || user.value.email
  editForm.customerPhone = booking.customerPhone || ''
  editForm.specialRequests = booking.specialRequests || ''
  editForm.travelDate = booking.travelDate || ''
  editForm.checkOutDate = booking.checkOutDate || ''
  editForm.guests = Number(booking.adults) || 1
  editSummary.value = `${bookingTitle(booking)} · ${bookingDateLabel(booking)}`
  bookingMessage.value = ''
  bookingDialog.value?.showModal()
}

function saveBookingEdit() {
  const booking = myBookings.value.find(item => item.id === editForm.bookingId)
  if (!canCancelBooking(booking)) {
    bookingMessage.value = 'Changes close 3 days before travel.'
    return
  }
  if (!editForm.travelDate || editForm.travelDate < today) {
    bookingMessage.value = 'Choose a travel date from today onward.'
    return
  }
  const isRoom = booking.bookingType === 'room'
  const dateChanged = editForm.travelDate !== booking.travelDate
    || (isRoom && editForm.checkOutDate !== booking.checkOutDate)
  const trip = booking.bookingType === 'room' ? null : getPackageById(booking.packageId)
  if (dateChanged && trip && !getUpcomingDepartureDates(trip).includes(editForm.travelDate)) {
    bookingMessage.value = 'Please choose one of this trip’s available departure dates.'
    return
  }
  const estimate = editEstimate.value
  const room = isRoom ? getRoomById(booking.roomId) : null
  const maxGuests = trip ? Number.parseInt(trip.groupSize, 10) || 12 : Number(room?.guests || estimate.guestCount)
  if (estimate.guestCount > maxGuests) {
    bookingMessage.value = `This booking allows up to ${maxGuests} travelers.`
    return
  }
  if (isRoom && (!editForm.checkOutDate || editForm.checkOutDate <= editForm.travelDate)) {
    bookingMessage.value = 'Check-out must be after check-in.'
    return
  }
  if (isRoom && room && ((room.availableFrom && editForm.travelDate < room.availableFrom)
    || (room.availableTo && editForm.checkOutDate > room.availableTo))) {
    bookingMessage.value = 'Those dates are outside this room’s availability.'
    return
  }
  updateBooking(booking.id, {
    customerName: editForm.customerName.trim(),
    customerEmail: editForm.customerEmail.trim(),
    customerPhone: editForm.customerPhone.trim(),
    specialRequests: editForm.specialRequests.trim(),
    travelDate: editForm.travelDate,
    ...(isRoom ? { checkOutDate: editForm.checkOutDate } : {}),
    adults: estimate.guestCount,
    basePrice: estimate.basePrice,
    serviceFee: estimate.serviceFee,
    totalPrice: estimate.totalPrice,
    scheduleChangeFee: estimate.scheduleChangeFee,
    ...(isRoom ? { nights: estimate.nights } : {})
  })
  bookingDialog.value?.close()
  loadData()
}

function saveSettingsProfile() {
  try {
    const updated = updateAccountProfile(user.value.id, {
      name: settingsForm.name,
      email: settingsForm.email,
      phone: settingsForm.phone
    })
    myBookings.value.forEach(booking => {
      updateBooking(booking.id, {
        customerName: updated.name,
        customerEmail: updated.email,
        customerPhone: updated.phone
      })
    })
    refreshUser()
    settingsProfileStatus.type = 'success'
    settingsProfileStatus.text = 'Personal details saved'
    loadData()
    setTimeout(() => { settingsProfileStatus.text = '' }, 3000)
  } catch (error) {
    settingsProfileStatus.type = 'error'
    settingsProfileStatus.text = error.message
  }
}

function saveAvatarPhoto(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  avatarMessage.value = ''
  if (!file) return
  if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
    avatarMessage.value = 'Choose an image under 10 MB.'
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    const image = new Image()
    image.onload = () => {
      const scale = Math.min(1, 512 / Math.max(image.width, image.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)

      try {
        updateAccountProfile(user.value.id, {
          name: user.value.name,
          email: user.value.email,
          phone: user.value.phone,
          avatarUrl: canvas.toDataURL('image/jpeg', 0.82)
        })
        refreshUser()
        avatarMessage.value = 'Profile photo saved on this device.'
      } catch (error) {
        avatarMessage.value = error.message
      }
    }
    image.onerror = () => { avatarMessage.value = 'That image could not be opened.' }
    image.src = reader.result
  }
  reader.onerror = () => { avatarMessage.value = 'That image could not be read.' }
  reader.readAsDataURL(file)
}

function saveSettingsPassword() {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    settingsPasswordStatus.type = 'error'
    settingsPasswordStatus.text = 'Passwords do not match.'
    return
  }
  try {
    updateAccountProfile(user.value.id, {
      name: user.value.name,
      email: user.value.email,
      phone: user.value.phone,
      password: passwordForm.newPassword
    })
    settingsPasswordStatus.type = 'success'
    settingsPasswordStatus.text = 'Password updated successfully'
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    setTimeout(() => { settingsPasswordStatus.text = '' }, 3000)
  } catch (error) {
    settingsPasswordStatus.type = 'error'
    settingsPasswordStatus.text = error.message
  }
}

function handleLookup() {
  const refCode = lookupRef.value.trim().toUpperCase()
  if (!refCode) return
  const found = bookings.value.find(b => (b.bookingRef || '').toUpperCase() === refCode || b.id === refCode)
  if (found) {
    lookupMessage.value = `Found booking for ${bookingTitle(found)} (${found.status}). Added to your account.`
    if (!myBookings.value.some(b => b.id === found.id)) {
      updateBooking(found.id, { userId: user.value.id, customerEmail: user.value.email })
      loadData()
    }
  } else {
    lookupMessage.value = 'No booking found matching that reference number. Please verify the code in your email receipt.'
  }
}

function logout() {
  signOut()
  window.location.href = 'index.html'
}

onMounted(() => {
  if (!user.value) {
    window.location.href = 'login.html'
    return
  }
  loadData()
  const hash = window.location.hash.replace('#', '')
  if (['trips', 'saved', 'rewards', 'account'].includes(hash)) {
    activeTab.value = hash
  } else if (hash === 'bookings' || hash === 'overview') {
    activeTab.value = 'trips'
  } else if (hash === 'wishlist') {
    activeTab.value = 'saved'
  } else if (hash === 'security') {
    activeTab.value = 'account'
  }
})
</script>

<template>
  <SiteHeader active="account" />

  <main v-if="user" class="wrap page ota-account-page">
    <div class="account-title-row">
      <div>
        <span class="account-eyebrow">{{ accountRole.toUpperCase() }} DASHBOARD</span>
        <h1>Welcome back, {{ firstName }}</h1>
        <p class="account-title-note">Your trips, saved places, and rewards in one place.</p>
      </div>
      <button type="button" class="account-signout" @click="logout">Sign out</button>
    </div>

    <header class="account-profile-card">
      <div class="ota-user-identity">
        <div class="ota-avatar">
          <img v-if="user.avatarUrl" :src="user.avatarUrl" :alt="`${user.name} profile photo`">
          <span v-else>{{ user?.name?.charAt(0)?.toUpperCase() || 'U' }}</span>
          <button class="ota-avatar-edit" type="button" aria-label="Change profile photo" title="Change profile photo" @click="avatarInput.click()">
            <span class="material-symbols-outlined" aria-hidden="true">photo_camera</span>
          </button>
          <input id="profile-photo" ref="avatarInput" class="sr-only" type="file" accept="image/*" @change="saveAvatarPhoto">
        </div>
        <div class="ota-user-meta">
          <h2 class="ota-user-name">{{ user?.name }}</h2>
          <div class="ota-user-sub">
            <span>{{ user?.email }}</span>
            <span class="ota-tier-label">{{ accountRole }}</span>
            <button type="button" class="ota-copy-id" title="Click to copy member ID" @click="copyMemberId">
              <span>{{ memberId }}</span>
              <span v-if="copyFeedback" class="ota-copied-hint">{{ copyFeedback }}</span>
            </button>
          </div>
          <p v-if="avatarMessage" class="ota-avatar-message" aria-live="polite">{{ avatarMessage }}</p>
        </div>
      </div>

      <div class="ota-header-aside">
        <button type="button" class="ota-onekey-card" title="View your Wanderlust reward points" @click="switchTab('rewards')">
          <div class="ota-onekey-label">Wanderlust rewards</div>
          <div class="ota-onekey-value">{{ points.toLocaleString() }} points</div>
          <div class="ota-onekey-sub">{{ rewardsValue }} available at checkout</div>
        </button>
      </div>
    </header>

    <section v-if="activeTab === 'trips'" class="account-stats" aria-label="Account overview">
      <article class="account-stat-card">
        <span class="material-symbols-outlined stat-icon" aria-hidden="true">calendar_month</span>
        <span class="account-stat-label">Upcoming trips</span>
        <strong>{{ upcomingBookings.length }}</strong>
        <small>Bookings ahead</small>
      </article>
      <article class="account-stat-card">
        <span class="material-symbols-outlined stat-icon" aria-hidden="true">loyalty</span>
        <span class="account-stat-label">Reward points</span>
        <strong>{{ points.toLocaleString() }}</strong>
        <small>{{ rewardsValue }} checkout value</small>
      </article>
      <article class="account-stat-card">
        <span class="material-symbols-outlined stat-icon" aria-hidden="true">favorite</span>
        <span class="account-stat-label">Saved stays</span>
        <strong>{{ savedCount }}</strong>
        <small>Trips and rooms</small>
      </article>
      <article class="account-stat-card">
        <span class="material-symbols-outlined stat-icon" aria-hidden="true">receipt_long</span>
        <span class="account-stat-label">Total booked</span>
        <strong>{{ money(totalSpent) }}</strong>
        <small>Excluding cancelled bookings</small>
      </article>
    </section>

    <section v-if="activeTab === 'trips'" class="dashboard-welcome" aria-label="Travel inspiration">
      <img v-if="welcomeImage" :src="welcomeImage" alt="" loading="lazy">
      <div class="dashboard-welcome-copy">
        <span class="welcome-kicker">{{ nextBooking ? 'YOUR NEXT JOURNEY' : 'A LITTLE INSPIRATION' }}</span>
        <h2>{{ nextBooking ? bookingTitle(nextBooking) : 'Your next getaway starts here.' }}</h2>
        <p>{{ nextBooking ? bookingDateLabel(nextBooking) : 'Save a place you love or find a trip that feels right for you.' }}</p>
        <div class="welcome-actions">
          <a href="packages.html">Explore trips <span aria-hidden="true">↗</span></a>
          <a href="rooms.html">Find a stay</a>
        </div>
      </div>
      <div v-if="nextBooking" class="dashboard-welcome-stamp">
        <span>UP NEXT</span>
        <strong>{{ nextBooking.bookingType === 'room' ? 'Your stay' : 'Your trip' }}</strong>
      </div>
    </section>

    <!-- Tabs keep the four account sections easy to find. -->
    <nav class="ota-nav-tabs" aria-label="Account sections">
      <button
        type="button"
        class="ota-tab-btn"
        :class="{ active: activeTab === 'trips' }"
        @click="switchTab('trips')"
      >
        <span class="material-symbols-outlined" aria-hidden="true">luggage</span>
        Trips
        <span v-if="upcomingBookings.length" class="ota-tab-count">{{ upcomingBookings.length }}</span>
      </button>

      <button
        type="button"
        class="ota-tab-btn"
        :class="{ active: activeTab === 'saved' }"
        @click="switchTab('saved')"
      >
        <span class="material-symbols-outlined" aria-hidden="true">favorite</span>
        Saved
        <span v-if="savedCount" class="ota-tab-count">{{ savedCount }}</span>
      </button>

      <button
        type="button"
        class="ota-tab-btn"
        :class="{ active: activeTab === 'rewards' }"
        @click="switchTab('rewards')"
      >
        <span class="material-symbols-outlined" aria-hidden="true">loyalty</span>
        Wanderlust Rewards
      </button>

      <button
        type="button"
        class="ota-tab-btn"
        :class="{ active: activeTab === 'account' }"
        @click="switchTab('account')"
      >
        <span class="material-symbols-outlined" aria-hidden="true">manage_accounts</span>
        Account settings
      </button>
    </nav>

    <!-- TAB 1: TRIPS -->
    <section v-if="activeTab === 'trips'" class="ota-panel-view" aria-label="Your trips">
      <div class="dashboard-section-heading">
        <div>
          <h2>Your bookings</h2>
          <p>View and manage your trip details, receipts, and guest information.</p>
        </div>
        <a class="dashboard-browse-link" href="packages.html">Browse trips</a>
      </div>
      <div class="ota-trips-subbar">
        <div class="ota-pill-filters" role="tablist">
          <button
            type="button"
            class="ota-filter-pill"
            :class="{ active: tripFilter === 'upcoming' }"
            @click="tripFilter = 'upcoming'"
          >
            Upcoming ({{ upcomingBookings.length }})
          </button>
          <button
            type="button"
            class="ota-filter-pill"
            :class="{ active: tripFilter === 'completed' }"
            @click="tripFilter = 'completed'"
          >
            Completed ({{ completedBookings.length }})
          </button>
          <button
            type="button"
            class="ota-filter-pill"
            :class="{ active: tripFilter === 'cancelled' }"
            @click="tripFilter = 'cancelled'"
          >
            Canceled ({{ cancelledBookings.length }})
          </button>
        </div>
      </div>

      <!-- Real OTA Reservation Cards -->
      <div v-if="displayedTrips.length" class="ota-trips-list">
        <article
          v-for="booking in displayedTrips"
          :key="booking.id"
          class="ota-reservation-card"
        >
          <div class="ota-card-media">
            <img
              :src="(booking.bookingType === 'room' ? getRoomById(booking.roomId) : getPackageById(booking.packageId))?.coverImage || ''"
              :alt="bookingTitle(booking)"
              loading="lazy"
            >
          </div>

          <div class="ota-card-body">
            <div class="ota-card-header-row">
              <span class="ota-status-tag" :class="booking.status.toLowerCase()">
                <span class="status-dot"></span>
                {{ booking.status }}
              </span>
              <span class="ota-itinerary-no">Itinerary #{{ booking.bookingRef }}</span>
            </div>

            <h2 class="ota-property-name">
              <a :href="booking.bookingType === 'room' ? `room.html?id=${booking.roomId}` : `package.html?id=${booking.packageId}`">
                {{ bookingTitle(booking) }}
              </a>
            </h2>

            <div class="ota-stay-specs">
              <div class="ota-spec-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                <span>{{ bookingDateLabel(booking) }}</span>
              </div>
              <div class="ota-spec-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                <span>{{ booking.customerName }} · {{ Number(booking.adults || 0) + Number(booking.children || 0) || 1 }} guest{{ (Number(booking.adults || 0) + Number(booking.children || 0) || 1) > 1 ? 's' : '' }}</span>
              </div>
              <div v-if="booking.specialRequests" class="ota-spec-item ota-requests">
                <span class="spec-label">Special request:</span> {{ booking.specialRequests }}
              </div>
            </div>

            <div class="ota-price-line">
              <span class="ota-price-total">{{ money(booking.totalPrice) }}</span>
          <span class="ota-paid-badge">{{ booking.paymentStatus === 'Demo payment approved' ? 'Demo payment approved' : booking.paymentStatus || 'Payment recorded' }} · {{ booking.paymentMethod || 'Demo Card' }}</span>
              <span v-if="booking.discountAmount" class="ota-savings-tag">Saved {{ money(booking.discountAmount) }}</span>
            </div>
          </div>

          <div class="ota-card-actions">
            <button
              type="button"
              class="ota-btn-primary"
              @click="viewVoucher(booking)"
            >
              View receipt &amp; voucher
            </button>

            <template v-if="canCancelBooking(booking)">
              <button
                type="button"
                class="ota-btn-secondary"
                @click="openBookingEdit(booking)"
              >
                Manage booking
              </button>
              <button
                type="button"
                class="ota-btn-link-danger"
                @click="cancel(booking.id)"
              >
                Cancel booking
              </button>
              <p class="ota-policy-hint">Free cancellation until 3 days before travel</p>
            </template>
            <p v-else-if="booking.status === 'Cancelled'" class="ota-policy-hint">Reservation canceled</p>
            <p v-else-if="booking.travelDate >= today" class="ota-policy-hint ota-warning">Changes closed (within 3 days of travel)</p>
            <p v-else class="ota-policy-hint">Completed stay</p>
          </div>
        </article>
      </div>

      <!-- Show booking lookup and browse links when this filter has no results. -->
      <div v-else class="ota-empty-trips">
        <div class="ota-empty-icon" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        </div>
        <h3>No {{ tripFilter }} trips</h3>
        <p>
          {{ tripFilter === 'upcoming'
            ? 'When you book a stay or tour package, your itinerary and hotel check-in details will appear here.'
            : `You have no ${tripFilter} reservations on file.` }}
        </p>
        <div class="ota-empty-actions">
          <a href="rooms.html" class="ota-btn-primary">Find a place to stay</a>
          <a href="packages.html" class="ota-btn-secondary">Explore vacation packages</a>
        </div>

        <!-- Real OTA Itinerary Lookup Box -->
        <div class="ota-lookup-box">
          <h4>Don't see your reservation?</h4>
          <p>If you booked recently or under another email, enter your itinerary reference number to link it.</p>
          <form class="ota-lookup-form" @submit.prevent="handleLookup">
            <input
              v-model="lookupRef"
              type="text"
              placeholder="e.g. WL-849201"
              required
            >
            <button type="submit" class="ota-btn-secondary">Find booking</button>
          </form>
          <p v-if="lookupMessage" class="ota-lookup-msg">{{ lookupMessage }}</p>
        </div>
      </div>
    </section>

    <!-- TAB 2: SAVED -->
    <section v-if="activeTab === 'saved'" class="ota-panel-view" aria-label="Saved properties and packages">
      <div class="ota-view-heading">
        <div>
          <h2>Saved ({{ savedCount }})</h2>
          <p>Hotels and vacation packages you have saved for upcoming trips.</p>
        </div>
        <a href="wishlist.html" class="ota-sublink">Open full wishlist →</a>
      </div>

      <div v-if="savedCount" class="ota-saved-grid">
        <TripCard
          v-for="trip in favoriteTrips"
          :key="trip.id"
          :trip="trip"
          :saved="true"
          @wish="wish(trip.id)"
        />
        <SavedRoomCard
          v-for="room in favoriteRooms"
          :key="room.id"
          :room="room"
          :saved="true"
          @wish="wish(room.id)"
        />
      </div>

      <div v-else class="ota-empty-state">
        <div class="ota-empty-icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        </div>
        <h3>No saved stays yet</h3>
        <p>Click the heart icon on any hotel or trip to save it for your next vacation.</p>
        <a href="rooms.html" class="ota-btn-primary">Browse hotels</a>
      </div>
    </section>

    <!-- TAB 3: WANDERLUST REWARDS -->
    <section v-if="activeTab === 'rewards'" class="ota-panel-view" aria-label="Rewards & loyalty">
      <div class="ota-rewards-hero">
        <div class="ota-rewards-balance-card">
          <span class="ota-rewards-tag">WANDERLUST REWARDS</span>
          <div class="ota-rewards-big-val">{{ points.toLocaleString() }}</div>
          <div class="ota-rewards-currency">points · {{ rewardsValue }} checkout value</div>
          <p class="ota-rewards-desc">
            Earn points when you book trips and rooms. Each point is worth $0.10 toward a future booking.
          </p>
          <a href="packages.html" class="ota-btn-primary">Browse trips</a>
        </div>

        <div class="ota-rewards-tier-card">
          <div class="ota-tier-header">
            <div>
              <span class="ota-tier-title">How rewards work</span>
              <p class="ota-tier-sub">Your balance comes from completed, non-cancelled bookings.</p>
            </div>
            <span class="ota-tier-badge">{{ points }} points</span>
          </div>
          <ul class="ota-tier-perks">
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Earn 1 point for every $10 spent on a booking.</span>
            </li>
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Use 1 point for $0.10 off at checkout.</span>
            </li>
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Cancelled bookings do not count toward your points balance.</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- TAB 4: ACCOUNT SETTINGS -->
    <section v-if="activeTab === 'account'" class="ota-panel-view" aria-label="Account & settings">
      <div class="ota-settings-grid">
        <!-- Personal Info Card -->
        <div class="ota-card">
          <div class="ota-card-header">
            <h3>Personal details</h3>
            <p>This information is used to pre-fill traveler information when you book.</p>
          </div>
          <form class="ota-form" @submit.prevent="saveSettingsProfile">
            <div class="ota-form-field">
              <label for="prof-name">Full legal name</label>
              <input id="prof-name" v-model="settingsForm.name" required autocomplete="name">
            </div>
            <div class="ota-form-field">
              <label for="prof-email">Email address</label>
              <input id="prof-email" v-model="settingsForm.email" type="email" required autocomplete="email">
            </div>
            <div class="ota-form-field">
              <label for="prof-phone">Mobile phone</label>
              <input id="prof-phone" v-model="settingsForm.phone" type="tel" autocomplete="tel" placeholder="+1 (555) 0144">
            </div>
            <div class="ota-form-actions">
              <button type="submit" class="ota-btn-primary">Save changes</button>
              <span v-if="settingsProfileStatus.text" class="ota-status-msg" :class="settingsProfileStatus.type">
                {{ settingsProfileStatus.text }}
              </span>
            </div>
          </form>
        </div>

        <!-- Security Card -->
        <div class="ota-card">
          <div class="ota-card-header">
            <h3>Password &amp; security</h3>
            <p>Update your password to keep your account and bookings secure.</p>
          </div>
          <form class="ota-form" @submit.prevent="saveSettingsPassword">
            <div class="ota-form-field">
              <label for="new-pw">New password</label>
              <div class="ota-pw-wrap">
                <input
                  id="new-pw"
                  v-model="passwordForm.newPassword"
                  :type="settingsPasswordVisible ? 'text' : 'password'"
                  minlength="6"
                  required
                  placeholder="At least 6 characters"
                >
                <button
                  type="button"
                  class="ota-pw-toggle"
                  :aria-label="settingsPasswordVisible ? 'Hide password' : 'Show password'"
                  @click="settingsPasswordVisible = !settingsPasswordVisible"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </button>
              </div>
            </div>
            <div class="ota-form-field">
              <label for="confirm-pw">Confirm new password</label>
              <input
                id="confirm-pw"
                v-model="passwordForm.confirmPassword"
                type="password"
                minlength="6"
                required
                placeholder="Re-enter password"
              >
            </div>
            <div class="ota-form-actions">
              <button type="submit" class="ota-btn-secondary">Update password</button>
              <span v-if="settingsPasswordStatus.text" class="ota-status-msg" :class="settingsPasswordStatus.type">
                {{ settingsPasswordStatus.text }}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  </main>

  <SiteFooter />

  <!-- Edit Booking Guest Details Modal Dialog -->
  <dialog ref="bookingDialog" class="ota-dialog" aria-labelledby="booking-edit-title">
    <div class="ota-dialog-content">
      <div class="ota-dialog-header">
        <h2 id="booking-edit-title">Manage your booking</h2>
        <button type="button" class="ota-dialog-close" aria-label="Close" @click="bookingDialog.close()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <p class="ota-dialog-sub">{{ editSummary }}</p>

      <form @submit.prevent="saveBookingEdit">
        <div class="ota-form-field">
          <label>{{ myBookings.find(item => item.id === editForm.bookingId)?.bookingType === 'room' ? 'Check-in date' : 'Travel date' }}</label>
          <select v-if="myBookings.find(item => item.id === editForm.bookingId)?.bookingType !== 'room'" v-model="editForm.travelDate" required>
            <option v-for="date in getUpcomingDepartureDates(getPackageById(myBookings.find(item => item.id === editForm.bookingId)?.packageId))" :key="date" :value="date">{{ date }}</option>
          </select>
          <input v-else v-model="editForm.travelDate" type="date" :min="today" required>
        </div>
        <div v-if="myBookings.find(item => item.id === editForm.bookingId)?.bookingType === 'room'" class="ota-form-field">
          <label>Check-out date</label>
          <input v-model="editForm.checkOutDate" type="date" :min="editCheckOutMin" required>
        </div>
        <div class="ota-form-field">
          <label>Travelers</label>
          <input v-model.number="editForm.guests" type="number" min="1" max="12">
        </div>
        <div class="ota-form-field">
          <label>Updated estimated total</label>
          <strong>{{ money(editEstimate.totalPrice) }}</strong>
        </div>
        <p class="ota-dialog-sub">Date changes made 3 or more days before departure have a $25 demo change fee. The updated total is saved to this booking; no additional payment is processed.</p>
        <div class="ota-form-field">
          <label>Primary guest name</label>
          <input v-model="editForm.customerName" required>
        </div>
        <div class="ota-form-field">
          <label>Contact email</label>
          <input v-model="editForm.customerEmail" type="email" required>
        </div>
        <div class="ota-form-field">
          <label>Phone number</label>
          <input v-model="editForm.customerPhone" type="tel" placeholder="+1 (555) 0144">
        </div>
        <div class="ota-form-field">
          <label>Special requests for property</label>
          <textarea v-model="editForm.specialRequests" rows="3" placeholder="e.g. Quiet room, ground floor, late check-in"></textarea>
        </div>
        <p v-if="bookingMessage" class="ota-status-msg error">{{ bookingMessage }}</p>
        <div class="ota-dialog-actions">
          <button type="button" class="ota-btn-secondary" @click="bookingDialog.close()">Cancel</button>
          <button type="submit" class="ota-btn-primary">Save changes</button>
        </div>
      </form>
    </div>
  </dialog>

  <!-- Voucher Receipt Modal Dialog -->
  <VoucherDialog
    v-if="voucher"
    :booking="voucher.booking"
    @done="finishVoucher"
  />
</template>
