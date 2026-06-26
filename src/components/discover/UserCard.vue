<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Profile } from '../../types';
import { useAuthStore } from '../../stores/auth';
import { calculateCompatibility } from '../../stores/explore';
import {
  CheckBadgeIcon,
  MapPinIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  MusicalNoteIcon,
  SparklesIcon
} from '@heroicons/vue/24/solid';

const props = defineProps<{
  profile: Profile;
}>();

const authStore = useAuthStore();
const activePhotoIndex = ref(0);

const compatibility = computed(() => {
  if (!authStore.profile) return 75;
  return calculateCompatibility(authStore.profile, props.profile);
});

const currentPhoto = computed(() => {
  const photos = props.profile.photos || [];
  if (photos.length > 0 && activePhotoIndex.value < photos.length) {
    return photos[activePhotoIndex.value].url;
  }
  // Safe Fallback
  return 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600';
});

const nextPhoto = (e: Event) => {
  e.stopPropagation();
  const photos = props.profile.photos || [];
  if (photos.length > 1) {
    activePhotoIndex.value = (activePhotoIndex.value + 1) % photos.length;
  }
};

const prevPhoto = (e: Event) => {
  e.stopPropagation();
  const photos = props.profile.photos || [];
  if (photos.length > 1) {
    activePhotoIndex.value = (activePhotoIndex.value - 1 + photos.length) % photos.length;
  }
};

// Colors matching compatibility
const compatColorClass = computed(() => {
  const score = compatibility.value;
  if (score >= 90) return 'from-primary to-accent text-white border-accent/25';
  if (score >= 75) return 'from-indigo-500 to-purple-600 text-white border-purple-500/20';
  return 'from-zinc-800 to-zinc-950 text-brand-gray border-white/5';
});
</script>

