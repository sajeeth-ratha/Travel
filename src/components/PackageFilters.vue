<script setup>
const props = defineProps({
  modelValue: { type: Object, required: true },
  regions: { type: Array, required: true },
  categories: { type: Array, required: true },
  trips: { type: Array, required: true },
  countryChoices: { type: Array, required: true },
  maxPrice: { type: Number, required: true },
  highestPrice: { type: Number, required: true },
  minDuration: { type: Number, required: true },
  longestTrip: { type: Number, required: true },
  resultCount: { type: Number, required: true }
})

const emit = defineEmits(['update:modelValue', 'reset'])

// v-model keeps the parent page's filter values in sync with this sidebar.
function updateFilter(name, value) {
  emit('update:modelValue', { ...props.modelValue, [name]: value })
}
</script>

<template>
  <aside class="package-filters" aria-label="Filter trips">
    <div class="package-filter-top">
      <div><b>Filter trips</b><span>{{ resultCount }} available</span></div>
      <button type="button" @click="emit('reset')">Reset</button>
    </div>
    <section class="package-filter-section package-country-section">
      <h3>Country or territory</h3>
      <select :value="modelValue.country" aria-label="Choose a country or territory" @change="updateFilter('country', $event.target.value)">
        <option value="">Anywhere</option>
        <option v-for="place in countryChoices" :key="place" :value="place">{{ place }}</option>
      </select>
      <small>Choose from {{ countryChoices.length }} destinations</small>
    </section>
    <section class="package-filter-section">
      <h3>Destination or region</h3>
      <label v-for="place in regions" :key="place" class="package-filter-option">
        <input :checked="modelValue.region === place" type="radio" name="trip-region" :value="place" @change="updateFilter('region', place)">
        <span>{{ place }}</span>
        <small>{{ trips.filter(trip => trip.continent === place).length }}</small>
      </label>
      <label class="package-filter-option">
        <input :checked="!modelValue.region" type="radio" name="trip-region" value="" @change="updateFilter('region', '')">
        <span>All regions</span>
      </label>
    </section>
    <section class="package-filter-section">
      <h3>Travel style</h3>
      <label v-for="style in categories" :key="style" class="package-filter-option">
        <input :checked="modelValue.category === style" type="radio" name="trip-style" :value="style" @change="updateFilter('category', style)">
        <span>{{ style }}</span>
        <small>{{ trips.filter(trip => trip.category === style).length }}</small>
      </label>
      <label class="package-filter-option">
        <input :checked="!modelValue.category" type="radio" name="trip-style" value="" @change="updateFilter('category', '')">
        <span>All styles</span>
      </label>
    </section>
    <section class="package-filter-section">
      <h3>Maximum price per person</h3>
      <div class="package-range-values"><span>$0</span><b>{{ new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(maxPrice) }}</b></div>
      <input :value="maxPrice" class="package-range" type="range" min="0" :max="highestPrice" step="50" @input="updateFilter('maxPrice', Number($event.target.value))">
    </section>
    <section class="package-filter-section">
      <h3>Trip length</h3>
      <div class="package-range-values"><span>At least</span><b>{{ minDuration }} days</b></div>
      <input :value="minDuration" class="package-range" type="range" min="1" :max="longestTrip" step="1" @input="updateFilter('minDuration', Number($event.target.value))">
      <label class="package-filter-option package-rating-option">
        <input :checked="modelValue.topRated" type="checkbox" @change="updateFilter('topRated', $event.target.checked)">
        <span>Top rated: 4.5+</span>
      </label>
    </section>
    <div class="package-open-source-photo">
      <img src="/images/travel/photo-1516426122078-c23e76319801.jpg" alt="Elephants on the Serengeti plains in Tanzania" loading="lazy">
      <span>Travel inspiration</span>
      <small>Serengeti, Tanzania · Safari trip photo</small>
    </div>
  </aside>
</template>
