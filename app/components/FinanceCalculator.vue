<script setup lang="ts">
const props = withDefaults(defineProps<{ initialPrice?: number }>(), {
  initialPrice: 6000000,
})

const finance = reactive({
  price: props.initialPrice,
  deposit: Math.round(props.initialPrice * 0.2),
  months: 36,
})

watch(
  () => props.initialPrice,
  (price) => {
    finance.price = price
    finance.deposit = Math.round(price * 0.2)
  },
)

const monthlyPayment = computed(() => {
  const principal = Math.max(Number(finance.price) - Number(finance.deposit), 0)
  const monthlyRate = 0.13 / 12
  if (!principal || !finance.months) return 0
  return Math.round((principal * monthlyRate) / (1 - (1 + monthlyRate) ** -finance.months))
})

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-KE').format(price)
}
</script>

<template>
  <div class="finance-calculator">
    <div class="calculator-heading">
      <span>MONTHLY PAYMENT ESTIMATE</span>
      <small>13% p.a. indicative</small>
    </div>
    <label>
      <span>Vehicle price (KES)</span>
      <input v-model.number="finance.price" type="number" min="0" inputmode="numeric" />
    </label>
    <label>
      <span>Your deposit (KES)</span>
      <input v-model.number="finance.deposit" type="number" min="0" inputmode="numeric" />
    </label>
    <label>
      <span>Loan period</span>
      <select v-model.number="finance.months">
        <option :value="12">12 months</option>
        <option :value="24">24 months</option>
        <option :value="36">36 months</option>
        <option :value="48">48 months</option>
        <option :value="60">60 months</option>
      </select>
    </label>
    <div class="calculator-result">
      <small>ESTIMATED MONTHLY PAYMENT</small>
      <strong>KES {{ formatPrice(monthlyPayment) }}<span> / month</span></strong>
    </div>
    <a
      class="calculator-link"
      href="https://wa.me/254737579415?text=Hello%20Global%20JMK%20Auto%2C%20I%20would%20like%20to%20ask%20about%20vehicle%20financing."
      target="_blank"
      rel="noopener noreferrer"
    >
      Ask our team about financing <span>→</span>
    </a>
  </div>
</template>
