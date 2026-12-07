<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { createAccount } from '../lib/account.js'
import { createBooking, getBookings, getRoomBookingError, validatePromoCode } from '../lib/data.js'
import { currentUser, refreshUser } from '../lib/store.js'
import { getDiscountAmount, getLoyaltyPoints, localDate, money } from '../lib/ui.js'
import PaymentOptions from './PaymentOptions.vue'
import CheckoutProgress from './CheckoutProgress.vue'

const props = defineProps({
  room: { type: Object, required: true },
  requestedDates: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['booked', 'close'])

const paying = ref(false)
const error = ref('')
const promoMessage = ref('')
const promoMessageType = ref('')
const appliedPromo = ref(null)
const useRewards = ref(false)
const section = ref(null)
const step = ref(1)

const user = computed(() => currentUser.value)
const availablePoints = computed(() => {
  if (!currentUser.value) return 0
  const bookings = getBookings().filter(booking =>
    booking.userId === currentUser.value.id || booking.customerEmail === currentUser.value.email)
  return getLoyaltyPoints(bookings)
})

const returnPath = `room.html${window.location.search}`
const today = new Date()
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
const defaultCheckIn = props.requestedDates.checkIn
  || (props.room.availableFrom && props.room.availableFrom > localDate(tomorrow) ? props.room.availableFrom : localDate(tomorrow))
const firstCheckout = new Date(`${defaultCheckIn}T12:00:00`)
firstCheckout.setDate(firstCheckout.getDate() + 1)

const checkInMin = computed(() => {
  const base = localDate(today)
  return props.room.availableFrom && props.room.availableFrom > base ? props.room.availableFrom : base
})
const checkOutMin = computed(() => {
  if (!form.checkIn) return localDate(tomorrow)
  const next = new Date(`${form.checkIn}T12:00:00`)
  next.setDate(next.getDate() + 1)
  return localDate(next)
})
const form = reactive({
  name: currentUser.value?.name || '',
  email: currentUser.value?.email || '',
  phone: currentUser.value?.phone || '',
  createAccount: true,
  password: '',
  checkIn: defaultCheckIn,
  checkOut: props.requestedDates.checkOut || localDate(firstCheckout),
  adults: String(
    props.requestedDates.guests && Number(props.requestedDates.guests) <= props.room.guests
      ? Number(props.requestedDates.guests)
      : 1
  ),
  paymentMethod: 'Demo card',
  promoCode: ''
})

const showPassword = computed(() => form.createAccount)

const nights = computed(() => {
  if (!form.checkIn || !form.checkOut) return 0
  return Math.round((new Date(`${form.checkOut}T12:00:00`) - new Date(`${form.checkIn}T12:00:00`)) / 86400000)
})

const totals = computed(() => {
  const stayNights = Math.max(0, nights.value)
  const subtotal = props.room.price * stayNights
  const promoDiscount = getDiscountAmount(appliedPromo.value, subtotal)
  const pointsUsed = useRewards.value
    ? Math.min(availablePoints.value, Math.floor((subtotal - promoDiscount) * 10))
    : 0
  const pointsDiscount = pointsUsed / 10
  return {
    nights: stayNights,
    subtotal,
    promoDiscount,
    pointsUsed,
    pointsDiscount,
    total: Math.max(0, subtotal - promoDiscount - pointsDiscount)
  }
})

watch(() => form.checkIn, value => {
  if (!value) return
  if (!form.checkOut || form.checkOut <= value) {
    const next = new Date(`${value}T12:00:00`)
    next.setDate(next.getDate() + 1)
    form.checkOut = localDate(next)
  }
})

onMounted(() => section.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))

function moveTo(nextStep) {
  if (nextStep < step.value || nextStep === step.value) {
    step.value = nextStep
    error.value = ''
  }
}

