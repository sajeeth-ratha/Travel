<script setup>
const props = defineProps({
  modelValue: { type: String, required: true }
})

const emit = defineEmits(['update:modelValue'])

const options = [
  {
    value: 'Demo card',
    title: 'Credit or debit card',
    description: 'Use the sample card details below to record a simulated payment.'
  },
  {
    value: 'Pay at agency',
    title: 'Pay at agency',
    description: 'Save the booking now and pay later. Payment will be pending.'
  }
]
</script>

<template>
  <fieldset class="payment-options">
    <legend class="sr-only">Choose how to pay</legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="payment-option"
      :class="{ selected: props.modelValue === option.value }"
    >
      <input
        type="radio"
        name="payment-option"
        :value="option.value"
        :checked="props.modelValue === option.value"
        @change="emit('update:modelValue', option.value)"
      >
      <span class="payment-option-copy">
        <b>{{ option.title }}</b>
        <small>{{ option.description }}</small>
      </span>
    </label>
    <div v-if="props.modelValue === 'Demo card'" class="demo-card-panel">
      <div class="demo-card-heading">
        <b>Demo card details</b>
        <span>DEMO ONLY</span>
      </div>
      <div class="demo-card-fields">
        <label class="demo-card-wide">Cardholder name<input value="Wanderlust Demo" readonly></label>
        <label class="demo-card-wide">Card number<input value="4242 4242 4242 4242" readonly></label>
        <label>Expiry date<input value="12/28" readonly></label>
        <label>Security code<input value="123" readonly></label>
      </div>
      <small>These example values are not connected to a bank. Do not enter real card details.</small>
    </div>
  </fieldset>
</template>
