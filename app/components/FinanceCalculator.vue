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
const whatsappHref = computed(() =>
  useWhatsAppUrl(
    [
      'Hello Global JMK Auto, I would like to ask about vehicle financing.',
      `Vehicle price: KES ${formatPrice(Number(finance.price) || 0)}`,
      `Deposit: KES ${formatPrice(Number(finance.deposit) || 0)}`,
      `Loan period: ${finance.months} months`,
      `Estimated payment: KES ${formatPrice(monthlyPayment.value)} / month`,
    ].join('\n'),
  ),
)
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
      :href="whatsappHref"
      target="_blank"
      rel="noopener noreferrer"
    >
      Ask our team about financing <span>→</span>
    </a>
  </div>
</template>
