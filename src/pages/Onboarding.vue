<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import AuthLayout from '../layouts/AuthLayout.vue';
import { SparklesIcon } from '@heroicons/vue/24/solid';

const router = useRouter();
const authStore = useAuthStore();

const currentStep = ref(1);
const totalSteps = 4;

// Onboarding Data State
const displayName = ref('');
const age = ref<number | null>(null);
const gender = ref<'male' | 'female' | 'nonbinary' | 'other'>('other');
const preference = ref<'male' | 'female' | 'everyone' | 'other'>('everyone');
const city = ref('Bogotá');
const bio = ref('');
const selectedInterests = ref<string[]>([]);
const photoUrl1 = ref('https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600');
const photoUrl2 = ref('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600');

// All available tags
const interestTags = [
  'Tecnología', 'Música', 'Viajes', 'Cine', 'Libros',
  'Fotografía', 'Deportes', 'Videojuegos', 'Cocina',
  'Yoga', 'Café', 'Vino', 'Arte', 'Moda', 'Mascotas'
];

const toggleInterest = (tag: string) => {
  const idx = selectedInterests.value.indexOf(tag);
  if (idx !== -1) {
    selectedInterests.value.splice(idx, 1);
  } else {
    if (selectedInterests.value.length < 5) {
      selectedInterests.value.push(tag);
    }
  }
};

const handleNext = () => {
  if (currentStep.value < totalSteps) {
    currentStep.value++;
  } else {
    handleComplete();
  }
};

const handleBack = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
};

const handleComplete = () => {
  const profileData = {
    display_name: displayName.value || 'Flechazo Vylora',
    age: age.value || 25,
    gender: gender.value,
    preference: preference.value,
    bio: bio.value || '¡Hola! Estoy usando Vylora.',
    city: city.value,
    interests: selectedInterests.value,
    photos: [
      { id: 'p_1', profile_id: authStore.userId, url: photoUrl1.value, sort_order: 0 },
      ...(photoUrl2.value ? [{ id: 'p_2', profile_id: authStore.userId, url: photoUrl2.value, sort_order: 1 }] : [])
    ]
  };

  authStore.completeOnboarding(profileData);
  router.push('/app/home');
};

const isStepValid = computed(() => {
  if (currentStep.value === 1) {
    return displayName.value.trim().length >= 2 && age.value && age.value >= 18;
  }
  if (currentStep.value === 2) {
    return city.value.trim().length >= 2;
  }
  if (currentStep.value === 3) {
    return selectedInterests.value.length >= 2;
  }
  if (currentStep.value === 4) {
    return photoUrl1.value.trim().length > 10;
  }
  return false;
});
</script>

