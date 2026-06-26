<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useExploreStore } from '../stores/explore';
import { useAuthStore } from '../stores/auth';
import { useChatStore } from '../stores/chat';
import {
  SparklesIcon,
  MapPinIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/vue/24/solid';

const exploreStore = useExploreStore();
const authStore = useAuthStore();
const chatStore = useChatStore();
const router = useRouter();

const selectedCategory = ref('recomendados');
const selectedProfile = ref<any | null>(null);

onMounted(async () => {
  if (exploreStore.profiles.length === 0) {
    await exploreStore.fetchProfiles();
  }
});

// Category mapping
const categories = [
  { id: 'recomendados', name: 'Recomendados' },
  { id: 'cerca', name: 'Cerca de ti' },
  { id: 'intereses', name: 'Mismos Gustos' },
  { id: 'nuevos', name: 'Nuevos' }
];

const filteredProfiles = computed(() => {
  const list = [...exploreStore.profiles];
  const user = authStore.profile;
  
  if (selectedCategory.value === 'nuevos') {
    return list.reverse();
  }
  
  if (selectedCategory.value === 'intereses' && user) {
    // Sort by number of shared interests
    return list.sort((a, b) => {
      const aShared = (a.interests || []).filter(i => user.interests.includes(i)).length;
      const bShared = (b.interests || []).filter(i => user.interests.includes(i)).length;
      return bSecondComp(aShared, bShared, a, b);
    });
  }

  // Base random/recommendations order
  return list;
});

function bSecondComp(aShared: number, bShared: number, a: any, b: any) {
  if (bShared !== aShared) return bShared - aShared;
  return b.age - a.age; // fallback
}

const openDetailsModal = (profile: any) => {
  selectedProfile.value = profile;
};

const closeDetailsModal = () => {
  selectedProfile.value = null;
};

// Start chat from modal details
const startChat = async (partnerProfile: any) => {
  if (!authStore.userId) return;
  
  // Find or create a match locally
  let match = chatStore.matches.find(m => 
    m.profile1_id === partnerProfile.id || m.profile2_id === partnerProfile.id
  );
  
  if (!match) {
    // Create direct match
    const matchId = `match_${Math.random().toString(36).substring(2, 9)}`;
    match = {
      id: matchId,
      profile1_id: authStore.userId,
      profile2_id: partnerProfile.id,
      created_at: new Date().toISOString(),
      last_message_at: new Date().toISOString(),
      profile: partnerProfile,
      unreadCount: 0
    };
    chatStore.matches.unshift(match);
  }

  closeDetailsModal();
  router.push(`/app/chat/${match.id}`);
};
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-3xl font-extrabold text-white tracking-tight">Explorar</h2>
      <p class="text-xs text-brand-gray mt-1">Conoce personas compatibles y haz match directamente.</p>
    </div>

    <!-- Category slider tab bar -->
    <div class="flex gap-2 overflow-x-auto pb-1 select-none scrollbar-none">
      <button
        v-for="cat in categories"
        :key="cat.id"
        @click="selectedCategory = cat.id"
        class="text-xs font-semibold px-4.5 py-2.5 rounded-full border shrink-0 transition duration-200"
        :class="selectedCategory === cat.id
          ? 'bg-primary border-primary text-white shadow shadow-primary/20'
          : 'bg-white/5 border-white/5 text-brand-gray hover:text-white'"
      >
        {{ cat.name }}
      </button>
    </div>

    <!-- Profiles Grid -->
    <div v-if="filteredProfiles.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-4 select-none">
      <div
        v-for="profile in filteredProfiles"
        :key="profile.id"
        @click="openDetailsModal(profile)"
        class="glass-panel border border-white/5 rounded-3xl overflow-hidden shadow-md cursor-pointer hover:border-white/15 hover:shadow-lg transition-all duration-300 relative group aspect-[3/4]"
      >
        <img
          :src="profile.photos?.[0]?.url"
          class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          alt="Profile photo"
        />
        <!-- Gradient Overlay -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>

        <!-- Name age location indicators -->
        <div class="absolute bottom-4 left-4 right-4 text-left">
          <div class="flex items-baseline gap-1">
            <h4 class="text-sm font-bold text-white leading-tight truncate">{{ profile.display_name }}</h4>
            <span class="text-xs text-white/95 font-medium shrink-0">{{ profile.age }}</span>
          </div>
          <div class="flex items-center gap-0.5 text-[9px] text-brand-gray mt-1">
            <MapPinIcon class="w-3 h-3 text-accent shrink-0" />
            <span class="truncate">{{ profile.city }}</span>
          </div>
        </div>

        <!-- Compatibility badge -->
        <div class="absolute top-3 right-3 bg-black/60 backdrop-blur border border-white/10 px-2 py-0.5 rounded-full flex items-center gap-0.5 text-[8px] font-bold text-accent">
          <SparklesIcon class="w-2.5 h-2.5" />
          <span>90% IA</span>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="text-center py-12 glass-panel border border-white/5 rounded-3xl">
      <p class="text-sm text-brand-gray">No encontramos perfiles en esta categoría.</p>
    </div>

    <!-- Detail Expansion Slide Modal -->
    <transition name="fade">
      <div v-if="selectedProfile" class="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <!-- Backdrop Close click -->
        <div class="absolute inset-0" @click="closeDetailsModal"></div>

        <div class="relative w-full max-w-md bg-gradient-to-b from-[#18181B] to-[#09090B] border border-white/10 rounded-[35px] shadow-2xl overflow-hidden z-10 max-h-[85vh] flex flex-col">
          <!-- Close button -->
          <button @click="closeDetailsModal" class="absolute top-5 right-5 z-20 text-brand-gray hover:text-white bg-black/40 p-2 rounded-full transition shadow">
            <XMarkIcon class="w-5 h-5" />
          </button>

          <!-- Top Image cover -->
          <div class="relative h-60 shrink-0">
            <img
              :src="selectedProfile.photos?.[0]?.url"
              class="w-full h-full object-cover"
              alt="Photo"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30"></div>
            
            <div class="absolute bottom-4 left-6">
              <div class="flex items-baseline gap-2">
                <h3 class="text-2xl font-black text-white leading-none">{{ selectedProfile.display_name }}</h3>
                <span class="text-xl font-medium text-white/95 leading-none">{{ selectedProfile.age }}</span>
              </div>
              <p class="text-xs text-brand-gray mt-1 leading-none">{{ selectedProfile.city }}</p>
            </div>
          </div>

          <!-- Body contents -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4 text-left">
            <p class="text-sm text-[#E2E2E7] leading-relaxed font-light">
              {{ selectedProfile.bio }}
            </p>

            <div class="space-y-1.5 border-t border-white/5 pt-3">
              <span class="text-[9px] font-bold text-brand-gray/60 uppercase tracking-widest block">Intereses</span>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="int in selectedProfile.interests"
                  :key="int"
                  class="text-[10px] px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-[#E2E2E7]"
                >
                  {{ int }}
                </span>
              </div>
            </div>

            <!-- Custom statistics compatibility mock -->
            <div class="bg-primary/5 border border-primary/20 p-4 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <span class="text-[10px] font-bold text-primary uppercase tracking-widest block">Compatibilidad Avanzada</span>
                <p class="text-[11px] text-brand-gray mt-1">Intereses compartidos y rasgos de personalidad afines.</p>
              </div>
              <div class="text-2xl font-extrabold text-glow text-primary">
                88%
              </div>
            </div>
          </div>

          <!-- Quick Action Footers -->
          <div class="p-5 border-t border-white/5 bg-black/40 flex gap-3 shrink-0">
            <button
              @click="closeDetailsModal"
              class="flex-1 py-3 text-xs font-semibold rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition active:scale-95"
            >
              Cerrar
            </button>
            <button
              @click="startChat(selectedProfile)"
              class="flex-1 py-3 text-xs font-bold rounded-xl bg-gradient-to-r from-primary to-accent text-white shadow-lg flex justify-center items-center gap-1.5 active:scale-95 transition"
            >
              <ChatBubbleLeftRightIcon class="w-4 h-4" />
              Enviar Mensaje
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
