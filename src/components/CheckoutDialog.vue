<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { createBooking, getBookings, validatePromoCode } from '../lib/data.js'
import { currentUser } from '../lib/store.js'
import { getDiscountAmount, getLoyaltyPoints, getUpcomingDepartureDates, localDate, money } from '../lib/ui.js'

const props = defineProps({
  trip: { type: Object, required: true },
  requestedDate: { type: String, default: '' },
  requestedTravelers: { type: String, default: '' }
})

const emit = defineEmits(['booked', 'close'])

const dialog = ref(null)
const paying = ref(false)
const error = ref('')
const promoMessage = ref('')
const promoMessageType = ref('')
const appliedPromo = ref(null)
const useRewards = ref(false)

const user = computed(() => currentUser.value)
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
  adults: props.requestedTravelers && Number(props.requestedTravelers) <= 12 ? props.requestedTravelers : '2',
  paymentMethod: 'Card',
  cardholder: currentUser.value?.name || '',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
  promoCode: ''
})

const showCardFields = computed(() => form.paymentMethod === 'Card')

const totals = computed(() => {
  const subtotal = props.trip.price * Number(form.adults)
  const promoDiscount = getDiscountAmount(appliedPromo.value, subtotal)
  const pointsUsed = useRewards.value
    ? Math.min(availablePoints.value, Math.floor((subtotal - promoDiscount) * 10))
    : 0
  const pointsDiscount = pointsUsed / 10
  return {
    subtotal,
    fee: Math.round(subtotal * 0.03),
    promoDiscount,
    pointsUsed,
    pointsDiscount,
    total: Math.max(0, subtotal + Math.round(subtotal * 0.03) - promoDiscount - pointsDiscount)
  }
})

watch(() => form.name, value => {
  if (!form.cardholder || form.cardholder === currentUser.value?.name) form.cardholder = value
})

onMounted(() => dialog.value?.showModal())

function close() {
  dialog.value?.close()
}

function onDialogClose() {
  emit('close')
}

function autofillCard() {
  form.cardholder = form.name.trim() || currentUser.value?.name || 'Alex Morgan'
  form.cardNumber = '4242 4242 4242 4242'
  form.cardExpiry = '12/28'
  form.cardCvc = '123'
  form.paymentMethod = 'Card'
}