<template>
  <AuthLayout>
    <div class="space-y-6">
      <!-- Step indicators -->
      <div class="flex justify-between items-center mb-4 select-none">
        <span class="text-[10px] font-bold text-accent uppercase tracking-widest">Paso {{ currentStep }} de {{ totalSteps }}</span>
        <div class="flex gap-1">
          <span
            v-for="step in totalSteps"
            :key="step"
            class="w-5 h-1 rounded-full transition-all duration-300"
            :class="step <= currentStep ? 'bg-primary' : 'bg-white/10'"
          ></span>
        </div>
      </div>

      <!-- STEP 1: Personal Details -->
      <div v-if="currentStep === 1" class="space-y-5">
        <div class="text-center">
          <h3 class="text-xl font-bold text-white">Cuéntanos sobre ti</h3>
          <p class="text-xs text-brand-gray mt-1">Ingresa tu nombre y edad para empezar.</p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">¿Cómo te llamas?</label>
            <input
              type="text"
              v-model="displayName"
              placeholder="Ej. Edisson"
              class="w-full glass-input rounded-2xl px-4 py-3 text-sm font-medium"
            />
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">¿Cuántos años tienes?</label>
            <input
              type="number"
              v-model="age"
              placeholder="Mínimo 18 años"
              class="w-full glass-input rounded-2xl px-4 py-3 text-sm font-medium"
            />
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1 block">Género</label>
            <div class="grid grid-cols-2 gap-2 select-none">
              <button
                v-for="g in ['male', 'female']"
                :key="g"
                @click="gender = g as any"
                class="py-2.5 text-xs font-semibold border rounded-xl transition"
                :class="gender === g ? 'bg-primary border-primary text-white' : 'bg-white/5 border-white/5 text-brand-gray'"
              >
                {{ g === 'male' ? 'Hombre' : 'Mujer' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- STEP 2: Preferences & Location -->
      <div v-if="currentStep === 2" class="space-y-5">
        <div class="text-center">
          <h3 class="text-xl font-bold text-white">Tus preferencias</h3>
          <p class="text-xs text-brand-gray mt-1">Dinos a quién te gustaría encontrar y dónde.</p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1 block">¿Quién te interesa conocer?</label>
            <div class="grid grid-cols-3 gap-2 select-none">
              <button
                v-for="pref in ['male', 'female', 'everyone']"
                :key="pref"
                @click="preference = pref as any"
                class="py-2.5 text-[11px] font-semibold border rounded-xl transition"
                :class="preference === pref ? 'bg-primary border-primary text-white shadow' : 'bg-white/5 border-white/5 text-brand-gray'"
              >
                {{ pref === 'male' ? 'Hombres' : pref === 'female' ? 'Mujeres' : 'Todos' }}
              </button>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Ciudad actual</label>
            <input
              type="text"
              v-model="city"
              placeholder="Ej. Bogotá"
              class="w-full glass-input rounded-2xl px-4 py-3 text-sm font-medium"
            />
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Tu biografía (Opcional)</label>
            <textarea
              v-model="bio"
              rows="3"
              placeholder="Escribe algo sobre ti, tus gustos, pasatiempos..."
              class="w-full glass-input rounded-2xl px-4 py-3 text-sm font-light leading-relaxed"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- STEP 3: Interests chips -->
      <div v-if="currentStep === 3" class="space-y-5">
        <div class="text-center">
          <h3 class="text-xl font-bold text-white">¿Cuáles son tus pasiones?</h3>
          <p class="text-xs text-brand-gray mt-1">Elige entre 2 y 5 intereses comunes.</p>
        </div>

        <div class="flex flex-wrap justify-center gap-2 max-h-[220px] overflow-y-auto p-1 select-none">
          <button
            v-for="interest in interestTags"
            :key="interest"
            @click="toggleInterest(interest)"
            class="text-xs px-3.5 py-1.5 rounded-full border transition duration-200"
            :class="selectedInterests.includes(interest)
              ? 'bg-primary/20 border-primary text-primary font-semibold shadow-sm'
              : 'bg-white/5 border-white/5 text-brand-gray hover:text-white'"
          >
            {{ interest }}
          </button>
        </div>
      </div>

      <!-- STEP 4: Photos -->
      <div v-if="currentStep === 4" class="space-y-5">
        <div class="text-center">
          <h3 class="text-xl font-bold text-white">Tus mejores fotos</h3>
          <p class="text-xs text-brand-gray mt-1">Agrega URLs de tus fotos. Te dejamos un par de muestra.</p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Foto de Perfil Principal</label>
            <input
              type="text"
              v-model="photoUrl1"
              class="w-full glass-input rounded-xl px-3 py-2 text-xs font-light"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] uppercase font-bold tracking-wider text-brand-gray/80 pl-1">Foto Secundaria</label>
            <input
              type="text"
              v-model="photoUrl2"
              class="w-full glass-input rounded-xl px-3 py-2 text-xs font-light"
            />
          </div>

          <!-- Preview Grid -->
          <div class="grid grid-cols-2 gap-3 pt-2">
            <div class="h-28 rounded-xl bg-white/5 border border-white/5 overflow-hidden shadow">
              <img v-if="photoUrl1.trim()" :src="photoUrl1" class="w-full h-full object-cover" alt="Preview 1" />
            </div>
            <div class="h-28 rounded-xl bg-white/5 border border-white/5 overflow-hidden shadow">
              <img v-if="photoUrl2.trim()" :src="photoUrl2" class="w-full h-full object-cover" alt="Preview 2" />
            </div>
          </div>
        </div>
      </div>

      <!-- Action buttons bottom -->
      <div class="flex justify-between items-center gap-4 mt-6 select-none shrink-0">
        <button
          v-if="currentStep > 1"
          @click="handleBack"
          class="flex-1 py-3.5 rounded-2xl bg-white/5 border border-white/5 text-white font-semibold text-sm hover:bg-white/10 active:scale-95 transition"
        >
          Atrás
        </button>
        
        <button
          @click="handleNext"
          :disabled="!isStepValid"
          class="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-95 transition"
          :class="{ 'opacity-50 cursor-not-allowed': !isStepValid }"
        >
          <span class="flex justify-center items-center gap-1.5">
            {{ currentStep === totalSteps ? 'Finalizar' : 'Continuar' }}
            <SparklesIcon v-if="currentStep === totalSteps" class="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  </AuthLayout>
</template>
