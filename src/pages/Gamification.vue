<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useGamificationStore } from '../stores/gamification';
import { useAuthStore } from '../stores/auth';
import {
  SparklesIcon,
  ChatBubbleBottomCenterTextIcon,
  UserIcon,
  FireIcon,
  CheckBadgeIcon,
  TrophyIcon,
  InformationCircleIcon
} from '@heroicons/vue/24/solid';

const gamificationStore = useGamificationStore();
const authStore = useAuthStore();

onMounted(() => {
  gamificationStore.initializeGamification();
});

const getBadgeIcon = (iconName: string) => {
  switch (iconName) {
    case 'SparklesIcon':
      return SparklesIcon;
    case 'ChatBubbleBottomCenterTextIcon':
      return ChatBubbleBottomCenterTextIcon;
    case 'UserIcon':
      return UserIcon;
    case 'FireIcon':
      return FireIcon;
    case 'CheckBadgeIcon':
      return CheckBadgeIcon;
    default:
      return InformationCircleIcon;
  }
};

const nextLevelXp = computed(() => {
  if (!authStore.profile) return 500;
  return authStore.profile.level * 500;
});

const xpPercent = computed(() => {
  if (!authStore.profile) return 0;
  return Math.min(100, Math.floor((authStore.profile.xp / nextLevelXp.value) * 100));
});

const isBadgeEarned = (badgeId: string) => {
  return gamificationStore.userBadges.some(ub => ub.badge_id === badgeId);
};

const getMissionProgress = (missionId: string) => {
  const um = gamificationStore.userMissions.find(m => m.mission_id === missionId);
  return um ? um.progress : 0;
};

const isMissionCompleted = (missionId: string) => {
  const um = gamificationStore.userMissions.find(m => m.mission_id === missionId);
  return um ? um.completed : false;
};

const updatedLeaderboard = computed(() => {
  return gamificationStore.getUpdatedLeaderboard();
});
</script>

