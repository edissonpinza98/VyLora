<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useGamificationStore } from '../stores/gamification';
import {
  SparklesIcon,
  CheckIcon,
  BoltIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/vue/24/solid';

const authStore = useAuthStore();
const gamificationStore = useGamificationStore();

const isCheckoutOpen = ref(false);
const isProcessingPayment = ref(false);
const paymentCompleted = ref(false);

const isPremiumActive = computed(() => {
  if (!authStore.profile?.premium_until) return false;
  const expiry = new Date(authStore.profile.premium_until);
  return expiry.getTime() > Date.now();
});

const handleCheckout = () => {
  isCheckoutOpen.value = true;
  paymentCompleted.value = false;
  isProcessingPayment.value = false;
};

const processPaymentSim = () => {
  isProcessingPayment.value = true;
  setTimeout(() => {
    isProcessingPayment.value = false;
    paymentCompleted.value = true;
    
    // Unlock Premium locally
    if (authStore.profile) {
      authStore.profile.premium_until = new Date(Date.now() + 3600000 * 24 * 30).toISOString(); // 30 days
      localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(authStore.profile));
    }
    
    // Award XP
    gamificationStore.addXp(300);
    gamificationStore.checkAndUnlockBadge('verified_user');
    
    gamificationStore.triggerToast({
      id: 'prem_' + Date.now(),
      type: 'achievement',
      title: '¡Suscripción Premium Activada!',
      content: 'Disfruta de Vylora sin límites.',
      xp: 300,
      icon: 'SparklesIcon'
    });
  }, 2500);
};

const premiumFeatures = [
  { title: 'IA Rompehielos Ilimitada', desc: 'Recibe sugerencias ilimitadas para tus conversaciones sin costo de puntos.', icon: ChatBubbleLeftRightIcon },
  { title: 'Ver Quién te dio Like', desc: 'Desbloquea la pila de likes y conecta directamente con quien ya te eligió.', icon: SparklesIcon },
  { title: 'Boost Perfil Semanal', desc: 'Destaca tu tarjeta en las búsquedas locales y obtén hasta 5 veces más matches.', icon: BoltIcon },
  { title: 'Filtros de Búsqueda Avanzados', desc: 'Filtra por hábitos, deseos de hijos, mascotas y compatibilidad exacta.', icon: ShieldCheckIcon }
];
</script>

