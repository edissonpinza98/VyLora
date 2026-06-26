<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import AuthLayout from '../layouts/AuthLayout.vue';
import { EnvelopeIcon, KeyIcon } from '@heroicons/vue/24/solid';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const otpCode = ref('');
const isOtpStep = ref(false);
const showErrors = ref('');

const handleRequestOtp = async () => {
  if (!email.value || !email.value.includes('@')) {
    showErrors.value = 'Por favor ingresa un correo electrónico válido';
    return;
  }
  showErrors.value = '';
  const success = await authStore.signInWithOtp(email.value);
  if (success) {
    isOtpStep.value = true;
  } else {
    showErrors.value = authStore.error || 'No se pudo enviar el código';
  }
};

const handleVerifyOtp = async () => {
  if (otpCode.value.length < 6) {
    showErrors.value = 'El código debe tener 6 dígitos';
    return;
  }
  showErrors.value = '';
  const success = await authStore.verifyOtp(otpCode.value);
  if (success) {
    if (authStore.isOnboardingCompleted) {
      router.push('/app/home');
    } else {
      router.push('/onboarding');
    }
  } else {
    showErrors.value = authStore.error || 'Código incorrecto';
  }
};

const handleOAuthLogin = async (provider: 'google' | 'facebook' | 'apple') => {
  const success = await authStore.signInWithOAuth(provider);
  if (success) {
    if (authStore.isOnboardingCompleted) {
      router.push('/app/home');
    } else {
      router.push('/onboarding');
    }
  }
};
</script>

<template>
  <AuthLayout>
    <!-- STEP 1: Request OTP -->
    <div v-if="!isOtpStep" class="space-y-6">
      <div class="text-center">
        <h3 class="text-xl font-bold text-white leading-snug">Te damos la bienvenida</h3>
        <p class="text-xs text-brand-gray mt-1">Conéctate de forma segura con tu cuenta.</p>
      </div>

      <!-- Error indicator -->
      <p v-if="showErrors" class="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2.5 rounded-xl text-center">
        {{ showErrors }}
      </p>

      <!-- Input -->
      <div class="space-y-4">
        <div class="relative">
          <EnvelopeIcon class="w-5 h-5 text-brand-gray absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="email"
            v-model="email"
            placeholder="Tu correo electrónico"
            class="w-full glass-input rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium"
            @keyup.enter="handleRequestOtp"
          />
        </div>

        <button
          @click="handleRequestOtp"
          :disabled="authStore.loading"
          class="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-98 transition duration-200"
        >
          {{ authStore.loading ? 'Enviando código...' : 'Ingresar con Correo' }}
        </button>
      </div>

      <!-- Divider -->
      <div class="flex items-center gap-3 select-none">
        <span class="h-[1px] bg-white/10 flex-1"></span>
        <span class="text-[10px] text-brand-gray font-semibold uppercase tracking-wider">o continuar con</span>
        <span class="h-[1px] bg-white/10 flex-1"></span>
      </div>

      <!-- OAuth Buttons -->
      <div class="grid grid-cols-3 gap-3">
        <button
          @click="handleOAuthLogin('google')"
          class="flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 active:scale-95 transition"
          title="Google"
        >
          <img src="https://auth.supabase.zapt.ai/v1/auth/providers/google.svg" class="w-5 h-5" alt="Google" />
        </button>
        <button
          @click="handleOAuthLogin('apple')"
          class="flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 active:scale-95 transition"
          title="Apple"
        >
          <img src="https://auth.supabase.zapt.ai/v1/auth/providers/apple.svg" class="w-5 h-5 invert" alt="Apple" />
        </button>
        <button
          @click="handleOAuthLogin('facebook')"
          class="flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 active:scale-95 transition"
          title="Facebook"
        >
          <img src="https://auth.supabase.zapt.ai/v1/auth/providers/facebook.svg" class="w-5 h-5" alt="Facebook" />
        </button>
      </div>

      <div class="text-center text-xs text-brand-gray mt-4 leading-normal select-none">
        ¿No tienes cuenta?
        <router-link to="/register" class="text-accent font-bold hover:underline">Regístrate gratis</router-link>
      </div>
    </div>

    <!-- STEP 2: Verify OTP code -->
    <div v-else class="space-y-6">
      <div class="text-center">
        <h3 class="text-xl font-bold text-white leading-snug">Ingresa el código</h3>
        <p class="text-xs text-brand-gray mt-1 leading-relaxed">
          Hemos enviado un código temporal a <br>
          <strong class="text-white font-medium">{{ email }}</strong>
        </p>
      </div>

      <!-- Error indicator -->
      <p v-if="showErrors" class="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2.5 rounded-xl text-center">
        {{ showErrors }}
      </p>

      <div class="space-y-4">
        <div class="relative">
          <KeyIcon class="w-5 h-5 text-brand-gray absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            v-model="otpCode"
            placeholder="Código de 6 dígitos"
            maxlength="6"
            class="w-full glass-input rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium tracking-[8px] text-center"
            @keyup.enter="handleVerifyOtp"
          />
        </div>

        <button
          @click="handleVerifyOtp"
          :disabled="authStore.loading"
          class="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-98 transition duration-200"
        >
          {{ authStore.loading ? 'Verificando...' : 'Verificar e Ingresar' }}
        </button>
      </div>

      <div class="flex justify-between items-center text-xs text-brand-gray">
        <button @click="isOtpStep = false" class="hover:underline">Volver</button>
        <button @click="handleRequestOtp" class="text-accent font-semibold hover:underline">Reenviar código</button>
      </div>
    </div>
  </AuthLayout>
</template>
