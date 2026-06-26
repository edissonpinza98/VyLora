<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from './stores/auth';
import { useGamificationStore } from './stores/gamification';
import Toast from './components/common/Toast.vue';

const authStore = useAuthStore();
const gamificationStore = useGamificationStore();

onMounted(async () => {
  // Initialize user session on startup
  await authStore.initialize();
  if (authStore.userId) {
    gamificationStore.initializeGamification();
  }
});
</script>

<template>
  <div class="min-h-screen bg-[#09090B] text-white">
    <!-- Router view with transitions -->
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>

    <!-- Global Toast Notifications Overlay -->
    <div class="fixed top-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none px-4 sm:px-0">
      <Toast
        v-for="toast in gamificationStore.toasts"
        :key="toast.id"
        :toast="toast"
      />
    </div>
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
