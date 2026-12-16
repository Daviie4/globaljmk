<script setup lang="ts">
useHead({
  title: 'About Global JMK Auto | Mombasa',
  meta: [{ name: 'description', content: 'Get to know Global JMK Auto, a Mombasa dealership focused on a clear, personal car-buying experience.' }],
})
</script>

<template>
  <div>
    <section class="page-banner">
      <div class="page-banner-inner">
        <div class="eyebrow"><span class="eyebrow-line"></span> ABOUT GLOBAL JMK AUTO</div>
        <h1>A dealership built around trust, not pressure.</h1>
        <p>Local knowledge, good vehicles, and straightforward support from the first hello.</p>
        <div class="breadcrumb"><NuxtLink to="/">Home</NuxtLink><span>/</span><strong>About us</strong></div>
      </div>
    </section>

    <section class="about-story">
      <div class="about-story-image">
        <img
          src="https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=85"
          alt="A vehicle ready for a new owner"
          loading="lazy"
        />
      </div>
      <div class="about-story-copy">
        <span class="eyebrow"><span class="eyebrow-line"></span> ROOTED IN MOMBASA</span>
        <h2>Cars are personal.<br />So is the way<br />we help you find one.</h2>
        <p>
          Global JMK Auto is based in Ganjoni, Mombasa, sourcing and preparing new and used
          vehicles for customers across the coast and beyond. We believe the experience should
          feel clear, considered, and centred on what works for you.
        </p>
        <p>
          Whether you already know the model you want or are still weighing up your options,
          our team is here to answer questions and help you take the next step with confidence.
        </p>
        <NuxtLink class="button button-dark" to="/inventory">Browse our cars <span>↗</span></NuxtLink>
      </div>
    </section>

    <section class="about-values">
      <div class="about-section-heading">
        <span class="eyebrow"><span class="eyebrow-line"></span> WHAT MATTERS TO US</span>
        <h2>A better experience, at every step.</h2>
      </div>
      <div class="value-grid">
        <article class="value-card">
          <span>01</span><h3>Good vehicles</h3>
          <p>We focus on vehicles selected for quality, usefulness, and value.</p>
        </article>
        <article class="value-card">
          <span>02</span><h3>Clear conversations</h3>
          <p>We listen, explain your options, and keep the conversation straightforward.</p>
        </article>
        <article class="value-card">
          <span>03</span><h3>Local support</h3>
          <p>Visit us in Ganjoni or reach us directly by phone and WhatsApp.</p>
        </article>
        <article class="value-card">
          <span>04</span><h3>Help beyond the sale</h3>
          <p>We can guide you as you explore financing, trade-ins, and delivery.</p>
        </article>
      </div>
    </section>

    <section class="about-process">
      <div>
        <span class="eyebrow"><span class="eyebrow-line"></span> SIMPLE BY DESIGN</span>
        <h2>From first look<br />to taking the keys.</h2>
      </div>
      <div class="process-list">
        <div><span>01</span><p><strong>Explore</strong><small>Browse our current inventory or tell us what you have in mind.</small></p></div>
        <div><span>02</span><p><strong>Ask and inspect</strong><small>Get answers, arrange a viewing, and review the vehicle in person.</small></p></div>
        <div><span>03</span><p><strong>Make it yours</strong><small>We’ll help you understand the next steps for purchase and handover.</small></p></div>
      </div>
    </section>
  </div>
</template>
