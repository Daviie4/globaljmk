<script setup lang="ts">
useHead({
  title: 'Vehicle Financing Options | Global JMK Auto',
  meta: [{ name: 'description', content: 'Estimate an indicative monthly vehicle payment and contact Global JMK Auto about financing options in Mombasa.' }],
})
</script>

<template>
  <div>
    <section class="page-banner">
      <div class="page-banner-inner">
        <div class="eyebrow"><span class="eyebrow-line"></span> FINANCING OPTIONS</div>
        <h1>Flexible ways to own your next vehicle.</h1>
        <p>Explore an indicative estimate, then talk to our team about possible next steps.</p>
        <div class="breadcrumb"><NuxtLink to="/">Home</NuxtLink><span>/</span><strong>Financing</strong></div>
      </div>
    </section>

    <section class="financing-page">
      <div class="financing-intro">
        <div class="financing-benefits">
          <article><span>01</span><h2>Explore your options</h2><p>We can help you explore financing through financial institutions that may suit your purchase.</p></article>
          <article><span>02</span><h2>Choose a tenure</h2><p>Compare sample repayment periods from 12 to 60 months against an estimated monthly budget.</p></article>
          <article><span>03</span><h2>Talk it through</h2><p>Our team can explain the process. Final terms and approval are determined by the lender.</p></article>
        </div>
      </div>
      <div class="financing-calculator-wrap">
        <div>
          <span class="eyebrow"><span class="eyebrow-line"></span> PLAN AHEAD</span>
          <h2>Get an estimate.</h2>
          <p>Adjust the vehicle price, deposit, and loan period to see an indicative payment.</p>
          <small>Estimate uses a sample 13% annual interest rate and is for illustration only.</small>
        </div>
        <FinanceCalculator />
      </div>
      <div class="financing-note">
        <strong>Looking at a specific car?</strong>
        <span>Explore the inventory and contact us about a vehicle that interests you.</span>
        <NuxtLink class="button button-dark" to="/inventory">Browse available cars <span>↗</span></NuxtLink>
      </div>
    </section>
  </div>
</template>
