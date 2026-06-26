<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useExploreStore } from '../../stores/explore';
import { useChatStore } from '../../stores/chat';
import UserCard from './UserCard.vue';
import {
  ArrowPathIcon,
  XMarkIcon,
  StarIcon,
  HeartIcon,
  BoltIcon
} from '@heroicons/vue/24/solid';

const exploreStore = useExploreStore();
const chatStore = useChatStore();

// Swipe Gestures state
const isDragging = ref(false);
const startX = ref(0);
const startY = ref(0);
const offsetX = ref(0);
const offsetY = ref(0);
const cardElement = ref<HTMLElement | null>(null);

// Match Modal overlay state
const matchData = ref<any | null>(null);
const matchMessage = ref('');
const isSendingMatchMsg = ref(false);

const cardStyle = computed(() => {
  if (!isDragging.value) {
    return {
      transform: 'translate3d(0, 0, 0) rotate(0deg)',
      transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    };
  }
  
  // Rotate card slightly as user drags left/right
  const rotate = (offsetX.value / 15);
  return {
    transform: `translate3d(${offsetX.value}px, ${offsetY.value}px, 0) rotate(${rotate}deg)`,
    transition: 'none',
    cursor: 'grabbing'
  };
});

// Opacities for LIKE / NOPE badges
const badgeOpacity = computed(() => {
  const limit = 100;
  const x = offsetX.value;
  const y = offsetY.value;
  
  return {
    like: Math.min(1, Math.max(0, x / limit)),
    nope: Math.min(1, Math.max(0, -x / limit)),
    super: Math.min(1, Math.max(0, -y / limit))
  };
});

// Gesture Handlers
const onPointerDown = (e: PointerEvent) => {
  isDragging.value = true;
  startX.value = e.clientX;
  startY.value = e.clientY;
  
  if (cardElement.value) {
    cardElement.value.setPointerCapture(e.pointerId);
  }
};

const onPointerMove = (e: PointerEvent) => {
  if (!isDragging.value) return;
  offsetX.value = e.clientX - startX.value;
  offsetY.value = e.clientY - startY.value;
};

const onPointerUp = async (e: PointerEvent) => {
  if (!isDragging.value) return;
  isDragging.value = false;
  
  if (cardElement.value) {
    cardElement.value.releasePointerCapture(e.pointerId);
  }

  const threshold = 120;
  
  if (offsetX.value > threshold) {
    // Swipe Right (Like)
    await handleSwipeAction('right');
  } else if (offsetX.value < -threshold) {
    // Swipe Left (Nope)
    await handleSwipeAction('left');
  } else if (offsetY.value < -threshold) {
    // Swipe Up (Superlike)
    await handleSwipeAction('up');
  } else {
    // Snap back
    offsetX.value = 0;
    offsetY.value = 0;
  }
};

// Programmatic swipe buttons
const triggerSwipe = async (direction: 'left' | 'right' | 'up') => {
  const currentCard = exploreStore.currentCard;
  if (!currentCard) return;

  const duration = 500;
  isDragging.value = false;
  
  // Animate card flying out of the screen
  if (direction === 'right') {
    offsetX.value = 600;
    offsetY.value = 0;
  } else if (direction === 'left') {
    offsetX.value = -600;
    offsetY.value = 0;
  } else if (direction === 'up') {
    offsetX.value = 0;
    offsetY.value = -600;
  }

  // Wait for transition animation to complete
  setTimeout(async () => {
    await handleSwipeAction(direction);
  }, 150);
};

const handleSwipeAction = async (direction: 'left' | 'right' | 'up') => {
  const result = await exploreStore.swipe(direction);
  
  // Reset card translation offsets
  offsetX.value = 0;
  offsetY.value = 0;
  
  // If we have a Match, open overlay
  if (result && result.match) {
    matchData.value = result.match;
  }
};

// Send message from Match modal
const sendQuickMatchMsg = async () => {
  if (!matchData.value || !matchMessage.value.trim()) return;
  isSendingMatchMsg.value = true;
  
  // Activate conversation in chat store
  chatStore.activeMatchId = matchData.value.id;
  await chatStore.sendMessage(matchMessage.value);
  
  isSendingMatchMsg.value = false;
  matchMessage.value = '';
  matchData.value = null; // close modal
};
</script>

