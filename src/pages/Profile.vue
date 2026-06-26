<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useProfileStore } from '../stores/profile';
import { useGamificationStore } from '../stores/gamification';
import {
  SparklesIcon,
  CheckBadgeIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  FaceSmileIcon
} from '@heroicons/vue/24/solid';

const authStore = useAuthStore();
const profileStore = useProfileStore();
const gamificationStore = useGamificationStore();

const isEditing = ref(false);
const editName = ref('');
const editBio = ref('');
const editJob = ref('');
const editStudies = ref('');
const newPhotoUrl = ref('');
const statusText = ref('');
const statusEmoji = ref('✨');

// Load values into local ref on edit
const startEditing = () => {
  if (!authStore.profile) return;
  editName.value = authStore.profile.display_name;
  editBio.value = authStore.profile.bio;
  editJob.value = authStore.profile.job || '';
  editStudies.value = authStore.profile.studies || '';
  statusText.value = authStore.profile.status_text || '';
  statusEmoji.value = authStore.profile.status_emoji || '✨';
  isEditing.value = true;
};

const saveProfileChanges = async () => {
  const success = await profileStore.updateProfile({
    display_name: editName.value,
    bio: editBio.value,
    job: editJob.value,
    studies: editStudies.value,
    status_text: statusText.value,
    status_emoji: statusEmoji.value
  });

  if (success) {
    isEditing.value = false;
    // Award XP for profile edits
    gamificationStore.addXp(40);
    gamificationStore.checkAndUnlockBadge('profile_complete');
  }
};

const handleAddPhoto = async () => {
  if (!newPhotoUrl.value.trim()) return;
  const success = await profileStore.uploadPhoto(newPhotoUrl.value);
  if (success) {
    newPhotoUrl.value = '';
  }
};

const deletePhoto = async (photoId: string) => {
  await profileStore.deletePhoto(photoId);
};
</script>

