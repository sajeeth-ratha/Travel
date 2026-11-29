<script setup>
import { computed, ref, watch } from 'vue'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import TripCard from '../components/TripCard.vue'
import { getPackages } from '../lib/data.js'
import { savedIds, toggleSaved } from '../lib/store.js'

const trips = getPackages()
const params = new URLSearchParams(location.search)
const search = ref(params.get('q') || '')
const country = ref(params.get('country') || '')
const region = ref(params.get('region') || '')
const category = ref(params.get('category') || '')
const maxPrice = ref(Number(params.get('maxPrice')) || Math.max(...trips.map(trip => Number(trip.price) || 0)))
const minDuration = ref(Number(params.get('minDuration')) || 1)
const topRated = ref(params.get('rating') === '4.5')
const sort = ref(params.get('sort') || 'recommended')

const regions = [...new Set(trips.map(trip => trip.continent).filter(Boolean))].sort()
const categories = [...new Set(trips.map(trip => trip.category).filter(Boolean))].sort()
// Intl data supplies a searchable list of more than 100 country and territory choices.
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
const excludedRegions = new Set([
  'Canary Islands', 'Ceuta & Melilla', 'Diego Garcia', 'Eurozone', 'European Union',
  'Outlying Oceania', 'Pseudo-Accents', 'Pseudo-Bidi', 'United Nations', 'Unknown Region'
])
const countryChoices = [...new Set(Array.from({ length: 26 * 26 }, (_, index) => {
  const code = String.fromCharCode(65 + Math.floor(index / 26), 65 + (index % 26))
  const name = regionNames.of(code)
  return name !== code ? name : ''
}).filter(name => name && !excludedRegions.has(name)))].sort((a, b) => a.localeCompare(b))
const highestPrice = Math.max(...trips.map(trip => Number(trip.price) || 0))
const longestTrip = Math.max(...trips.map(trip => Number(trip.duration) || 0))

const matches = computed(() => {
  const term = search.value.toLowerCase()
  const result = trips.filter(trip => {
    const text = `${trip.title} ${trip.destination} ${trip.country} ${trip.category} ${trip.continent}`.toLowerCase()
    return text.includes(term)
      && (!region.value || trip.continent === region.value)
      && (!country.value || trip.country.toLowerCase() === country.value.toLowerCase())
      && (!category.value || trip.category === category.value)
      && Number(trip.price || 0) <= maxPrice.value
      && Number(trip.duration || 0) >= minDuration.value
      && (!topRated.value || Number(trip.rating || 0) >= 4.5)
  })

  if (sort.value === 'price-low') result.sort((a, b) => a.price - b.price)
  if (sort.value === 'price-high') result.sort((a, b) => b.price - a.price)
  if (sort.value === 'duration') result.sort((a, b) => a.duration - b.duration)
  if (sort.value === 'rating') result.sort((a, b) => b.rating - a.rating)
  return result
})

function updateFilters() {
  const next = new URLSearchParams()
  if (search.value.trim()) next.set('q', search.value.trim())
  if (country.value) next.set('country', country.value)
  if (region.value) next.set('region', region.value)
  if (category.value) next.set('category', category.value)
  if (maxPrice.value < highestPrice) next.set('maxPrice', String(maxPrice.value))
  if (minDuration.value > 1) next.set('minDuration', String(minDuration.value))
  if (topRated.value) next.set('rating', '4.5')
  if (sort.value !== 'recommended') next.set('sort', sort.value)
  history.replaceState(null, '', `packages.html${next.size ? `?${next}` : ''}`)
}

function clearFilters() {
  search.value = ''
  country.value = ''
  region.value = ''
  category.value = ''
  maxPrice.value = highestPrice
  minDuration.value = 1
  topRated.value = false
  sort.value = 'recommended'
  updateFilters()
}

watch([search, region, category, maxPrice, minDuration, topRated, sort], updateFilters)

function wish(id) {
  toggleSaved(id)
}
</script>