<template>
  <div class="space-y-6 max-w-lg mx-auto">
    <!-- Header -->
    <div>
      <h2 class="text-3xl font-extrabold text-white tracking-tight">Vylora Premium</h2>
      <p class="text-xs text-brand-gray mt-1">Lleva tus conexiones al siguiente nivel con el plan definitivo.</p>
    </div>

    <!-- Active status banner -->
    <div
      v-if="isPremiumActive"
      class="glass-panel border border-emerald-500/20 bg-emerald-950/10 p-5 rounded-[26px] flex items-center gap-4 text-left select-none animate-fade"
    >
      <div class="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
        <SparklesIcon class="w-6 h-6 text-emerald-400" />
      </div>
      <div>
        <h4 class="text-sm font-bold text-white">Tienes Vylora Premium Activado</h4>
        <p class="text-[10px] text-brand-gray mt-0.5 font-light leading-normal">
          Tu plan de privilegios está activo hasta el {{ authStore.profile?.premium_until ? new Date(authStore.profile.premium_until).toLocaleDateString() : '' }}.
        </p>
      </div>
    </div>

    <!-- Premium details pricing card -->
    <div
      v-else
      class="glass-panel border border-white/10 bg-gradient-to-b from-[#18181B] to-[#09090B] rounded-[30px] p-6 text-center relative overflow-hidden"
    >
      <!-- Background glows -->
      <div class="absolute -top-32 -right-32 w-64 h-64 bg-accent/25 rounded-full blur-[90px]"></div>

      <div class="flex justify-center mb-4">
        <div class="relative w-14 h-14 bg-gradient-to-tr from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg">
          <SparklesIcon class="w-7 h-7 text-white animate-pulse" />
        </div>
      </div>

      <span class="text-[10px] font-bold text-accent uppercase tracking-widest bg-accent/15 border border-accent/20 px-3.5 py-1 rounded-full">
        Acceso Ilimitado
      </span>
      
      <h3 class="text-2xl font-black text-white mt-4 tracking-tight">VYLORA CLUB PREMIUM</h3>
      
      <div class="flex items-baseline justify-center gap-1.5 mt-2.5">
        <span class="text-3xl font-black text-white">$9.99</span>
        <span class="text-xs text-brand-gray">/ mes</span>
      </div>

      <!-- Feature checklist -->
      <div class="mt-6 space-y-3.5 text-left border-t border-white/5 pt-6">
        <div
          v-for="feat in premiumFeatures"
          :key="feat.title"
          class="flex gap-3 items-start select-none"
        >
          <component :is="feat.icon" class="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <h5 class="text-xs font-bold text-white leading-tight">{{ feat.title }}</h5>
            <p class="text-[10px] text-brand-gray mt-0.5 leading-normal font-light">{{ feat.desc }}</p>
          </div>
        </div>
      </div>

      <button
        @click="handleCheckout"
        class="w-full py-4 rounded-2xl bg-gradient-to-r from-primary via-[#A855F7] to-accent text-white font-bold text-sm shadow-xl mt-6 active:scale-95 transition hover:opacity-95"
      >
        Obtener Premium Ahora
      </button>
    </div>

    <!-- Payment simulation modal overlay -->
    <transition name="fade">
      <div v-if="isCheckoutOpen" class="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div class="relative w-full max-w-sm bg-[#18181B] border border-white/10 rounded-[35px] p-6 text-center shadow-2xl overflow-hidden flex flex-col justify-between min-h-[360px]">
          <!-- Close button -->
          <button
            @click="isCheckoutOpen = false"
            :disabled="isProcessingPayment"
            class="absolute top-5 right-5 text-brand-gray hover:text-white disabled:opacity-40"
          >
            X
          </button>

          <!-- Step 1: Processing Payment -->
          <div v-if="isProcessingPayment" class="my-auto flex flex-col items-center justify-center gap-4">
            <div class="w-12 h-12 rounded-full border-4 border-accent border-t-transparent animate-spin"></div>
            <h4 class="text-sm font-bold text-white uppercase tracking-wider animate-pulse">Procesando pago seguro...</h4>
            <p class="text-[11px] text-brand-gray font-light">Estamos verificando la transacción con tu banco.</p>
          </div>

          <!-- Step 2: Payment Completed -->
          <div v-else-if="paymentCompleted" class="my-auto flex flex-col items-center justify-center gap-4 animate-fade">
            <div class="w-14 h-14 bg-emerald-500/20 border border-emerald-500/35 rounded-full flex items-center justify-center shadow-lg">
              <CheckIcon class="w-8 h-8 text-emerald-400" />
            </div>
            <h3 class="text-xl font-black text-white">¡COMPRA EXITOSA!</h3>
            <p class="text-xs text-brand-gray max-w-xs leading-normal font-light">
              Bienvenido al Club Vylora Premium. Todas las funciones exclusivas han sido desbloqueadas y has ganado <strong class="text-white">+300 XP</strong>.
            </p>
            <button
              @click="isCheckoutOpen = false"
              class="w-full mt-4 py-3 bg-gradient-to-r from-primary to-accent text-white font-bold text-xs rounded-xl active:scale-95 transition"
            >
              Comenzar a Explorar
            </button>
          </div>

          <!-- Step 0: Initial card details confirmation -->
          <div v-else class="my-auto space-y-6 text-left">
            <div class="text-center">
              <h3 class="text-lg font-black text-white tracking-tight">Confirmar Suscripción</h3>
              <p class="text-xs text-brand-gray mt-1 leading-normal font-light">Pago simulado mediante tarjeta de crédito virtual.</p>
            </div>

            <!-- Simulated Credit Card preview -->
            <div class="bg-gradient-to-br from-primary via-purple-700 to-accent p-5 rounded-2xl shadow-lg text-white font-mono flex flex-col justify-between h-36">
              <div class="flex justify-between items-start">
                <span class="text-[10px] font-bold uppercase tracking-wider">VYLORA CLUB</span>
                <span class="text-xs font-semibold">PREMIUM</span>
              </div>
              <div class="text-base tracking-widest my-2">
                4000 1234 5678 9010
              </div>
              <div class="flex justify-between items-end text-[9px] uppercase">
                <div>
                  <span class="block text-[7px] text-white/60">Propietario</span>
                  <span>{{ authStore.profile?.display_name }}</span>
                </div>
                <div>
                  <span class="block text-[7px] text-white/60">Vence</span>
                  <span>12 / 29</span>
                </div>
              </div>
            </div>

            <button
              @click="processPaymentSim"
              class="w-full py-4 bg-gradient-to-r from-primary to-accent text-white font-bold text-sm rounded-2xl shadow-lg active:scale-95 transition text-center flex items-center justify-center gap-1.5"
            >
              <CheckIcon class="w-5 h-5 text-white" />
              Pagar $9.99 con Tarjeta Virtual
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