<template>
  <div class="flex flex-col items-center justify-center flex-1 max-w-sm w-full mx-auto relative h-[80vh] md:h-[75vh]">
    <!-- Card Container -->
    <div class="relative w-full h-[82%] sm:h-[85%] shrink-0">
      <!-- Background / Next Card (Depth overlay) -->
      <div
        v-if="exploreStore.currentIndex + 1 < exploreStore.profiles.length"
        class="absolute inset-0 w-full h-full scale-[0.95] translate-y-3 opacity-60 pointer-events-none rounded-[30px] border border-white/5 bg-zinc-900 shadow-md transition-all duration-300"
      >
        <UserCard :profile="exploreStore.profiles[exploreStore.currentIndex + 1]" />
      </div>

      <!-- Active / Front Card -->
      <div
        v-if="exploreStore.hasMoreCards"
        ref="cardElement"
        class="absolute inset-0 w-full h-full touch-none z-20"
        :style="cardStyle"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
      >
        <UserCard :profile="exploreStore.currentCard!" />

        <!-- Floating Action Indicators (Pill badges overlay) -->
        <!-- LIKE -->
        <div
          class="absolute top-24 left-8 -rotate-12 border-4 border-green-500 text-green-500 font-extrabold uppercase text-2xl tracking-widest px-4 py-1.5 rounded-xl pointer-events-none transition-all"
          :style="{ opacity: badgeOpacity.like }"
        >
          LIKE
        </div>
        <!-- NOPE -->
        <div
          class="absolute top-24 right-8 rotate-12 border-4 border-red-500 text-red-500 font-extrabold uppercase text-2xl tracking-widest px-4 py-1.5 rounded-xl pointer-events-none transition-all"
          :style="{ opacity: badgeOpacity.nope }"
        >
          NOPE
        </div>
        <!-- SUPERLIKE -->
        <div
          class="absolute bottom-28 left-1/2 -translate-x-1/2 border-4 border-primary text-primary font-extrabold uppercase text-xl tracking-widest px-4 py-1.5 rounded-xl pointer-events-none transition-all"
          :style="{ opacity: badgeOpacity.super }"
        >
          SUPERLIKE
        </div>
      </div>

      <!-- Out of cards / Empty placeholder -->
      <div
        v-else
        class="absolute inset-0 w-full h-full glass-panel border border-white/10 rounded-[30px] flex flex-col justify-center items-center p-8 text-center"
      >
        <div class="relative w-20 h-20 bg-gradient-to-tr from-primary to-accent rounded-full flex items-center justify-center shadow-lg mb-6 animate-pulse-slow">
          <BoltIcon class="w-10 h-10 text-white" />
        </div>
        <h3 class="text-xl font-bold text-white mb-2">Has visto todos los perfiles</h3>
        <p class="text-xs text-brand-gray leading-relaxed max-w-xs mb-6">
          Vuelve más tarde o actualiza para ver nuevos usuarios cerca tuyo.
        </p>
        <button
          @click="exploreStore.fetchProfiles"
          class="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-xs px-5 py-2.5 rounded-xl transition-all duration-200"
        >
          Recargar Perfiles
        </button>
      </div>
    </div>

    <!-- Swipe Action Button Dock -->
    <div v-if="exploreStore.hasMoreCards" class="flex justify-center items-center gap-4.5 mt-5.5 z-30 select-none">
      <!-- Rewind / Reset -->
      <button
        @click="exploreStore.fetchProfiles"
        class="flex items-center justify-center w-11 h-11 rounded-full bg-white/5 border border-white/5 text-amber-400/90 hover:bg-white/10 active:scale-95 transition-all duration-200 shadow-md"
        title="Recargar"
      >
        <ArrowPathIcon class="w-5 h-5" />
      </button>

      <!-- Dislike -->
      <button
        @click="triggerSwipe('left')"
        class="flex items-center justify-center w-14 h-14 rounded-full bg-[#18181B]/80 border border-white/10 text-red-500 hover:bg-red-500/10 active:scale-90 transition-all duration-200 shadow-lg"
        title="Dislike"
      >
        <XMarkIcon class="w-7 h-7" />
      </button>

      <!-- Superlike -->
      <button
        @click="triggerSwipe('up')"
        class="flex items-center justify-center w-12 h-12 rounded-full bg-[#18181B]/80 border border-white/10 text-primary hover:bg-primary/10 active:scale-90 transition-all duration-200 shadow-lg animate-float"
        title="Superlike"
      >
        <StarIcon class="w-6 h-6" />
      </button>

      <!-- Like -->
      <button
        @click="triggerSwipe('right')"
        class="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-primary to-accent text-white hover:opacity-90 active:scale-90 transition-all duration-200 shadow-lg hover:shadow-primary/30"
        title="Like"
      >
        <HeartIcon class="w-7 h-7" />
      </button>

      <!-- Boost (Visual upgrade mock) -->
      <router-link
        to="/app/premium"
        class="flex items-center justify-center w-11 h-11 rounded-full bg-white/5 border border-white/5 text-purple-400 hover:bg-white/10 active:scale-95 transition-all duration-200 shadow-md"
        title="Premium Boost"
      >
        <BoltIcon class="w-5 h-5" />
      </router-link>
    </div>

    <!-- Match Modal Overlay (Unicorn Dating Screen) -->
    <transition name="modal-fade">
      <div v-if="matchData" class="fixed inset-0 bg-[#09090B]/90 backdrop-blur-xl z-50 flex items-center justify-center px-4 py-8">
        <div class="relative w-full max-w-md text-center p-6 bg-gradient-to-b from-[#18181B] to-[#09090B] border border-white/10 rounded-[35px] shadow-2xl overflow-hidden">
          
          <!-- Decorative Glowing background particle -->
          <div class="absolute -top-32 -left-32 w-64 h-64 bg-primary/20 rounded-full blur-[90px]"></div>
          <div class="absolute -bottom-32 -right-32 w-64 h-64 bg-accent/20 rounded-full blur-[90px]"></div>

          <!-- Close button -->
          <button @click="matchData = null" class="absolute top-5 right-5 text-brand-gray hover:text-white transition">
            <XMarkIcon class="w-6 h-6" />
          </button>

          <!-- Sparks Header -->
          <div class="mt-6 flex flex-col items-center">
            <div class="inline-flex items-center gap-1.5 bg-gradient-to-r from-primary to-accent px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest text-white shadow-lg animate-pulse">
              <StarIcon class="w-4 h-4 text-white" />
              ¡Es una conexión!
            </div>
            <h2 class="text-4xl font-black text-white mt-4 tracking-tighter text-glow">
              ¡HICISTE MATCH!
            </h2>
            <p class="text-xs text-brand-gray mt-2 max-w-xs">
              Tú y {{ matchData.profile?.display_name }} se gustan mutuamente.
            </p>
          </div>

          <!-- Matching Avatars -->
          <div class="flex items-center justify-center gap-6 my-8 relative">
            <!-- Current User Avatar -->
            <div class="relative">
              <img
                :src="chatStore.matches.find(m => m.id === matchData.id)?.profile1_id === matchData.profile1_id ? 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200' : matchData.profile?.photos?.[0]?.url"
                alt="Your photo"
                class="w-24 h-24 rounded-full object-cover border-4 border-primary shadow-xl"
              />
              <span class="absolute -bottom-1 -right-1 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">TÚ</span>
            </div>

            <!-- Heart spacer with pulse -->
            <div class="w-10 h-10 rounded-full bg-accent/20 border border-accent/35 flex items-center justify-center animate-bounce z-10 shrink-0">
              <HeartIcon class="w-5 h-5 text-accent" />
            </div>

            <!-- Matched Partner Avatar -->
            <div class="relative">
              <img
                :src="matchData.profile?.photos?.[0]?.url"
                alt="Partner photo"
                class="w-24 h-24 rounded-full object-cover border-4 border-accent shadow-xl"
              />
              <span class="absolute -bottom-1 -left-1 bg-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-full">ELLA</span>
            </div>
          </div>

          <!-- Icebreaker prompt / Quick Message Box -->
          <div class="space-y-4">
            <input
              type="text"
              v-model="matchMessage"
              placeholder="Escribe un mensaje creativo..."
              class="w-full glass-input rounded-2xl px-5 py-3.5 text-sm font-medium focus:ring-primary focus:border-primary text-center"
              @keyup.enter="sendQuickMatchMsg"
            />
            
            <div class="flex flex-col gap-2.5">
              <button
                @click="sendQuickMatchMsg"
                :disabled="!matchMessage.trim() || isSendingMatchMsg"
                class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm transition-all duration-300 hover:opacity-95 shadow-lg"
              >
                {{ isSendingMatchMsg ? 'Enviando...' : 'Enviar Mensaje' }}
              </button>
              
              <button
                @click="matchData = null"
                class="w-full py-3 rounded-2xl bg-white/5 border border-white/5 text-white font-medium text-xs hover:bg-white/10 transition"
              >
                Seguir Deslizando
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
