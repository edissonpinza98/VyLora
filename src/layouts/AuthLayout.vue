<script setup lang="ts">
// Auth Layout for Login, Register, Splash and Onboarding
</script>

<template>
  <div class="relative min-h-screen bg-[#09090B] flex flex-col justify-center items-center overflow-hidden px-4 py-8">
    <!-- Glowing Blur Backdrops -->
    <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-purple-600/20 blur-[120px] animate-pulse-slow"></div>
    <div class="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-pink-600/20 blur-[120px] animate-pulse-slow"></div>
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[160px]"></div>

    <!-- Main Container -->
    <div class="relative z-10 w-full max-w-md">
      <!-- Header Logo / Brand -->
      <div class="flex flex-col items-center mb-8">
        <div class="relative w-16 h-16 mb-3">
          <img src="@/assets/Vylora-logo.png" alt="Vylora Logo" class="w-16 h-16 rounded-2xl object-cover shadow-lg" />
          <!-- Soft glow on background -->
          <div class="absolute inset-0 rounded-2xl bg-gradient-to-tr from-primary to-accent opacity-50 blur-md -z-10"></div>
        </div>
        <h1 class="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-[#E2E2E7] to-[#A1A1AA] bg-clip-text text-transparent">VYLORA</h1>
        <p class="text-brand-gray text-xs mt-1 tracking-widest uppercase">Conecta. Comparte. Crea algo real.</p>
      </div>

      <!-- Page Content Slot -->
      <div class="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl relative border border-white/5 overflow-hidden">
        <slot>
          <router-view />
        </slot>
      </div>
    </div>
  </div>
</template>