<template>
  <SiteHeader active="packages" />
  <main class="package-catalog">
    <section class="package-catalog-hero">
      <div class="package-catalog-copy">
        <div class="eyebrow light">CURATED JOURNEYS · OPEN THE WORLD</div>
        <h1>Find your next trip</h1>
        <p>Thoughtful trips to remarkable places, made easier to explore.</p>
      </div>
      <label class="package-search-box">
        <span class="material-symbols-outlined" aria-hidden="true">search</span>
        <span class="sr-only">Search trips</span>
        <input v-model="search" type="search" placeholder="Search a place or travel style">
        <span>{{ matches.length }} {{ matches.length === 1 ? 'trip' : 'trips' }}</span>
      </label>
    </section>
    <section class="package-catalog-content">
      <div class="package-catalog-heading">
        <div>
          <div class="eyebrow">THE WANDERLUST COLLECTION</div>
          <h2>Journeys worth remembering</h2>
        </div>
        <label class="package-sort-control">Sort by
          <select v-model="sort">
            <option value="recommended">Recommended</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="duration">Shortest trip</option>
            <option value="rating">Guest rating</option>
          </select>
        </label>
      </div>
      <div class="package-results-layout">
        <aside class="package-filters" aria-label="Filter trips">
          <div class="package-filter-top">
            <div><b>Filter trips</b><span>{{ matches.length }} available</span></div>
            <button type="button" @click="clearFilters">Reset</button>
          </div>
          <section class="package-filter-section package-country-section">
            <h3>Country or territory</h3>
            <select v-model="country" aria-label="Choose a country or territory">
              <option value="">Anywhere</option>
              <option v-for="place in countryChoices" :key="place" :value="place">{{ place }}</option>
            </select>
            <small>Choose from {{ countryChoices.length }} destinations</small>
          </section>
          <section class="package-filter-section">
            <h3>Destination or region</h3>
            <label v-for="place in regions" :key="place" class="package-filter-option">
              <input v-model="region" type="radio" name="trip-region" :value="place">
              <span>{{ place }}</span>
              <small>{{ trips.filter(trip => trip.continent === place).length }}</small>
            </label>
            <label class="package-filter-option">
              <input v-model="region" type="radio" name="trip-region" value="">
              <span>All regions</span>
            </label>
          </section>
          <section class="package-filter-section">
            <h3>Travel style</h3>
            <label v-for="style in categories" :key="style" class="package-filter-option">
              <input v-model="category" type="radio" name="trip-style" :value="style">
              <span>{{ style }}</span>
              <small>{{ trips.filter(trip => trip.category === style).length }}</small>
            </label>
            <label class="package-filter-option">
              <input v-model="category" type="radio" name="trip-style" value="">
              <span>All styles</span>
            </label>
          </section>
          <section class="package-filter-section">
            <h3>Maximum price per person</h3>
            <div class="package-range-values"><span>$0</span><b>{{ new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(maxPrice) }}</b></div>
            <input v-model.number="maxPrice" class="package-range" type="range" min="0" :max="highestPrice" step="50">
          </section>
          <section class="package-filter-section">
            <h3>Trip length</h3>
            <div class="package-range-values"><span>At least</span><b>{{ minDuration }} days</b></div>
            <input v-model.number="minDuration" class="package-range" type="range" min="1" :max="longestTrip" step="1">
            <label class="package-filter-option package-rating-option"><input v-model="topRated" type="checkbox"><span>Top rated: 4.5+</span></label>
          </section>
          <a class="package-open-source-photo" href="https://commons.wikimedia.org/wiki/File:Cinque_Terre_Italy.jpg" target="_blank" rel="noreferrer">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Cinque_Terre_Italy.jpg/960px-Cinque_Terre_Italy.jpg" alt="Cinque Terre coastal villages in Italy" loading="lazy">
            <span>Travel inspiration</span>
            <small>Cinque Terre, Italy · Salwa Farwaneh · Wikimedia Commons · CC0</small>
          </a>
        </aside>

        <div class="cards package-cards">
        <TripCard
          v-for="trip in matches"
          :key="trip.id"
          :trip="trip"
          :saved="savedIds.includes(trip.id)"
          @wish="wish(trip.id)"
        />
          <div v-if="!matches.length" class="package-empty-results">
            <b>No trips match these filters.</b>
            <span>Try a different region or travel style.</span>
            <button type="button" @click="clearFilters">Clear filters</button>
          </div>
        </div>
      </div>
    </section>
  </main>
  <SiteFooter />
</template>
