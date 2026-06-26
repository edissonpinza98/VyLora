<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

onMounted(async () => {
  // Initialize auth store first
  await authStore.initialize();
  
  // Simulate splash screen timeout
  setTimeout(() => {
    if (authStore.isAuthenticated) {
      if (authStore.isOnboardingCompleted) {
        router.push('/app/home');
      } else {
        router.push('/onboarding');
      }
    } else {
      router.push('/login');
    }
  }, 2500);
});
</script>

<template>
  <div class="fixed inset-0 bg-[#09090B] flex flex-col justify-center items-center overflow-hidden z-50">
    <!-- Glowing Blur spheres -->
    <div class="absolute w-[300px] h-[300px] bg-primary/25 rounded-full blur-[100px] animate-pulse"></div>
    
    <!-- Pulse glowing V Logo -->
    <div class="relative w-28 h-28 flex items-center justify-center rounded-3xl shadow-2xl animate-float">
      <img src="@/assets/Vylora-logo.png" alt="Vylora Logo" class="w-28 h-28 rounded-3xl object-cover z-10" />
      
      <!-- Intense outer reflection -->
      <div class="absolute inset-0 rounded-3xl bg-gradient-to-tr from-primary to-accent opacity-60 blur-xl"></div>
    </div>

    <!-- Slogan text -->
    <div class="mt-8 text-center px-4 animate-pulse-slow">
      <h1 class="text-3xl font-black tracking-tight text-white">VYLORA</h1>
      <p class="text-brand-gray text-xs font-light tracking-widest uppercase mt-1">Conecta. Comparte. Crea algo real.</p>
    </div>

    <!-- Micro loading dots -->
    <div class="flex gap-1.5 mt-10">
      <span class="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce"></span>
      <span class="w-1.5 h-1.5 rounded-full bg-accent/70 animate-bounce [animation-delay:0.15s]"></span>
      <span class="w-1.5 h-1.5 rounded-full bg-secondary/70 animate-bounce [animation-delay:0.3s]"></span>
    </div>
  </div>
</template>