<template>
  <div v-if="authStore.profile" class="space-y-6 max-w-lg mx-auto">
    <!-- Header -->
    <div class="flex justify-between items-center select-none">
      <div>
        <h2 class="text-3xl font-extrabold text-white tracking-tight">Mi Perfil</h2>
        <p class="text-xs text-brand-gray mt-1 font-light">Gestiona tu galería de fotos e información personal.</p>
      </div>

      <!-- Settings route shortcut -->
      <router-link
        to="/app/settings"
        class="bg-white/5 border border-white/5 text-xs text-brand-gray px-4 py-2 rounded-xl hover:text-white hover:bg-white/10 transition"
      >
        Ajustes
      </router-link>
    </div>

    <!-- User details Card preview -->
    <div v-if="!isEditing" class="glass-panel border border-white/10 rounded-[30px] p-6 relative overflow-hidden flex flex-col sm:flex-row items-center gap-6">
      
      <!-- Avatar with glowing ring -->
      <div class="relative shrink-0 select-none">
        <div class="p-[2.5px] rounded-full bg-gradient-to-tr from-primary to-accent">
          <img
            :src="authStore.profile.photos?.[0]?.url"
            alt="My photo"
            class="w-24 h-24 rounded-full object-cover border-4 border-[#18181B]"
          />
        </div>
        <!-- Verification shield -->
        <span class="absolute -bottom-1 -right-1 bg-primary border-2 border-[#18181B] rounded-full p-1 shadow">
          <CheckBadgeIcon class="w-4.5 h-4.5 text-white" />
        </span>
      </div>

      <!-- Main Profile metrics -->
      <div class="flex-1 text-left w-full space-y-1.5">
        <div class="flex items-center gap-2">
          <h3 class="text-2xl font-black text-white tracking-tight">
            {{ authStore.profile.display_name }}, {{ authStore.profile.age }}
          </h3>
          <span v-if="authStore.profile.status_emoji" class="text-lg" :title="authStore.profile.status_text">
            {{ authStore.profile.status_emoji }}
          </span>
        </div>

        <p class="text-xs text-brand-gray font-light">
          {{ authStore.profile.city }} • <span class="text-accent font-semibold">{{ authStore.profile.status_text || 'Conectando...' }}</span>
        </p>
        
        <p class="text-xs text-[#E2E2E7] leading-relaxed pt-1.5 font-light italic">
          "{{ authStore.profile.bio }}"
        </p>

        <!-- Edit Profile trigger -->
        <button
          @click="startEditing"
          class="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-xs text-white hover:bg-white/10 transition mt-3 active:scale-95"
        >
          <PencilIcon class="w-3.5 h-3.5 text-primary" />
          Editar Información
        </button>
      </div>
    </div>

    <!-- PROFILE EDITOR FORM PANEL -->
    <div v-else class="glass-panel border border-primary/20 rounded-[30px] p-6 space-y-4 text-left animate-fade">
      <h3 class="text-lg font-bold text-white tracking-tight">Editar Datos</h3>
      
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-1">
          <label class="text-[9px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Nombre</label>
          <input type="text" v-model="editName" class="w-full glass-input rounded-xl px-3 py-2 text-xs" />
        </div>
        <div class="space-y-1">
          <label class="text-[9px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1 block">Estado Emoji</label>
          <div class="flex gap-2 select-none">
            <select v-model="statusEmoji" class="glass-input rounded-xl px-3 py-2 text-xs">
              <option>✨</option>
              <option>☕️</option>
              <option>🍷</option>
              <option>✈️</option>
              <option>🎮</option>
              <option>🧘‍♀️</option>
            </select>
            <input type="text" v-model="statusText" placeholder="¿Qué estás haciendo?" class="w-full glass-input rounded-xl px-3 py-2 text-xs" />
          </div>
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-[9px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Biografía</label>
        <textarea v-model="editBio" rows="3" class="w-full glass-input rounded-xl px-3 py-2 text-xs leading-relaxed"></textarea>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-1">
          <label class="text-[9px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Trabajo</label>
          <input type="text" v-model="editJob" class="w-full glass-input rounded-xl px-3 py-2 text-xs" />
        </div>
        <div class="space-y-1">
          <label class="text-[9px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Estudios</label>
          <input type="text" v-model="editStudies" class="w-full glass-input rounded-xl px-3 py-2 text-xs" />
        </div>
      </div>

      <div class="flex gap-3 pt-2 select-none">
        <button @click="isEditing = false" class="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/5 text-white text-xs font-semibold hover:bg-white/10 transition">
          Cancelar
        </button>
        <button @click="saveProfileChanges" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white text-xs font-bold shadow-lg hover:opacity-95 transition">
          Guardar Cambios
        </button>
      </div>
    </div>

    <!-- Photos management (Gallery grid) -->
    <div class="space-y-4">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block text-left">Mi Galería de Fotos</span>
      
      <!-- Photos grid list -->
      <div class="grid grid-cols-3 gap-3.5 select-none">
        <div
          v-for="photo in authStore.profile.photos"
          :key="photo.id"
          class="relative rounded-2xl bg-white/5 border border-white/5 aspect-square overflow-hidden shadow group"
        >
          <img :src="photo.url" class="w-full h-full object-cover" alt="Gallery Photo" />
          <!-- Hover delete trigger -->
          <button
            @click="deletePhoto(photo.id)"
            class="absolute top-2 right-2 bg-black/60 backdrop-blur p-1.5 rounded-lg text-red-500 hover:text-white transition opacity-0 group-hover:opacity-100 shadow"
            title="Borrar Foto"
          >
            <TrashIcon class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Add new photo placeholder -->
        <div class="rounded-2xl border border-dashed border-white/10 flex flex-col justify-center items-center p-3 aspect-square select-none">
          <PlusIcon class="w-6 h-6 text-brand-gray mb-1" />
          <span class="text-[8px] text-brand-gray uppercase font-bold tracking-wider text-center">Añadir URL</span>
        </div>
      </div>

      <!-- Add photo link panel -->
      <div class="glass-panel border border-white/5 rounded-2xl p-3 flex gap-2 select-none">
        <input
          type="text"
          v-model="newPhotoUrl"
          placeholder="Pega un enlace de Unsplash..."
          class="w-full bg-black/45 border border-white/5 text-xs px-3.5 py-2.5 rounded-xl text-white focus:outline-none"
        />
        <button
          @click="handleAddPhoto"
          class="px-4.5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl active:scale-95 transition shrink-0"
        >
          Agregar
        </button>
      </div>
    </div>

    <!-- Premium Booster shortcut promo banner -->
    <div class="glass-panel bg-gradient-to-r from-primary/15 via-[#18181B] to-accent/15 border border-white/10 rounded-[30px] p-6 relative overflow-hidden flex justify-between items-center">
      <!-- Sparks decoration -->
      <div class="absolute -bottom-16 -right-16 w-32 h-32 bg-accent/20 rounded-full blur-2xl"></div>
      
      <div class="text-left max-w-[70%] select-none">
        <span class="text-[9px] bg-accent/20 text-pink-300 font-bold border border-accent/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Plan Premium</span>
        <h4 class="text-base font-bold text-white tracking-tight mt-1.5 leading-snug">Destaca tu Perfil hoy</h4>
        <p class="text-[10px] text-brand-gray mt-1 leading-normal font-light">Consigue hasta 5 veces más visualizaciones con Vylora Boost.</p>
      </div>
      
      <router-link
        to="/app/premium"
        class="bg-gradient-to-r from-primary to-accent px-4 py-2.5 text-[10px] font-bold text-white rounded-xl shadow-lg active:scale-95 hover:opacity-95 transition"
      >
        Upgrade
      </router-link>
    </div>
  </div>
</template>
