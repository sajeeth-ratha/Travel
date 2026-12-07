<script setup>
import { computed, ref } from 'vue'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import RoomCheckout from '../components/RoomCheckout.vue'
import VoucherDialog from '../components/VoucherDialog.vue'
import { getRoomById } from '../lib/data.js'
import { savedIds, toggleSaved } from '../lib/store.js'
import { money } from '../lib/ui.js'

const params = new URLSearchParams(location.search)
const room = getRoomById(params.get('id'))

const photos = computed(() => (room?.gallery?.length ? room.gallery : [room?.coverImage]))
const saved = computed(() => (room ? savedIds.value.includes(room.id) : false))
const dateWindow = room && (room.availableFrom || room.availableTo)
  ? `Check-in dates: ${room.availableFrom || 'Any date'} to ${room.availableTo || 'Open'}.`
  : 'Choose the dates that suit you.'

const requestedDates = {
  checkIn: params.get('checkIn'),
  checkOut: params.get('checkOut'),
  guests: params.get('guests')
}

const checkoutOpen = ref(false)
const voucher = ref(null)

function toggleFavorite() {
  if (room) toggleSaved(room.id)
}

function booked(result) {
  checkoutOpen.value = false
  voucher.value = result
}

function finishVoucher() {
  window.location.href = 'panel.html#trips'
}
</script>

<template>
  <SiteHeader active="rooms" />
  <main class="wrap page">
    <div v-if="!room">
      <h1>Room not found</h1>
      <a href="rooms.html">Browse available rooms</a>
    </div>
    <div v-else>
      <a href="rooms.html" class="back">← All stays</a>
      <section class="room-detail-heading">
        <div>
          <div class="eyebrow">{{ room.type }} · {{ room.property }}</div>
          <h1>{{ room.name }}</h1>
          <div class="detail-meta">
            <span>⌖ {{ room.destination }}, {{ room.country }}</span>
            <span class="room-review-chip">★ {{ room.rating }} · {{ room.reviewCount }} guest reviews</span>
            <span>{{ room.guests }} guests · {{ room.beds }}</span>
          </div>
        </div>
      </section>
      <div class="room-hero-layout">
        <section class="detail-gallery room-gallery" :aria-label="`Photos of ${room.name}`">
          <div
            v-for="(photo, index) in photos.slice(0, 3)"
            :key="photo"
            class="gallery-photo"
            :class="{ 'gallery-main': index === 0 }"
          >
            <img
              :src="photo"
              :alt="`${room.name}, photo ${index + 1}`"
              :loading="index ? 'lazy' : undefined"
              :fetchpriority="index ? undefined : 'high'"
            >
          </div>
        </section>
        <aside class="room-booking-box">
          <div class="room-booking-rating"><span>★ {{ room.rating }}</span><small>{{ room.reviewCount }} guest reviews</small></div>
          <div class="room-price"><strong>{{ money(room.price) }}</strong><span> / night</span></div>
          <div class="room-booking-facts">
            <div><span class="room-fact-icon">⌂</span><span><b>{{ room.type }}</b><small>{{ room.property }}</small></span></div>
            <div><span class="room-fact-icon">♙</span><span><b>Up to {{ room.guests }} guests</b><small>{{ room.beds }}</small></span></div>
            <div><span class="room-fact-icon">⌖</span><span><b>{{ room.destination }}</b><small>{{ room.country }}</small></span></div>
          </div>
          <p class="room-date-window">{{ dateWindow }}</p>
          <button class="button" @click="checkoutOpen = true">Choose dates <span>→</span></button>
          <button class="button outline" type="button" @click="toggleFavorite">{{ saved ? '♥ Saved to wishlist' : '♡ Save this stay' }}</button>
          <small class="room-booking-note">Book this room on its own. Demo payment options appear at checkout.</small>
        </aside>
      </div>
      <div class="room-detail-grid">
        <section class="room-description">
          <div class="eyebrow">A PLACE TO SETTLE IN</div>
          <h2>Make yourself at home</h2>
          <p>{{ room.description }}</p>
          <div class="room-amenities-heading"><div><div class="eyebrow">COMFORTS &amp; DETAILS</div><h3>What this stay includes</h3></div><span>{{ room.amenities.length }} amenities</span></div>
          <div class="room-amenities"><span v-for="item in room.amenities" :key="item"><i>✓</i>{{ item }}</span></div>
        </section>
      </div>
      <div id="room-checkout-slot">
        <RoomCheckout
          v-if="checkoutOpen"
          :room="room"
          :requested-dates="requestedDates"
          @booked="booked"
          @close="checkoutOpen = false"
        />
      </div>
    </div>
  </main>
  <SiteFooter />

  <VoucherDialog
    v-if="voucher"
    :booking="voucher.booking"
    :is-new-account="voucher.isNewAccount"
    @done="finishVoucher"
  />
</template>