function continueCheckout() {
  error.value = ''

  if (step.value === 1) {
    const roomError = getRoomBookingError({
      roomId: props.room.id,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      guests: Number(form.adults)
    })
    if (roomError) {
      error.value = roomError
      return
    }
    step.value = 2
  } else if (step.value === 2) {
    if (!currentUser.value && !form.createAccount) {
      error.value = 'Please log in or create a traveller account before continuing.'
      return
    }
    if (!form.name.trim() || !form.email.trim()) {
      error.value = 'Enter your name and email address to continue.'
      return
    }
    if (!currentUser.value && form.password.length < 6) {
      error.value = 'Choose a password with at least 6 characters to create your account.'
      return
    }
    step.value = 3
  } else {
    submit()
    return
  }

  section.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function applyPromo() {
  appliedPromo.value = validatePromoCode(form.promoCode)
  promoMessage.value = appliedPromo.value
    ? `Applied: ${appliedPromo.value.description}`
    : 'That code is not valid. Try WELCOME10 or SUMMER2026.'
  promoMessageType.value = appliedPromo.value ? 'success' : 'error'
}

async function submit() {
  error.value = ''
  const roomError = getRoomBookingError({
    roomId: props.room.id,
    checkIn: form.checkIn,
    checkOut: form.checkOut,
    guests: Number(form.adults)
  })
  if (roomError) {
    error.value = roomError
    return
  }

  let accountUser = currentUser.value
  let isNewAccount = false

  if (!accountUser) {
    if (!form.createAccount) {
      error.value = 'Create an account or log in before continuing to payment.'
      return
    }
    if ((form.password || '').length < 6) {
      error.value = 'Please choose a password with at least 6 characters to create your account.'
      return
    }
  }

  if (!accountUser) {
    try {
      accountUser = createAccount(form.name.trim(), form.email.trim().toLowerCase(), form.password, form.phone.trim())
      isNewAccount = true
      refreshUser()
    } catch (err) {
      error.value = `${err.message} Log in if you already have an account.`
      return
    }
  }

  paying.value = true
  if (form.paymentMethod === 'Demo card') {
    await new Promise(resolve => setTimeout(resolve, 350))
  }
  try {
    const booking = createBooking({
      bookingType: 'room',
      roomId: props.room.id,
      packageId: '',
      packageTitle: `${props.room.name} · ${props.room.property}`,
      roomName: props.room.name,
      customerName: form.name.trim(),
      customerEmail: form.email.trim().toLowerCase(),
      customerPhone: form.phone.trim(),
      userId: accountUser.id,
      travelDate: form.checkIn,
      checkOutDate: form.checkOut,
      nights: totals.value.nights,
      adults: Number(form.adults),
      children: 0,
      totalPrice: totals.value.total,
      discountAmount: totals.value.promoDiscount + totals.value.pointsDiscount,
      promoDiscountAmount: totals.value.promoDiscount,
      pointsUsed: totals.value.pointsUsed,
      pointsEarned: Math.floor(totals.value.total / 10),
      pointsDiscountAmount: totals.value.pointsDiscount,
      promoCode: appliedPromo.value?.code || '',
      paymentMethod: form.paymentMethod,
      paymentStatus: form.paymentMethod === 'Demo card' ? 'Demo payment approved' : 'Payment pending'
    })
    paying.value = false
    emit('booked', { booking, isNewAccount })
  } catch (err) {
    paying.value = false
    error.value = err.message
  }
}
</script>

<template>
  <section ref="section" class="room-checkout-section" id="room-checkout-section">
    <div class="room-checkout-heading">
      <div>
        <div class="eyebrow">BOOK A ROOM ON ITS OWN</div>
        <h2>Complete your stay</h2>
        <p>{{ room.name }} · {{ room.property }} · {{ room.destination }}, {{ room.country }}</p>
      </div>
      <button type="button" class="room-checkout-close" aria-label="Close booking form" @click="$emit('close')">×</button>
    </div>

    <CheckoutProgress :step="step" @change="moveTo" />
    <div class="room-checkout-layout booking-checkout-columns">
      <form class="booking-checkout-fields" @submit.prevent="continueCheckout">
        <section v-if="step === 1" class="checkout-form-group">
          <h3>Choose your dates</h3>
          <div class="room-form-grid">
            <label>Check-in
              <input v-model="form.checkIn" type="date" :min="checkInMin" :max="room.availableTo || undefined" required>
            </label>
            <label>Check-out
              <input v-model="form.checkOut" type="date" :min="checkOutMin" required>
            </label>
            <label>Guests
              <select v-model="form.adults">
                <option v-for="count in room.guests" :key="count">{{ count }}</option>
              </select>
            </label>
          </div>
        </section>

        <template v-else-if="step === 2">
        <section class="checkout-form-group">
          <h3>Guest details</h3>
          <div v-if="user" class="checkout-user-banner signed-in" style="margin-bottom:12px;">
            <span class="badge-icon">✓</span>
            <div>
              <b>Signed in as {{ user.name }}</b>
              <small>{{ user.email }} · Wanderlust Member ({{ availablePoints.toLocaleString() }} reward points available)</small>
            </div>
          </div>
          <div v-else class="checkout-user-banner guest" style="margin-bottom:12px;">
            <div>
              <b>Traveler Information</b>
              <small>
                Already registered?
                <a :href="`login.html?next=${encodeURIComponent(returnPath)}`">Log in here</a>
              </small>
            </div>
          </div>
          <div class="room-form-grid">
            <label>Your full name<input v-model="form.name" required placeholder="First and last name"></label>
            <label>Email address<input v-model="form.email" type="email" required placeholder="you@example.com"></label>
            <label>Phone number<input v-model="form.phone" type="tel" placeholder="+1 (555) 0144"></label>
          </div>
          <div v-if="!user" class="checkout-account-box" style="margin-top:10px;">
            <label class="create-account-toggle">
              <input v-model="form.createAccount" type="checkbox">
              <span>
                <b>Create account with this stay</b>
                <small>Save reservation to My Bookings and earn reward points</small>
              </span>
            </label>
            <div v-if="showPassword">
              <label>Account password (at least 6 characters)
                <div class="password-input-wrap">
                  <input v-model="form.password" type="password" minlength="6" :required="form.createAccount" placeholder="Choose a password">
                </div>
              </label>
            </div>
          </div>
        </section>

        <section class="checkout-form-group">
          <h3>Payment method</h3>
          <PaymentOptions v-model="form.paymentMethod" />
          <p class="payment-note">This is a demo booking. No real payment is taken.</p>
        </section>
        </template>

        <section v-else class="checkout-form-group">
          <h3>Review your stay</h3>
          <div class="trip-review-row"><span>Check-in</span><b>{{ form.checkIn }}</b></div>
          <div class="trip-review-row"><span>Check-out</span><b>{{ form.checkOut }}</b></div>
          <div class="trip-review-row"><span>Guests</span><b>{{ form.adults }} {{ Number(form.adults) === 1 ? 'guest' : 'guests' }}</b></div>
          <div class="trip-review-row"><span>Guest name</span><b>{{ form.name }}</b></div>
          <div class="trip-review-row"><span>Payment</span><b>{{ form.paymentMethod === 'Demo card' ? 'Demo card' : 'Pay at agency' }}</b></div>
        </section>

        <section v-if="step === 3" class="checkout-form-group">
          <h3>Offers and rewards</h3>
          <div class="promo-row">
            <label>Discount code<input v-model="form.promoCode" placeholder="Try WELCOME10 or SUMMER2026"></label>
            <button class="button outline" type="button" @click="applyPromo">Apply</button>
          </div>
          <p class="promo-message" :class="promoMessageType" aria-live="polite">{{ promoMessage }}</p>
          <label class="reward-choice">
            <input v-model="useRewards" type="checkbox" :disabled="!availablePoints">
            <span>
              <b>Use reward points</b>
              <small>{{ availablePoints.toLocaleString() }} points available · 1 point = $0.10</small>
            </span>
          </label>
        </section>

        <p class="account-message" aria-live="polite">{{ error }}</p>
        <button class="button" type="submit" :disabled="paying">
          <template v-if="step < 3">Continue to {{ step === 1 ? 'guest details & payment' : 'confirmation' }} <span aria-hidden="true">→</span></template>
          <template v-else>{{ paying ? (form.paymentMethod === 'Demo card' ? 'Recording demo payment…' : 'Saving your booking…') : 'Confirm booking · ' + money(totals.total) }}</template>
        </button>
        <button v-if="step > 1" class="checkout-back-button" type="button" @click="moveTo(step - 1)">← Back</button>
      </form>

      <aside class="room-checkout-summary booking-summary">
        <img :src="room.coverImage" :alt="room.name">
        <div class="booking-summary-content">
          <span class="summary-kicker">YOUR STAY</span>
          <h3>{{ room.name }}</h3>
          <p>{{ room.property }} · {{ room.destination }}</p>
          <div class="summary-nightly">
            <strong>{{ money(room.price) }}</strong>
            <span>per night</span>
          </div>
          <div class="checkout-summary">
            <div><span>Stay subtotal</span><b>{{ money(totals.subtotal) }}</b></div>
            <div><span>Length of stay</span><b>{{ totals.nights }} {{ totals.nights === 1 ? 'night' : 'nights' }}</b></div>
            <div v-if="totals.promoDiscount"><span>Promo discount</span><b>−{{ money(totals.promoDiscount) }}</b></div>
            <div v-if="totals.pointsDiscount"><span>Rewards discount</span><b>−{{ money(totals.pointsDiscount) }}</b></div>
            <div class="checkout-total-row"><strong>Total</strong><b>{{ money(totals.total) }}</b></div>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
