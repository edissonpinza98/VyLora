<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import AuthLayout from '../layouts/AuthLayout.vue';
import { EnvelopeIcon, PhoneIcon } from '@heroicons/vue/24/solid';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const phone = ref('');
const isPhoneAuth = ref(false);
const showErrors = ref('');

const handleRegister = async () => {
  const targetVal = isPhoneAuth.value ? phone.value : email.value;
  if (!targetVal) {
    showErrors.value = 'Por favor completa el campo correspondiente';
    return;
  }
  
  if (!isPhoneAuth.value && !targetVal.includes('@')) {
    showErrors.value = 'Ingresa un correo electrónico válido';
    return;
  }

  showErrors.value = '';
  const success = await authStore.signInWithOtp(targetVal);
  if (success) {
    router.push({ name: 'Login' });
  } else {
    showErrors.value = authStore.error || 'No se pudo crear la cuenta';
  }
};
</script>

<template>
  <AuthLayout>
    <div class="space-y-6">
      <div class="text-center">
        <h3 class="text-xl font-bold text-white leading-snug">Crea tu cuenta</h3>
        <p class="text-xs text-brand-gray mt-1">Conecta con personas afines en un entorno premium.</p>
      </div>

      <!-- Error indicators -->
      <p v-if="showErrors" class="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2.5 rounded-xl text-center">
        {{ showErrors }}
      </p>

      <!-- Toggle Phone / Email -->
      <div class="flex bg-white/5 rounded-xl p-1 select-none">
        <button
          @click="isPhoneAuth = false; showErrors = ''"
          class="flex-1 py-2 text-xs font-bold rounded-lg transition"
          :class="!isPhoneAuth ? 'bg-primary text-white shadow' : 'text-brand-gray hover:text-white'"
        >
          Email
        </button>
        <button
          @click="isPhoneAuth = true; showErrors = ''"
          class="flex-1 py-2 text-xs font-bold rounded-lg transition"
          :class="isPhoneAuth ? 'bg-primary text-white shadow' : 'text-brand-gray hover:text-white'"
        >
          Teléfono
        </button>
      </div>

      <!-- Inputs -->
      <div class="space-y-4">
        <!-- Email Input -->
        <div v-if="!isPhoneAuth" class="relative">
          <EnvelopeIcon class="w-5 h-5 text-brand-gray absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="email"
            v-model="email"
            placeholder="Ingresa tu correo"
            class="w-full glass-input rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium"
            @keyup.enter="handleRegister"
          />
        </div>

        <!-- Phone Input -->
        <div v-else class="relative">
          <PhoneIcon class="w-5 h-5 text-brand-gray absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="tel"
            v-model="phone"
            placeholder="+57 300 123 4567"
            class="w-full glass-input rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium"
            @keyup.enter="handleRegister"
          />
        </div>

        <!-- Terms and conditions checklist -->
        <div class="flex items-start gap-2.5 px-1 py-1 select-none">
          <input
            type="checkbox"
            id="terms"
            checked
            class="rounded bg-white/5 border border-white/10 text-primary focus:ring-primary/20 mt-0.5"
          />
          <label for="terms" class="text-[10px] text-brand-gray leading-normal">
            Al registrarte aceptas nuestros <a href="#" class="text-accent underline font-semibold">Términos de Servicio</a> y la <a href="#" class="text-accent underline font-semibold">Política de Privacidad</a>.
          </label>
        </div>

        <button
          @click="handleRegister"
          :disabled="authStore.loading"
          class="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-98 transition duration-200"
        >
          {{ authStore.loading ? 'Registrando...' : 'Registrarse Gratis' }}
        </button>
      </div>

      <div class="text-center text-xs text-brand-gray mt-4 select-none">
        ¿Ya tienes cuenta?
        <router-link to="/login" class="text-accent font-bold hover:underline">Inicia sesión</router-link>
      </div>
    </div>
  </AuthLayout>
</template>