<template>
  <div class="w-full h-full rounded-[30px] overflow-hidden relative glass-card border border-white/10 select-none flex flex-col group">
    <!-- Image Area -->
    <div class="relative w-full h-[62%] sm:h-[65%] overflow-hidden shrink-0">
      <img
        :src="currentPhoto"
        alt="Profile photo"
        class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        draggable="false"
      />
      
      <!-- Gradient overlay for legibility -->
      <div class="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/40 to-black/20"></div>

      <!-- Photo Index Indicators (Instagram style) -->
      <div v-if="profile.photos && profile.photos.length > 1" class="absolute top-4 left-0 right-0 flex justify-center gap-1.5 px-4 z-10">
        <span
          v-for="(photo, idx) in profile.photos"
          :key="photo.id"
          class="h-1 rounded-full flex-1 transition-all duration-300"
          :class="idx === activePhotoIndex ? 'bg-white' : 'bg-white/30'"
        ></span>
      </div>

      <!-- Clickable Tap zones for switching photos -->
      <div class="absolute inset-0 flex">
        <div @click="prevPhoto" class="w-1/3 h-full cursor-w-resize"></div>
        <div @click="nextPhoto" class="w-2/3 h-full cursor-e-resize"></div>
      </div>

      <!-- Floating Badges -->
      <div class="absolute top-4 left-4 flex flex-col gap-2 z-10">
        <!-- Verification Shield -->
        <span
          v-if="profile.verification_status === 'verified'"
          class="flex items-center gap-1 bg-[#7C3AED]/90 border border-white/10 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg"
        >
          <CheckBadgeIcon class="w-3.5 h-3.5 text-white" />
          Verificado
        </span>
      </div>

      <!-- AI Match Compatibility Bubble -->
      <div
        class="absolute top-4 right-4 flex items-center gap-1.5 bg-gradient-to-r border backdrop-blur-lg text-xs font-bold px-3.5 py-1.5 rounded-full shadow-xl"
        :class="compatColorClass"
      >
        <SparklesIcon class="w-4 h-4 text-accent animate-pulse" />
        <span>{{ compatibility }}% Compatibilidad IA</span>
      </div>
      
      <!-- Quick user title -->
      <div class="absolute bottom-4 left-6 right-6">
        <div class="flex items-baseline gap-2.5">
          <h2 class="text-2xl font-extrabold text-white tracking-tight drop-shadow-md">
            {{ profile.display_name }}
          </h2>
          <span class="text-xl font-medium text-white/90 drop-shadow-md">
            {{ profile.age }}
          </span>
        </div>
        <div class="flex items-center gap-1 text-xs text-brand-gray mt-1.5 drop-shadow-sm">
          <MapPinIcon class="w-3.5 h-3.5 text-accent" />
          <span>{{ profile.city }} • Cerca de ti</span>
        </div>
      </div>
    </div>

    <!-- Details Info Scroll Container -->
    <div class="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gradient-to-b from-[#09090b] to-[#121214]">
      <!-- Bio -->
      <p class="text-sm text-[#E2E2E7] leading-relaxed font-light">
        {{ profile.bio }}
      </p>

      <!-- Meta stats (Studies / Work) -->
      <div class="flex flex-col gap-2 border-t border-white/5 pt-3">
        <div v-if="profile.studies" class="flex items-center gap-2.5 text-xs text-brand-gray">
          <AcademicCapIcon class="w-4 h-4 text-primary shrink-0" />
          <span>Estudió en {{ profile.studies }}</span>
        </div>
        <div v-if="profile.job" class="flex items-center gap-2.5 text-xs text-brand-gray">
          <BriefcaseIcon class="w-4 h-4 text-primary shrink-0" />
          <span>Trabaja como {{ profile.job }}</span>
        </div>
      </div>

      <!-- Lifestyle Tags (Pets, Smoke, Drink, Kids) -->
      <div class="flex flex-wrap gap-1.5">
        <span class="bg-white/5 border border-white/5 text-[10px] text-brand-gray px-2.5 py-1 rounded-lg">
          🐾 {{ profile.has_pets ? 'Tiene mascotas' : 'Sin mascotas' }}
        </span>
        <span class="bg-white/5 border border-white/5 text-[10px] text-brand-gray px-2.5 py-1 rounded-lg">
          🚬 {{ profile.smoker ? 'Fumador' : 'No fuma' }}
        </span>
        <span class="bg-white/5 border border-white/5 text-[10px] text-brand-gray px-2.5 py-1 rounded-lg">
          🍷 {{ profile.drinker ? 'Bebe alcohol' : 'No bebe' }}
        </span>
        <span class="bg-white/5 border border-white/5 text-[10px] text-brand-gray px-2.5 py-1 rounded-lg">
          👶 {{ profile.wants_kids ? 'Desea hijos' : 'No desea hijos' }}
        </span>
      </div>

      <!-- Interests tags -->
      <div class="space-y-1.5">
        <span class="text-[10px] font-bold uppercase tracking-wider text-brand-gray/60 block">Intereses</span>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="interest in profile.interests"
            :key="interest"
            class="text-[11px] px-3 py-1 rounded-full border transition-all duration-300"
            :class="authStore.profile?.interests.includes(interest)
              ? 'bg-primary/10 border-primary text-primary font-semibold'
              : 'bg-white/5 border-white/5 text-brand-gray'"
          >
            {{ interest }}
          </span>
        </div>
      </div>

      <!-- Spotify Widget (Premium Mock) -->
      <div class="glass-panel border border-white/5 rounded-2xl p-3 flex items-center justify-between shadow-md">
        <div class="flex items-center gap-3">
          <div class="relative w-10 h-10 rounded-lg bg-green-500/20 border border-green-500/30 flex items-center justify-center shrink-0">
            <MusicalNoteIcon class="w-5 h-5 text-green-400" />
            <!-- Animated audio bars -->
            <div class="absolute bottom-1 right-1.5 flex gap-0.5 items-end h-3">
              <span class="w-0.5 h-1.5 bg-green-400 rounded-full animate-pulse-slow"></span>
              <span class="w-0.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
              <span class="w-0.5 h-1 bg-green-400 rounded-full animate-pulse-slow"></span>
            </div>
          </div>
          <div>
            <span class="text-[9px] uppercase font-bold tracking-widest text-green-400">Escuchando en Spotify</span>
            <h5 class="text-xs font-bold text-white leading-none mt-0.5">Mockingbird</h5>
            <span class="text-[10px] text-brand-gray font-light">Eminem</span>
          </div>
        </div>
        <div class="text-[10px] text-brand-gray font-light border border-white/10 px-2 py-0.5 rounded-md">
          Ver Himno
        </div>
      </div>
    </div>
  </div>
</template>
