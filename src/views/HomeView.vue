<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import TripCard from '../components/TripCard.vue'
import { getPackages } from '../lib/data.js'
import { savedIds, toggleSaved } from '../lib/store.js'
import { localDate } from '../lib/ui.js'

const slides = [
  {
    image: '/images/travel/photo-1506744038136-46273834b3fb.jpg',
    alt: 'A calm river beneath the mountains at sunset',
    kicker: 'OPEN LANDSCAPES · YOSEMITE',
    lines: ['Take the long', 'way outdoors.'],
    text: 'Follow the river through a wide valley, with mountain air and room to slow down.',
    cardImage: '/images/travel/photo-1464822759023-fed622ff2c3b.jpg',
    cardTitle: 'A stay near the mountains',
    cardNote: '5 days · Nature & trails',
    linkText: 'Explore the outdoors',
    query: 'Yosemite'
  },
  {
    image: '/images/travel/photo-1516483638261-f4dbaf036963.jpg',
    alt: 'Colourful homes on the Italian coast',
    kicker: 'A SLOWER KIND OF ESCAPE · ITALY',
    lines: ['Find your place', 'in the sun.'],
    text: 'Coastal villages, long lunches and views worth taking the longer way for.',
    cardImage: '/images/travel/photo-1523906834658-6e24ef2386f9.jpg',
    cardTitle: 'The Italian Riviera',
    cardNote: '7 days · Small group',
    linkText: 'Explore the coast',
    query: 'Italy'
  },
  {
    image: '/images/travel/photo-1493976040374-85c8e12f0c0e.jpg',
    alt: 'Traditional street in Kyoto, Japan',
    kicker: 'CULTURE, AT YOUR OWN PACE · JAPAN',
    lines: ['Take the scenic', 'way through Kyoto.'],
    text: 'Quiet temple paths, small tea houses and a city that rewards curiosity.',
    cardImage: '/images/travel/photo-1493976040374-85c8e12f0c0e.jpg',
    cardTitle: 'Kyoto in bloom',
    cardNote: '9 days · Culture',
    linkText: 'Discover Kyoto',
    query: 'Kyoto'
  },
  {
    image: '/images/travel/photo-1507525428034-b723cf961d3e.jpg',
    alt: 'Turquoise water beside a tropical beach',
    kicker: 'A LITTLE MORE BLUE · THE ISLANDS',
    lines: ['Let the days', 'open up.'],
    text: 'Warm water, open skies and room to make the trip your own.',
    cardImage: '/images/travel/photo-1533105079780-92b9be482077.jpg',
    cardTitle: 'Island days await',
    cardNote: '7 days · By the sea',
    linkText: 'See island trips',
    query: 'Beach'
  }
]

const categories = [
  { name: 'Beach & Island', note: 'Salt air and slow days', icon: 'beach_access' },
  { name: 'Cultural', note: 'History, food, and local life', icon: 'museum' },
  { name: 'Adventure & Nature', note: 'Fresh air and open trails', icon: 'hiking' },
  { name: 'Safari & Wildlife', note: 'Closer to the wild', icon: 'pets' },
  { name: 'Luxury Escapes', note: 'A little extra comfort', icon: 'hotel' }
]

const regionIcons = { Europe: 'location_city', Asia: 'temple_buddhist', Africa: 'pets', Americas: 'landscape', Oceania: 'sailing' }

const trips = getPackages()
const featured = trips.filter(trip => trip.featured).slice(0, 3)

const categoryOptions = computed(() => categories.map(style => ({
  ...style,
  count: trips.filter(trip => trip.category === style.name).length,
  image: trips.find(trip => trip.category === style.name)?.coverImage || ''
})))

const regions = computed(() => [...new Set(trips.map(trip => trip.continent))].map(region => ({
  name: region,
  icon: regionIcons[region] || 'public',
  count: trips.filter(trip => trip.continent === region).length,
  image: trips.find(trip => trip.continent === region)?.coverImage || ''
})))

const destinations = trips.slice(0, 4)

const currentSlide = ref(0)
const paused = ref(false)
const destination = ref('')
const checkIn = ref('')
const checkOut = ref('')
const guestCount = ref('2')
const today = localDate(new Date())
let slideTimer = null

function showSlide(index) {
  currentSlide.value = (index + slides.length) % slides.length
}

function playSlides() {
  clearInterval(slideTimer)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!paused.value && !reduceMotion) {
    slideTimer = setInterval(() => showSlide(currentSlide.value + 1), 6500)
  }
}

function goTo(index) {
  showSlide(index)
  playSlides()
}

function pause() {
  paused.value = true
  clearInterval(slideTimer)
}

function resume() {
  paused.value = false
  playSlides()
}

function searchStays() {
  const params = new URLSearchParams()
  if (destination.value.trim()) params.set('q', destination.value.trim())
  if (checkIn.value) params.set('checkIn', checkIn.value)
  if (checkOut.value) params.set('checkOut', checkOut.value)
  params.set('guests', guestCount.value)
  window.location.href = `rooms.html?${params.toString()}`
}

