<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useGamificationStore } from '../stores/gamification';
import {
  HomeIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
  TrophyIcon,
  UserIcon,
  Cog6ToothIcon,
  SparklesIcon,
  ArrowRightOnRectangleIcon,
  ShieldCheckIcon
} from '@heroicons/vue/24/outline';

const authStore = useAuthStore();
const gamificationStore = useGamificationStore();
const route = useRoute();
const router = useRouter();

onMounted(() => {
  if (authStore.userId && gamificationStore.userMissions.length === 0) {
    gamificationStore.initializeGamification();
  }
});

const navigationItems = computed(() => {
  const items = [
    { name: 'Descubrir', path: '/app/home', icon: HomeIcon },
    { name: 'Explorar', path: '/app/explore', icon: MagnifyingGlassIcon },
    { name: 'Matches', path: '/app/matches', icon: ChatBubbleLeftRightIcon },
    { name: 'Misiones', path: '/app/gamification', icon: TrophyIcon },
    { name: 'Perfil', path: '/app/profile', icon: UserIcon },
    { name: 'Premium', path: '/app/premium', icon: SparklesIcon }
  ];

  if (authStore.profile?.is_admin) {
    items.push({ name: 'Admin', path: '/app/admin', icon: ShieldCheckIcon });
  }

  return items;
});

const handleSignOut = async () => {
  await authStore.signOut();
  router.push('/login');
};

const xpPercentage = computed(() => {
  if (!authStore.profile) return 0;
  const level = authStore.profile.level;
  const threshold = level * 500;
  return Math.min(100, Math.floor((authStore.profile.xp / threshold) * 100));
});
</script>

<template>
  <div class="min-h-screen bg-[#09090B] flex flex-col md:flex-row pb-20 md:pb-0">
    <!-- Desktop Sidebar Navigation (Linear / Apple style) -->
    <aside class="hidden md:flex flex-col w-64 bg-[#18181B]/50 border-r border-white/5 p-6 backdrop-blur-xl shrink-0">
      <!-- Logo -->
      <div class="flex items-center gap-3 mb-10 px-2">
        <img src="@/assets/Vylora-logo.png" alt="Vylora Logo" class="w-8 h-8 rounded-lg object-cover shadow-md" />
        <span class="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-brand-gray bg-clip-text text-transparent">VYLORA</span>
      </div>

      <!-- Navigation links -->
      <nav class="flex-1 space-y-1.5">
        <router-link
          v-for="item in navigationItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
          :class="route.path === item.path ? 'bg-primary text-white shadow-lg shadow-primary/25 border border-primary/20' : 'text-brand-gray hover:text-white hover:bg-white/5'"
        >
          <component :is="item.icon" class="w-5 h-5" />
          {{ item.name }}
        </router-link>
      </nav>

      <!-- User level and session actions in footer -->
      <div class="mt-auto border-t border-white/5 pt-6 space-y-4">
        <!-- XP and level bubble -->
        <div v-if="authStore.profile" class="bg-white/5 rounded-2xl p-4 border border-white/5">
          <div class="flex justify-between items-center mb-2">
            <span class="text-xs font-semibold uppercase tracking-wider text-brand-gray">Nivel {{ authStore.profile.level }}</span>
            <span class="text-[10px] text-accent font-bold">{{ authStore.profile.points }} PTS</span>
          </div>
          <div class="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div class="bg-gradient-to-r from-primary to-accent h-full transition-all duration-500" :style="{ width: `${xpPercentage}%` }"></div>
          </div>
          <div class="flex justify-between text-[10px] text-brand-gray mt-1">
            <span>{{ authStore.profile.xp }} XP</span>
            <span>{{ authStore.profile.level * 500 }} XP</span>
          </div>
        </div>

        <!-- Log out button -->
        <button
          @click="handleSignOut"
          class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <ArrowRightOnRectangleIcon class="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>
    </aside>

    <!-- Mobile Header (Sticky) -->
    <header class="md:hidden flex justify-between items-center bg-[#18181B]/55 border-b border-white/5 px-6 py-4 backdrop-blur-lg sticky top-0 z-40">
      <div class="flex items-center gap-2">
        <img src="@/assets/Vylora-logo.png" alt="Vylora Logo" class="w-6 h-6 rounded-md object-cover" />
        <span class="text-md font-bold tracking-tight text-white">Vylora</span>
      </div>

      <!-- Level status bubble -->
      <div v-if="authStore.profile" class="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1 rounded-full text-xs">
        <span class="text-primary font-bold">LVL {{ authStore.profile.level }}</span>
        <div class="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
      </div>
    </header>

    <!-- Main Content Container -->
    <main class="flex-1 flex flex-col min-w-0 max-h-screen overflow-y-auto">
      <div class="flex-1 p-6 md:p-10 max-w-5xl w-full mx-auto pb-24 md:pb-10">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>

    <!-- Mobile Floating Navigation Dock (Apple-like) -->
    <nav class="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-[#18181B]/75 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl flex justify-around items-center py-2.5 px-4 z-40">
      <router-link
        v-for="item in navigationItems.slice(0, 5)"
        :key="item.path"
        :to="item.path"
        class="flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 relative"
        :class="route.path === item.path ? 'text-primary' : 'text-brand-gray'"
      >
        <component :is="item.icon" class="w-6 h-6" />
        <span class="text-[9px] mt-1 font-medium">{{ item.name }}</span>
        
        <!-- Active DOT indicator -->
        <span v-if="route.path === item.path" class="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary"></span>
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.router-link-active {
  color: #7C3AED;
}
@media (min-width: 768px) {
  .router-link-active {
    color: white;
  }
}
</style>