function formatCardNumber() {
  const digits = form.cardNumber.replace(/\D/g, '').slice(0, 19)
  form.cardNumber = digits.replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry() {
  const digits = form.cardExpiry.replace(/\D/g, '').slice(0, 4)
  form.cardExpiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function formatCvc() {
  form.cardCvc = form.cardCvc.replace(/\D/g, '').slice(0, 4)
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

function validCard() {
  const digits = form.cardNumber.replace(/\D/g, '')
  const expiryMatch = form.cardExpiry.match(/^(\d{2})\/(\d{2})$/)
  const expiryMonth = expiryMatch ? Number(expiryMatch[1]) : 0
  const expiryYear = expiryMatch ? 2000 + Number(expiryMatch[2]) : 0
  const now = new Date()
  const expiryIsPast = expiryMatch && (expiryYear < now.getFullYear()
    || (expiryYear === now.getFullYear() && expiryMonth < now.getMonth() + 1))
  return Boolean(form.cardholder.trim())
    && digits.length >= 13 && digits.length <= 19
    && expiryMatch && expiryMonth >= 1 && expiryMonth <= 12 && !expiryIsPast
    && form.cardCvc.length >= 3
}

async function submit() {
  error.value = ''
  let accountUser = currentUser.value

  if (!form.date || form.date < today) {
    error.value = 'Choose a departure date from today onward.'
    return
  }

  if (!accountUser) {
    error.value = 'Please log in or create an account before continuing to payment.'
    return
  }

  if (form.paymentMethod === 'Card' && !validCard()) {
    error.value = 'Please check the cardholder name, card number, expiration date, and CVC (or click Autofill Demo Card).'
    return
  }

  paying.value = true
  await new Promise(resolve => setTimeout(resolve, 800))

  const cardDigits = form.cardNumber.replace(/\D/g, '')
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
    paymentMethod: form.paymentMethod === 'Card' ? `Demo Card ending in ${cardDigits.slice(-4)}` : form.paymentMethod,
    paymentStatus: form.paymentMethod === 'Card'
      ? 'Demo payment approved'
      : form.paymentMethod === 'Digital Wallet' ? 'Digital wallet authorized' : 'Pay at agency'
  })

  paying.value = false
  dialog.value?.close()
  emit('booked', { booking })
}
</script>

<template>
  <dialog ref="dialog" class="trip-checkout-dialog" @close="onDialogClose">
    <form id="checkout-form" class="trip-checkout-form" @submit.prevent="submit">
      <header class="trip-checkout-header">
        <div>
          <div class="eyebrow">RESERVE YOUR PLACE</div>
          <h2>Complete your trip</h2>
          <p>{{ trip.title }} · {{ trip.destination }}, {{ trip.country }}</p>
        </div>
        <button class="room-checkout-close" type="button" aria-label="Close checkout" @click="close">×</button>
      </header>

      <div class="trip-checkout-layout">
        <div class="trip-checkout-fields">
          <div v-if="user" class="checkout-user-banner signed-in">
            <span class="badge-icon">✓</span>
            <div>
              <b>Signed in as {{ user.name }}</b>
              <small>{{ user.email }} · {{ availablePoints.toLocaleString() }} reward points</small>
            </div>
          </div>
          <div v-else class="checkout-user-banner guest">
            <div>
              <b>Log in or create an account to continue</b>
              <small>Already registered? <a :href="`login.html?next=${encodeURIComponent(`package.html?id=${trip.id}&date=${form.date}&adults=${form.adults}`)}`">Log in</a> or <a :href="`login.html?mode=register&next=${encodeURIComponent(`package.html?id=${trip.id}&date=${form.date}&adults=${form.adults}`)}`">create an account</a>.</small>
            </div>
          </div>

          <section class="checkout-form-group">
            <h3>Traveler details</h3>
            <div v-if="user" class="trip-form-grid">
              <label>Lead traveler<input v-model="form.name" required placeholder="First and last name"></label>
              <label>Email address<input v-model="form.email" type="email" required placeholder="you@example.com"></label>
              <label class="trip-form-wide">Phone number<input v-model="form.phone" type="tel" placeholder="+1 (555) 0144"></label>
            </div>
            <p v-else class="trip-login-note">Your traveler details will be filled in after you log in.</p>
          </section>

          <section class="checkout-form-group">
            <h3>Departure and group</h3>
            <div class="trip-form-grid">
              <label>Departure date
                <select v-model="form.date" required>
                  <option v-for="date in availableDates" :key="date" :value="date">{{ new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) }}</option>
                </select>
              </label>
              <label>Travelers
                <select v-model="form.adults">
                  <option v-for="count in Math.min(12, Number.parseInt(trip.groupSize, 10) || 12)" :key="count">{{ count }}</option>
                </select>
              </label>
            </div>
          </section>

          <section class="checkout-form-group">
            <h3>Payment details</h3>
            <label>Payment method
              <select v-model="form.paymentMethod">
                <option value="Card">Credit or debit card (Simulated)</option>
                <option value="Pay at agency">Pay at agency / On arrival</option>
                <option value="Digital Wallet">Digital Wallet / Mock 1-Click</option>
              </select>
            </label>
            <template v-if="showCardFields">
              <div class="demo-card-helper">
                <button type="button" class="button outline small" @click="autofillCard">Autofill Demo Card</button>
                <span class="card-hint">4242 •••• •••• 4242 · 12/28 · 123</span>
              </div>
              <div class="trip-form-grid">
                <label class="trip-form-wide">Name on card<input v-model="form.cardholder" autocomplete="cc-name" placeholder="Name on card"></label>
                <label class="trip-form-wide">Card number<input v-model="form.cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" maxlength="23" @input="formatCardNumber"></label>
                <label>Expiration date<input v-model="form.cardExpiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5" @input="formatExpiry"></label>
                <label>Security code<input v-model="form.cardCvc" type="password" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" @input="formatCvc"></label>
              </div>
            </template>
            <p class="payment-note">Demo checkout only. No real payment or bank details are processed.</p>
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
          <p class="account-message" aria-live="polite">{{ error }}</p>
          <button class="button trip-confirm-button" type="submit" :disabled="paying">
            {{ paying ? 'Authorizing simulated payment…' : 'Confirm booking · ' + money(totals.total) }}
          </button>
        </div>

        <aside class="trip-checkout-summary">
          <img :src="trip.coverImage" :alt="trip.destination" fetchpriority="high">
          <div class="trip-summary-content">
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
      </div>
    </form>
  </dialog>
</template>
