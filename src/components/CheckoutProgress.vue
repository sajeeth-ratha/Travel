<script setup>
const props = defineProps({ step: { type: Number, default: 1 } })
const emit = defineEmits(['change'])
const labels = ['Trip or stay', 'Guest details & payment', 'Confirmation']
</script>

<template>
  <nav class="checkout-progress" aria-label="Booking progress">
    <ol>
      <li v-for="(label, index) in labels" :key="label" :class="{ 'is-complete': index + 1 < step, 'is-current': index + 1 === step }">
        <button
          type="button"
          :disabled="index + 1 > step"
          :aria-current="index + 1 === step ? 'step' : undefined"
          @click="emit('change', index + 1)"
        >
          <span>{{ index + 1 < step ? '✓' : index + 1 }}</span>
          <span>{{ label }}</span>
        </button>
      </li>
    </ol>
  </nav>
</template>
