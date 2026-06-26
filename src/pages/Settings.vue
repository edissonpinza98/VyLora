<script setup lang="ts">
import { onMounted } from 'vue';
import { useProfileStore } from '../stores/profile';
import { useAuthStore } from '../stores/auth';
import { useGamificationStore } from '../stores/gamification';
import {
  BellIcon,
  EyeSlashIcon,
  ScaleIcon,
  TrashIcon,
  ExclamationCircleIcon
} from '@heroicons/vue/24/solid';

const profileStore = useProfileStore();
const authStore = useAuthStore();
const gamificationStore = useGamificationStore();

onMounted(async () => {
  await profileStore.fetchSettings();
});

const handleSaveToggle = async (key: string, value: boolean) => {
  await profileStore.updateSettings({ [key]: value });
  gamificationStore.triggerToast({
    id: `set_${key}_${Date.now()}`,
    type: 'info',
    title: 'Ajuste guardado',
    content: 'Tu preferencia ha sido actualizada en la nube.',
    icon: 'ArrowTrendingUpIcon'
  });
};

const handleSaveSlider = async () => {
  await profileStore.updateSettings({
    max_distance_km: profileStore.settings.max_distance_km,
    age_range_min: profileStore.settings.age_range_min,
    age_range_max: profileStore.settings.age_range_max
  });
};

const handleSuspendAccount = () => {
  gamificationStore.triggerToast({
    id: `suspend_${Date.now()}`,
    type: 'info',
    title: 'Cuenta Suspendida',
    content: 'Cuenta suspendida con éxito. Esperamos verte pronto.',
    icon: 'ExclamationCircleIcon'
  });
};
</script>

<template>
  <div class="space-y-6 max-w-lg mx-auto">
    <!-- Header -->
    <div>
      <h2 class="text-3xl font-extrabold text-white tracking-tight">Ajustes</h2>
      <p class="text-xs text-brand-gray mt-1">Configura tu filtros de búsqueda y privacidad.</p>
    </div>

    <!-- Privacy section (Toggles) -->
    <div class="space-y-3 text-left">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Filtros de Búsqueda</span>
      <div class="glass-panel border border-white/5 rounded-[26px] p-5 space-y-4">
        <!-- Search Distance Slider -->
        <div class="space-y-2">
          <div class="flex justify-between items-baseline select-none">
            <label class="text-xs font-bold text-white">Distancia máxima de búsqueda</label>
            <span class="text-xs text-accent font-semibold">{{ profileStore.settings.max_distance_km }} KM</span>
          </div>
          <input
            type="range"
            min="2"
            max="150"
            v-model.number="profileStore.settings.max_distance_km"
            @change="handleSaveSlider"
            class="w-full accent-primary bg-white/10 rounded-full h-1 cursor-pointer"
          />
        </div>

        <!-- Age limits Slider -->
        <div class="space-y-2">
          <div class="flex justify-between items-baseline select-none">
            <label class="text-xs font-bold text-white">Rango de edad preferido</label>
            <span class="text-xs text-accent font-semibold">
              {{ profileStore.settings.age_range_min }} - {{ profileStore.settings.age_range_max }} años
            </span>
          </div>
          <div class="flex gap-4">
            <div class="flex-1 space-y-1">
              <span class="text-[8px] text-brand-gray uppercase">Mínima</span>
              <input
                type="range"
                min="18"
                max="60"
                v-model.number="profileStore.settings.age_range_min"
                @change="handleSaveSlider"
                class="w-full accent-primary bg-white/10 rounded-full h-1 cursor-pointer"
              />
            </div>
            <div class="flex-1 space-y-1">
              <span class="text-[8px] text-brand-gray uppercase">Máxima</span>
              <input
                type="range"
                min="25"
                max="99"
                v-model.number="profileStore.settings.age_range_max"
                @change="handleSaveSlider"
                class="w-full accent-primary bg-white/10 rounded-full h-1 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Toggles switches -->
    <div class="space-y-3 text-left">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Notificaciones y Privacidad</span>
      <div class="glass-panel border border-white/5 rounded-[26px] p-5 space-y-4 divide-y divide-white/5 select-none">
        
        <!-- Incognito Mode Toggle -->
        <div class="flex items-center justify-between pt-0">
          <div class="flex gap-3 items-start max-w-[70%]">
            <EyeSlashIcon class="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <h5 class="text-xs font-bold text-white leading-tight">Modo Incógnito</h5>
              <p class="text-[10px] text-brand-gray mt-0.5 leading-normal">Solo aparecerás a las personas a las que hayas dado Like primero.</p>
            </div>
          </div>
          <input
            type="checkbox"
            v-model="profileStore.settings.incognito_mode"
            @change="handleSaveToggle('incognito_mode', profileStore.settings.incognito_mode)"
            class="w-9 h-5 bg-white/10 checked:bg-primary border border-white/10 rounded-full cursor-pointer transition appearance-none checked:after:translate-x-4 after:content-[''] after:block after:w-4 after:h-4 after:bg-white after:rounded-full after:mt-[2px] after:ml-[2px] after:transition"
          />
        </div>

        <!-- Push Notifications Toggle -->
        <div class="flex items-center justify-between pt-4">
          <div class="flex gap-3 items-start max-w-[70%]">
            <BellIcon class="w-5 h-5 text-accent mt-0.5 shrink-0" />
            <div>
              <h5 class="text-xs font-bold text-white leading-tight">Notificaciones In-App</h5>
              <p class="text-[10px] text-brand-gray mt-0.5 leading-normal">Alertas flotantes para nuevos matches, mensajes y logros.</p>
            </div>
          </div>
          <input
            type="checkbox"
            v-model="profileStore.settings.push_notifications"
            @change="handleSaveToggle('push_notifications', profileStore.settings.push_notifications)"
            class="w-9 h-5 bg-white/10 checked:bg-primary border border-white/10 rounded-full cursor-pointer transition appearance-none checked:after:translate-x-4 after:content-[''] after:block after:w-4 after:h-4 after:bg-white after:rounded-full after:mt-[2px] after:ml-[2px] after:transition"
          />
        </div>
      </div>
    </div>

    <!-- Danger Actions -->
    <div class="space-y-3 text-left select-none">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Zona de Peligro</span>
      <div class="glass-panel border border-red-500/10 rounded-[26px] p-5 space-y-4">
        <div class="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div class="flex gap-3 items-start max-w-[80%]">
            <ExclamationCircleIcon class="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h5 class="text-xs font-bold text-white">Desactivar cuenta temporalmente</h5>
              <p class="text-[10px] text-brand-gray mt-0.5 leading-normal">Tu perfil se ocultará de la pila de descubrimiento hasta que vuelvas a iniciar sesión.</p>
            </div>
          </div>
          <button
            @click="handleSuspendAccount"
            class="bg-white/5 border border-white/5 text-[10px] font-bold text-red-400 px-4 py-2.5 rounded-xl hover:bg-red-500/10 transition active:scale-95 text-center shrink-0"
          >
            Suspender Cuenta
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