function updateCheckoutDate() {
  if (!checkIn.value || (checkOut.value && checkOut.value > checkIn.value)) return
  const nextDay = new Date(`${checkIn.value}T12:00:00`)
  nextDay.setDate(nextDay.getDate() + 1)
  checkOut.value = localDate(nextDay)
}

function toggleFavorite(id) {
  toggleSaved(id)
}

onMounted(() => {
  playSlides()
})

onBeforeUnmount(() => {
  clearInterval(slideTimer)
})
</script>

<template>
  <SiteHeader active="home" />
  <main>
    <section class="home-carousel" aria-label="Featured destinations" @mouseenter="pause" @mouseleave="resume">
      <div class="hero-side-note hero-side-note-left" aria-hidden="true">
        <span>WANDERLUST JOURNEYS</span>
        <i></i>
      </div>
      <article
        v-for="(slide, index) in slides"
        :key="slide.alt"
        class="hero-slide"
        :class="{ active: index === currentSlide }"
        :aria-hidden="index === currentSlide ? 'false' : 'true'"
      >
        <img :src="slide.image" :alt="slide.alt">
        <div class="slide-shade"></div>
        <div class="slide-copy">
          <span class="slide-kicker">{{ slide.kicker }}</span>
          <h1>{{ slide.lines[0] }}<br>{{ slide.lines[1] }}</h1>
          <p>{{ slide.text }}</p>
          <a class="button gold" :href="`packages.html?q=${encodeURIComponent(slide.query)}`">
            {{ slide.linkText }} <span>↗</span>
          </a>
        </div>
        <aside class="hero-postcard" aria-label="Featured journey">
          <img :src="slide.cardImage" :alt="slide.cardTitle" loading="lazy">
          <div class="postcard-body">
            <span class="postcard-label"><i></i> A JOURNEY TO REMEMBER</span>
            <h2>{{ slide.cardTitle }}</h2>
            <div class="postcard-footer"><span>{{ slide.cardNote }}</span><span aria-hidden="true">↗</span></div>
          </div>
        </aside>
      </article>
      <button class="slide-arrow previous" aria-label="Previous slide" @click="goTo(currentSlide - 1)">←</button>
      <button class="slide-arrow next" aria-label="Next slide" @click="goTo(currentSlide + 1)">→</button>
      <div class="hero-side-note hero-side-note-right" aria-hidden="true">
        <i></i>
        <span>TAKE THE SCENIC WAY</span>
      </div>
      <div class="slide-footer">
        <span>0{{ currentSlide + 1 }} / 0{{ slides.length }}</span>
        <div class="slide-dots" aria-label="Choose a slide">
          <button
            v-for="(slide, index) in slides"
            :key="slide.alt"
            :class="{ active: index === currentSlide }"
            :aria-label="`Show slide ${index + 1}`"
            @click="goTo(index)"
          ></button>
        </div>
      </div>
    </section>

    <section class="home-search-wrap">
      <div class="search-box">
        <div class="search-heading">
          <div>
            <div class="eyebrow">START PLANNING YOUR GETAWAY</div>
            <h2>Find your next trip</h2>
          </div>
          <span>Tell us where and when you’d like to go.</span>
        </div>
        <form class="search-fields" @submit.prevent="searchStays">
          <label>Destination
            <input v-model="destination" placeholder="City, country, or experience">
          </label>
          <label>Start date<input v-model="checkIn" type="date" :min="today" @change="updateCheckoutDate"></label>
          <label>End date<input v-model="checkOut" type="date" :min="checkIn || today"></label>
          <label>Guests
            <select v-model="guestCount"><option value="1">1 guest</option><option value="2">2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option><option value="5">5 guests</option><option value="6">6+ guests</option></select>
          </label>
          <button class="button" type="submit">Search stays <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </section>

    <section class="home-trust-strip wrap" aria-label="Ways to plan your trip">
      <div class="home-trust-item">
        <span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>
        <div><strong>Choose your dates</strong><small>See trip departures before booking.</small></div>
      </div>
      <div class="home-trust-item">
        <span class="material-symbols-outlined" aria-hidden="true">bed</span>
        <div><strong>Book a trip or a stay</strong><small>Pick a package or book a room on its own.</small></div>
      </div>
      <div class="home-trust-item">
        <span class="material-symbols-outlined" aria-hidden="true">luggage</span>
        <div><strong>Keep it together</strong><small>Find bookings and saved places in your account.</small></div>
      </div>
    </section>

    <section class="standalone-stay-link wrap">
      <div>
        <div class="eyebrow">JUST LOOKING FOR A PLACE TO STAY?</div>
        <h2>Book a room by itself.</h2>
        <p>Choose a hotel room or villa, pick your dates, and book without adding a travel package.</p>
      </div>
      <a class="button" href="rooms.html">Explore rooms <span>→</span></a>
    </section>

    <section class="wrap home-discovery">
      <div class="section-heading discovery-heading">
        <div>
          <div class="eyebrow">FIND A TRIP THAT FEELS LIKE YOU</div>
          <h2>What kind of getaway are you dreaming of?</h2>
          <p>Browse by the experience you want, then explore the places that bring it to life.</p>
        </div>
      </div>
      <div class="category-options">
        <a
          v-for="option in categoryOptions"
          :key="option.name"
          class="category-option"
          :href="`packages.html?q=${encodeURIComponent(option.name)}`"
        >
          <img :src="option.image" :alt="`${option.name} travel idea`" loading="lazy">
          <span class="category-shade"></span>
          <span class="material-symbols-outlined option-icon" aria-hidden="true">{{ option.icon }}</span>
          <span class="option-copy"><b>{{ option.name }}</b><small>{{ option.note }}</small></span>
          <span class="option-count">{{ option.count }} {{ option.count === 1 ? 'trip' : 'trips' }} <span>↗</span></span>
        </a>
      </div>
      <div class="discovery-divider"></div>
      <div class="region-heading">
        <div>
          <div class="eyebrow">GO A LITTLE FURTHER</div>
          <h3>Explore by region</h3>
        </div>
        <a href="packages.html">All destinations →</a>
      </div>
      <div class="region-options">
        <a
          v-for="region in regions"
          :key="region.name"
          class="region-option"
          :href="`packages.html?q=${encodeURIComponent(region.name)}`"
        >
          <img :src="region.image" alt="" loading="lazy">
          <span class="region-shade"></span>
          <span class="material-symbols-outlined region-symbol" aria-hidden="true">{{ region.icon }}</span>
          <span class="region-copy"><b>{{ region.name }}</b><small>{{ region.count }} {{ region.count === 1 ? 'journey' : 'journeys' }}</small></span>
          <span class="region-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
      <div class="popular-heading">
        <div>
          <div class="eyebrow">TRAVELER FAVORITES</div>
          <h3>Popular places</h3>
        </div>
      </div>
      <p class="home-section-note">A few places to spark your imagination. Open any destination to see its itinerary, included experiences, and available dates.</p>
      <div class="destination-options">
        <a
          v-for="trip in destinations"
          :key="trip.id"
          class="destination-option"
          :style="{ '--destination-image': `url('${trip.coverImage}')` }"
          :href="`package.html?id=${trip.id}`"
        >
          <span>{{ trip.country }}</span>
          <b>{{ trip.destination }}</b>
          <small>Explore journey ↗</small>
        </a>
      </div>
    </section>

    <section class="wrap home-featured">
      <div class="section-heading">
        <div>
          <div class="eyebrow">TRIPS WORTH LOOKING FORWARD TO</div>
          <h2>Handpicked journeys</h2>
          <p class="home-section-note">Small-group itineraries with stays, local experiences, and the practical details brought together.</p>
        </div>
        <a href="packages.html">See all trips →</a>
      </div>
      <div class="cards">
        <TripCard
          v-for="trip in featured"
          :key="trip.id"
          :trip="trip"
          :saved="savedIds.includes(trip.id)"
          @toggle-wishlist="toggleFavorite(trip.id)"
        />
      </div>
      <section class="discount-banner" aria-labelledby="discount-title">
        <img class="discount-photo" src="/images/travel/photo-1571896349842-33c89424de2d.jpg" alt="A sunny resort pool surrounded by palm trees" loading="lazy">
        <div class="discount-copy">
          <div class="eyebrow">A LITTLE SOMETHING FOR YOUR NEXT TRIP</div>
          <h2 id="discount-title">Make your next getaway a little sweeter.</h2>
          <p>Save 10% on an eligible package when you enter the code at checkout.</p>
          <div class="discount-code"><span>WELCOME10</span><small>Enter this code at checkout</small></div>
          <a class="button" href="packages.html">Browse trips <span>→</span></a>
        </div>
        <div class="discount-stamp" aria-label="10 percent off"><b>10%</b><span>OFF</span></div>
      </section>
      <section class="about">
        <div>
          <div class="eyebrow">TRAVEL WITH EASE</div>
          <h2>Your trip, thoughtfully planned.</h2>
        </div>
          <p>Compare package details before you book, keep your reservations together, and come back to your saved places whenever you need a little inspiration. This demo site does not process real payments.</p>
      </section>
      <section class="home-story">
        <img src="/images/travel/photo-1470770841072-f978cf4d019e.jpg" alt="A wooden cabin beside a clear alpine lake" loading="lazy">
        <div class="story-copy">
          <div class="eyebrow">A BETTER WAY TO GET AWAY</div>
          <h2>Good trips leave room for a little surprise.</h2>
          <p>We bring the stays, local highlights, and practical details together, so you can spend less time planning and more time looking forward to the journey.</p>
          <a href="packages.html" class="story-link">Find a trip that fits you <span>→</span></a>
        </div>
      </section>
    </section>
  </main>
  <SiteFooter />
</template>