<template>
  <div v-if="authStore.profile" class="space-y-6 max-w-lg mx-auto">
    <!-- Header -->
    <div>
      <h2 class="text-3xl font-extrabold text-white tracking-tight">Vylora Club</h2>
      <p class="text-xs text-brand-gray mt-1">Completa misiones, sube de nivel y desbloquea insignias exclusivas.</p>
    </div>

    <!-- User Level Dashboard -->
    <div class="glass-panel border border-white/10 rounded-[30px] p-6 relative overflow-hidden flex flex-col sm:flex-row items-center gap-6">
      <!-- Glow background -->
      <div class="absolute -top-24 -left-24 w-48 h-48 bg-primary/20 rounded-full blur-[80px]"></div>

      <!-- Left: Circular level ring -->
      <div class="relative w-28 h-28 flex items-center justify-center shrink-0">
        <!-- SVG ring -->
        <svg class="absolute w-full h-full transform -rotate-90">
          <circle cx="56" cy="56" r="48" stroke="rgba(255,255,255,0.05)" stroke-width="6" fill="transparent" />
          <circle
            cx="56"
            cy="56"
            r="48"
            stroke="url(#purpleGradient)"
            stroke-width="7"
            fill="transparent"
            :stroke-dasharray="2 * Math.PI * 48"
            :stroke-dashoffset="2 * Math.PI * 48 * (1 - xpPercent / 100)"
            stroke-linecap="round"
            class="transition-all duration-700 ease-out"
          />
          <defs>
            <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#7C3AED" />
              <stop offset="100%" stop-color="#EC4899" />
            </linearGradient>
          </defs>
        </svg>
        <div class="text-center">
          <span class="text-xs text-brand-gray/80 uppercase font-bold tracking-wider">Nivel</span>
          <h3 class="text-3xl font-black text-white leading-none mt-1">{{ authStore.profile.level }}</h3>
        </div>
      </div>

      <!-- Right: XP progress and points -->
      <div class="flex-1 text-left w-full">
        <div class="flex justify-between items-baseline">
          <h4 class="text-lg font-bold text-white tracking-tight">Progreso del Nivel</h4>
          <span class="text-xs text-accent font-bold">{{ authStore.profile.points }} PTS</span>
        </div>
        <p class="text-xs text-brand-gray mt-1 leading-relaxed">
          Gana XP enviando mensajes, dando likes y completando tus misiones diarias.
        </p>

        <!-- Progress bar -->
        <div class="w-full bg-white/5 rounded-full h-2 mt-3 overflow-hidden border border-white/5">
          <div class="bg-gradient-to-r from-primary to-accent h-full transition-all duration-700 ease-out" :style="{ width: `${xpPercent}%` }"></div>
        </div>
        <div class="flex justify-between text-[10px] text-brand-gray mt-1.5 font-medium">
          <span>{{ authStore.profile.xp }} XP</span>
          <span>{{ nextLevelXp }} XP requerido</span>
        </div>
      </div>
    </div>

    <!-- Daily Missions Checklist -->
    <div class="space-y-3">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Misiones Diarias</span>
      <div class="space-y-2.5">
        <div
          v-for="mission in gamificationStore.missions"
          :key="mission.id"
          class="glass-panel border rounded-2xl p-4 flex items-center justify-between transition-all"
          :class="isMissionCompleted(mission.id) ? 'border-emerald-500/20 bg-emerald-950/5' : 'border-white/5 bg-[#18181B]/45'"
        >
          <div class="text-left flex-1 min-w-0 pr-4">
            <h5 class="text-sm font-bold tracking-tight" :class="isMissionCompleted(mission.id) ? 'text-emerald-400' : 'text-white'">
              {{ mission.title }}
            </h5>
            <p class="text-xs text-brand-gray mt-1 font-light leading-snug">
              {{ mission.description }}
            </p>

            <!-- Mission progress sub-bar -->
            <div class="flex items-center gap-3 mt-2">
              <div class="w-24 bg-white/5 rounded-full h-1 overflow-hidden">
                <div
                  class="h-full transition-all duration-500"
                  :class="isMissionCompleted(mission.id) ? 'bg-emerald-500' : 'bg-primary'"
                  :style="{ width: `${(getMissionProgress(mission.id) / mission.target_count) * 100}%` }"
                ></div>
              </div>
              <span class="text-[10px] text-brand-gray font-semibold">
                {{ getMissionProgress(mission.id) }} / {{ mission.target_count }}
              </span>
            </div>
          </div>

          <!-- Reward indicator -->
          <div class="flex flex-col items-end gap-1 shrink-0 select-none">
            <span class="text-[10px] font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
              +{{ mission.xp_reward }} XP
            </span>
            <span class="text-[10px] font-bold text-pink-400 bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 rounded-full">
              +{{ mission.points_reward }} PTS
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Badges Gallery -->
    <div class="space-y-3">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Insignias Recolectadas</span>
      <div class="grid grid-cols-5 gap-3.5 select-none">
        <div
          v-for="badge in gamificationStore.badges"
          :key="badge.id"
          class="flex flex-col items-center gap-1.5 cursor-pointer relative group"
        >
          <!-- Badge bubble -->
          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center border shadow transition duration-300"
            :class="isBadgeEarned(badge.id)
              ? 'bg-amber-500/15 border-amber-500/35 text-amber-400 scale-100'
              : 'bg-white/5 border-white/5 text-zinc-600 grayscale scale-95'"
          >
            <component :is="getBadgeIcon(badge.icon)" class="w-6 h-6" />
          </div>
          <span class="text-[9px] text-[#E2E2E7] font-semibold text-center leading-none truncate w-full">{{ badge.name }}</span>

          <!-- Tooltip detailed description -->
          <div class="absolute bottom-16 bg-zinc-950 border border-white/10 rounded-xl p-2.5 w-40 text-left opacity-0 pointer-events-none group-hover:opacity-100 transition duration-300 shadow-xl z-20">
            <h6 class="text-[11px] font-bold text-white leading-tight">{{ badge.name }}</h6>
            <p class="text-[9px] text-brand-gray leading-snug mt-1 font-light">{{ badge.description }}</p>
            <span class="text-[8px] font-semibold text-amber-400 mt-1.5 block">+{{ badge.xp_reward }} XP Reward</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Ranking Leaderboard -->
    <div class="space-y-3">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Tabla de Clasificación</span>
      <div class="glass-panel border border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
        <div
          v-for="item in updatedLeaderboard"
          :key="item.name"
          class="px-5 py-3 flex items-center justify-between transition"
          :class="item.isCurrentUser ? 'bg-primary/10 border-l-2 border-l-primary' : 'bg-transparent'"
        >
          <!-- Rank & Avatar Name -->
          <div class="flex items-center gap-4.5 min-w-0">
            <span
              class="w-5 text-sm font-black text-center"
              :class="item.rank === 1 ? 'text-amber-400' : item.rank === 2 ? 'text-zinc-300' : item.rank === 3 ? 'text-amber-700' : 'text-brand-gray'"
            >
              {{ item.rank }}
            </span>
            <div class="relative shrink-0">
              <img
                :src="item.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=60'"
                alt="Rank Avatar"
                class="w-9 h-9 rounded-full object-cover border border-white/10"
              />
            </div>
            <span class="text-xs font-bold text-white truncate">{{ item.name }}</span>
          </div>

          <!-- Level Details -->
          <div class="flex items-center gap-6 shrink-0 select-none">
            <span class="text-[10px] bg-white/5 border border-white/5 px-2 py-0.5 rounded text-brand-gray uppercase font-semibold">LVL {{ item.level }}</span>
            <span class="text-xs font-bold text-[#E2E2E7] w-16 text-right">{{ item.xp }} XP</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
