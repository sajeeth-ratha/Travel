<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { createBooking, getBookings, validatePromoCode } from '../lib/data.js'
import { currentUser } from '../lib/store.js'
import { getDiscountAmount, getLoyaltyPoints, getUpcomingDepartureDates, localDate, money } from '../lib/ui.js'
import PaymentOptions from './PaymentOptions.vue'
import CheckoutProgress from './CheckoutProgress.vue'

const props = defineProps({
  trip: { type: Object, required: true },
  requestedDate: { type: String, default: '' },
  requestedTravelers: { type: String, default: '' }
})

const emit = defineEmits(['booked', 'close'])
const step = ref(1)
const paying = ref(false)
const error = ref('')
const promoMessage = ref('')
const promoMessageType = ref('')
const appliedPromo = ref(null)
const useRewards = ref(false)
const checkoutSection = ref(null)

onMounted(() => checkoutSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))

const user = computed(() => currentUser.value)
const availablePlaces = computed(() => {
  const maximum = Number(props.trip.maxGuests) || Number.parseInt(props.trip.groupSize, 10) || 12
  const savedPlaces = Number(props.trip.availablePlaces)
  return Number.isInteger(savedPlaces) && savedPlaces >= 0 ? savedPlaces : maximum
})
const maximumTravelers = computed(() => Math.max(0, Math.min(12,
  Number(props.trip.maxGuests) || Number.parseInt(props.trip.groupSize, 10) || 12,
  availablePlaces.value
)))
const availablePoints = computed(() => {
  if (!currentUser.value) return 0
  const bookings = getBookings().filter(booking =>
    booking.userId === currentUser.value.id || booking.customerEmail === currentUser.value.email)
  return getLoyaltyPoints(bookings)
})

const today = localDate(new Date())
const availableDates = getUpcomingDepartureDates(props.trip)
const form = reactive({
  name: currentUser.value?.name || '',
  email: currentUser.value?.email || '',
  phone: currentUser.value?.phone || '',
  date: availableDates.includes(props.requestedDate) ? props.requestedDate : availableDates[0],
  adults: String(Math.max(1, Math.min(Number(props.requestedTravelers) || 2, maximumTravelers.value || 1))),
  paymentMethod: 'Demo card',
  promoCode: ''
})

const totals = computed(() => {
  const subtotal = props.trip.price * Number(form.adults)
  const promoDiscount = getDiscountAmount(appliedPromo.value, subtotal)
  const pointsUsed = useRewards.value
    ? Math.min(availablePoints.value, Math.floor((subtotal - promoDiscount) * 10))
    : 0
  const pointsDiscount = pointsUsed / 10
  const fee = Math.round(subtotal * 0.03)
  return {
    subtotal,
    fee,
    promoDiscount,
    pointsUsed,
    pointsDiscount,
    total: Math.max(0, subtotal + fee - promoDiscount - pointsDiscount)
  }
})

function moveTo(nextStep) {
  if (nextStep < step.value || nextStep === step.value) {
    step.value = nextStep
    error.value = ''
  }
}

function applyPromo() {
  appliedPromo.value = validatePromoCode(form.promoCode)
  if (!appliedPromo.value) {
    promoMessage.value = 'That code is not valid. Try WELCOME10 or SUMMER2026.'
    promoMessageType.value = 'error'
  } else {
    promoMessage.value = `Applied: ${appliedPromo.value.description}`
    promoMessageType.value = 'success'
  }
}

