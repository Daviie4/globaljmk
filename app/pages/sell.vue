<script setup lang="ts">
const seller = reactive({ name: '', phone: '', make: '', model: '' })

function submitSellerRequest() {
  const message = [
    'Hello Global JMK Auto, I would like a valuation for my car.',
    `Name: ${seller.name}`,
    `Phone: ${seller.phone}`,
    `Vehicle: ${seller.make} ${seller.model}`,
  ].join('\n')
  window.open(
    `https://wa.me/254737579415?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer',
  )
}

useHead({
  title: 'Sell Your Car | Global JMK Auto Mombasa',
  meta: [{ name: 'description', content: 'Request a no-obligation vehicle valuation from Global JMK Auto in Mombasa.' }],
})
</script>

<template>
  <div>
    <section class="page-banner">
      <div class="page-banner-inner">
        <div class="eyebrow"><span class="eyebrow-line"></span> SELL OR TRADE IN</div>
        <h1>Ready for a change?</h1>
        <p>Tell us about your car and start a no-obligation valuation conversation.</p>
        <div class="breadcrumb"><NuxtLink to="/">Home</NuxtLink><span>/</span><strong>Sell your car</strong></div>
      </div>
    </section>

    <section class="sell-page">
      <div class="sell-page-copy">
        <span class="eyebrow"><span class="eyebrow-line"></span> A STRAIGHTFORWARD START</span>
        <h2>Let’s find a new home<br />for your <em>current car.</em></h2>
        <p>
          Share a few details with our Mombasa team. We’ll review your enquiry and help arrange
          the next step, including an inspection if it makes sense for you.
        </p>
        <div class="sell-steps">
          <div><span>01</span><p><strong>Tell us about it</strong><small>Share the make, model, year, and condition.</small></p></div>
          <div><span>02</span><p><strong>We’ll get in touch</strong><small>Our team will follow up to learn a little more.</small></p></div>
          <div><span>03</span><p><strong>Arrange a viewing</strong><small>If it’s a good fit, we’ll coordinate an inspection.</small></p></div>
        </div>
      </div>
      <form class="sell-form sell-page-form" @submit.prevent="submitSellerRequest">
        <h3>Request a valuation</h3>
        <p>Your enquiry opens in WhatsApp so our team can follow up.</p>
        <div class="sell-fields">
          <label><span>Your name</span><input v-model.trim="seller.name" autocomplete="name" required placeholder="Full name" /></label>
          <label><span>Phone number</span><input v-model.trim="seller.phone" autocomplete="tel" required type="tel" placeholder="07XX XXX XXX" /></label>
          <label><span>Vehicle make</span><input v-model.trim="seller.make" required placeholder="e.g. Toyota" /></label>
          <label><span>Model and year</span><input v-model.trim="seller.model" required placeholder="e.g. Prado, 2020" /></label>
        </div>
        <button class="button button-dark" type="submit">Continue on WhatsApp <span>↗</span></button>
        <small class="form-note">There’s no obligation to sell.</small>
      </form>
    </section>
  </div>
</template>