function continueCheckout() {
  error.value = ''

  if (step.value === 1) {
    if (!form.date || form.date < today) {
      error.value = 'Choose a departure date from today onward.'
      return
    }
    if (availablePlaces.value < 1) {
      error.value = 'This trip is fully booked. Choose another package.'
      return
    }
    if (Number(form.adults) > availablePlaces.value) {
      error.value = `Only ${availablePlaces.value} places remain on this trip.`
      return
    }
    step.value = 2
  } else if (step.value === 2) {
    if (!currentUser.value) {
      error.value = 'Please log in or create a traveller account before continuing.'
      return
    }
    if (!form.name.trim() || !form.email.trim()) {
      error.value = 'Enter the lead traveler’s name and email address.'
      return
    }
    step.value = 3
  } else {
    saveBooking()
  }

  checkoutSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function saveBooking() {
  const accountUser = currentUser.value
  if (!accountUser) {
    error.value = 'Please log in or create a traveller account before continuing.'
    step.value = 2
    return
  }

  paying.value = true
  if (form.paymentMethod === 'Demo card') {
    await new Promise(resolve => setTimeout(resolve, 350))
  }

  try {
    const booking = createBooking({
      packageId: props.trip.id,
      packageTitle: props.trip.title,
      customerName: form.name.trim(),
      customerEmail: form.email.trim().toLowerCase(),
      customerPhone: form.phone.trim(),
      travelDate: form.date,
      userId: accountUser.id,
      adults: Number(form.adults),
      children: 0,
      basePrice: props.trip.price,
      serviceFee: totals.value.fee,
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
    emit('booked', { booking })
  } catch (err) {
    error.value = err.message
    paying.value = false
  }
}
</script>

<template>
  <section ref="checkoutSection" class="room-checkout-section trip-checkout-section" id="trip-checkout-section">
    <header class="room-checkout-heading trip-checkout-header">
      <div>
        <div class="eyebrow">RESERVE YOUR PLACE</div>
        <h2>Complete your trip</h2>
        <p>{{ trip.title }} · {{ trip.destination }}, {{ trip.country }}</p>
      </div>
      <button class="room-checkout-close" type="button" aria-label="Close checkout" @click="$emit('close')">×</button>
    </header>

    <CheckoutProgress :step="step" @change="moveTo" />
    <form class="trip-checkout-layout booking-checkout-columns" @submit.prevent="continueCheckout">
      <div class="trip-checkout-fields booking-checkout-fields">
        <template v-if="step === 1">
          <section class="checkout-form-group">
            <h3>Your trip</h3>
            <div class="trip-selected-item">
              <img :src="trip.coverImage" :alt="trip.destination">
              <div><b>{{ trip.title }}</b><span>{{ trip.destination }}, {{ trip.country }} · {{ trip.duration }} days</span></div>
            </div>
          </section>
          <section class="checkout-form-group">
            <h3>Choose your departure and group size</h3>
            <p v-if="availablePlaces > 0" class="places-left-note">{{ availablePlaces }} {{ availablePlaces === 1 ? 'place' : 'places' }} remaining for this trip.</p>
            <p v-else class="places-sold-out" role="status">This trip is fully booked. Please choose another package.</p>
            <div class="trip-form-grid">
              <label>Departure date
                <select v-model="form.date" required>
                  <option v-for="date in availableDates" :key="date" :value="date">{{ new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) }}</option>
                </select>
              </label>
              <label>Travelers
                <select v-model="form.adults">
                  <option v-for="count in maximumTravelers" :key="count">{{ count }}</option>
                </select>
              </label>
            </div>
          </section>
        </template>

        <template v-else-if="step === 2">
          <div v-if="user" class="checkout-user-banner signed-in">
            <span class="badge-icon">✓</span>
            <div><b>Signed in as {{ user.name }}</b><small>{{ user.email }} · {{ availablePoints.toLocaleString() }} reward points</small></div>
          </div>
          <div v-else class="checkout-user-banner guest">
            <div>
              <b>Log in or create an account to continue</b>
              <small>Already registered? <a :href="`login.html?next=${encodeURIComponent(`package.html?id=${trip.id}&date=${form.date}&adults=${form.adults}`)}`">Log in</a> or <a :href="`login.html?mode=register&next=${encodeURIComponent(`package.html?id=${trip.id}&date=${form.date}&adults=${form.adults}`)}`">create an account</a>.</small>
            </div>
          </div>
          <section class="checkout-form-group">
            <h3>Guest details</h3>
            <div v-if="user" class="trip-form-grid">
              <label>Lead traveler<input v-model="form.name" required placeholder="First and last name"></label>
              <label>Email address<input v-model="form.email" type="email" required placeholder="you@example.com"></label>
              <label class="trip-form-wide">Phone number<input v-model="form.phone" type="tel" placeholder="+1 (555) 0144"></label>
            </div>
            <p v-else class="trip-login-note">Log in or create your traveller account to add contact details.</p>
          </section>
          <section class="checkout-form-group">
            <h3>Payment method</h3>
            <PaymentOptions v-model="form.paymentMethod" />
            <p class="payment-note">This is a demo booking. No real payment is taken.</p>
          </section>
        </template>

        <template v-else>
          <section class="checkout-form-group">
            <h3>Review your trip</h3>
            <div class="trip-review-row"><span>Departure</span><b>{{ new Date(`${form.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) }}</b></div>
            <div class="trip-review-row"><span>Travelers</span><b>{{ form.adults }} {{ Number(form.adults) === 1 ? 'person' : 'people' }}</b></div>
            <div class="trip-review-row"><span>Lead traveler</span><b>{{ form.name }}</b></div>
            <div class="trip-review-row"><span>Payment</span><b>{{ form.paymentMethod === 'Demo card' ? 'Demo card' : 'Pay at agency' }}</b></div>
          </section>
          <section class="checkout-form-group">
            <h3>Offers and rewards</h3>
            <div class="trip-promo-row">
              <label>Discount code<input v-model="form.promoCode" placeholder="WELCOME10 or SUMMER2026"></label>
              <button class="button outline" type="button" @click="applyPromo">Apply</button>
            </div>
            <p class="promo-message" :class="promoMessageType" aria-live="polite">{{ promoMessage }}</p>
            <label class="reward-choice">
              <input v-model="useRewards" type="checkbox" :disabled="!availablePoints">
              <span><b>Use reward points</b><small>{{ availablePoints.toLocaleString() }} points available · 1 point = $0.10</small></span>
            </label>
          </section>
        </template>

        <p class="account-message" aria-live="polite">{{ error }}</p>
        <button class="button trip-confirm-button" type="submit" :disabled="paying || (step === 1 && availablePlaces < 1)">
          <template v-if="step < 3">Continue to {{ step === 1 ? 'guest details' : 'confirmation' }} <span aria-hidden="true">→</span></template>
          <template v-else>{{ paying ? (form.paymentMethod === 'Demo card' ? 'Recording demo payment…' : 'Saving your booking…') : 'Confirm booking · ' + money(totals.total) }}</template>
        </button>
        <button v-if="step > 1" class="checkout-back-button" type="button" @click="moveTo(step - 1)">← Back</button>
      </div>

      <aside class="trip-checkout-summary booking-summary">
        <img :src="trip.coverImage" :alt="trip.destination" fetchpriority="high">
        <div class="trip-summary-content booking-summary-content">
          <div class="summary-kicker">YOUR TRIP</div>
          <h3>{{ trip.title }}</h3>
          <p>{{ trip.destination }}, {{ trip.country }} · {{ trip.duration }} days · {{ trip.groupSize || 'Small group' }}</p>
          <div class="trip-summary-date"><span>Departure</span><b>{{ new Date(`${form.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) }}</b></div>
          <div class="trip-summary-date"><span>Travelers</span><b>{{ form.adults }} {{ Number(form.adults) === 1 ? 'person' : 'people' }}</b></div>
          <div class="checkout-summary">
            <div><span>{{ money(trip.price) }} × {{ form.adults }} travelers</span><b>{{ money(totals.subtotal) }}</b></div>
            <div><span>Service fee (3%)</span><b>{{ money(totals.fee) }}</b></div>
            <div v-if="totals.promoDiscount"><span>Promo discount</span><b>−{{ money(totals.promoDiscount) }}</b></div>
            <div v-if="totals.pointsDiscount"><span>Rewards discount</span><b>−{{ money(totals.pointsDiscount) }}</b></div>
            <div class="checkout-total-row"><strong>Total</strong><b>{{ money(totals.total) }}</b></div>
          </div>
          <div class="trip-summary-assurance"><span>✓</span> Your confirmed booking will appear in your account.</div>
        </div>
      </aside>
    </form>
  </section>
</template>
