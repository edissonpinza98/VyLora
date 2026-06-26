<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useChatStore } from '../stores/chat';
import { useAuthStore } from '../stores/auth';
import {
  SparklesIcon,
  CheckBadgeIcon,
  HeartIcon
} from '@heroicons/vue/24/solid';

const chatStore = useChatStore();
const authStore = useAuthStore();
const router = useRouter();

onMounted(async () => {
  await chatStore.fetchMatches();
});

const openChat = (matchId: string) => {
  router.push(`/app/chat/${matchId}`);
};

// Pending Likes (blurred preview for premium simulation)
const mockPendingLikes = [
  { id: 'l1', name: 'Laura', age: 22, image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120' },
  { id: 'l2', name: 'Natalia', age: 25, image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120' }
];

const formatMessageTime = (isoString?: string) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  const diff = Date.now() - d.getTime();
  
  if (diff < 3600000) {
    const mins = Math.floor(diff / 60000);
    return mins <= 1 ? 'Ahora' : `Hace ${mins} min`;
  }
  
  if (diff < 86400000) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const getLastMessagePreview = (matchId: string) => {
  const messages = chatStore.messages[matchId] || [];
  if (messages.length === 0) return '¡Es un match! Inicia la conversación...';
  
  const last = messages[messages.length - 1];
  if (last.type === 'photo') return '📷 Foto enviada';
  if (last.type === 'audio') return '🎤 Nota de audio';
  
  return last.content;
};
</script>

<template>
  <div class="space-y-6 max-w-lg mx-auto">
    <div>
      <h2 class="text-3xl font-extrabold text-white tracking-tight">Matches y Chats</h2>
      <p class="text-xs text-brand-gray mt-1">Mantén el contacto con tus conexiones y chatea en tiempo real.</p>
    </div>

    <!-- Match bubbles / New connections -->
    <div class="space-y-3">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Nuevas Conexiones</span>
      <div class="flex gap-4 overflow-x-auto pb-1.5 select-none scrollbar-none">
        <!-- Blurred Likes received premium teaser -->
        <router-link
          to="/app/premium"
          class="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
        >
          <div class="w-14 h-14 rounded-full bg-gradient-to-tr from-primary/30 to-accent/30 border border-accent/40 flex items-center justify-center relative shadow">
            <HeartIcon class="w-6 h-6 text-accent animate-pulse" />
            <!-- Blurred tiny overlay avatars -->
            <div class="absolute inset-0 rounded-full overflow-hidden blur-[4px] opacity-40">
              <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=60" class="w-full h-full object-cover" />
            </div>
            <!-- Count badge -->
            <span class="absolute -top-1 -right-1 bg-accent text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#09090B]">
              +2
            </span>
          </div>
          <span class="text-[10px] text-accent font-bold group-hover:underline">Le gustas</span>
        </router-link>

        <!-- Real Match connections waiting for message -->
        <div
          v-for="match in chatStore.matches"
          :key="match.id"
          @click="openChat(match.id)"
          class="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <div class="relative shrink-0">
            <!-- Story border if unread, normal otherwise -->
            <div class="p-[2px] rounded-full" :class="match.unreadCount && match.unreadCount > 0 ? 'bg-gradient-to-tr from-primary to-accent' : 'bg-white/10'">
              <img
                :src="match.profile?.photos?.[0]?.url"
                alt="Avatar"
                class="w-13 h-13 rounded-full object-cover border border-[#09090B]"
              />
            </div>
            <span
              v-if="match.unreadCount && match.unreadCount > 0"
              class="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-accent border-2 border-[#09090B]"
            ></span>
          </div>
          <span class="text-[10px] text-[#E2E2E7] font-medium">{{ match.profile?.display_name }}</span>
        </div>
      </div>
    </div>

    <!-- Active Conversations Feed -->
    <div class="space-y-3">
      <span class="text-[10px] font-bold text-brand-gray/60 uppercase tracking-widest pl-1 block">Conversaciones Recientes</span>
      <div v-if="chatStore.matches.length > 0" class="space-y-2.5">
        <div
          v-for="match in chatStore.matches"
          :key="match.id"
          @click="openChat(match.id)"
          class="glass-panel border border-white/5 hover:border-white/10 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition duration-200"
        >
          <div class="flex items-center gap-3.5 min-w-0">
            <!-- Avatar -->
            <div class="relative shrink-0">
              <img
                :src="match.profile?.photos?.[0]?.url"
                alt="Avatar"
                class="w-12 h-12 rounded-full object-cover border border-white/10"
              />
              <div class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#18181B] bg-emerald-500"></div>
            </div>

            <!-- Name and Msg text -->
            <div class="text-left min-w-0">
              <div class="flex items-center gap-1.5">
                <h4 class="text-sm font-bold text-white leading-none">{{ match.profile?.display_name }}</h4>
                <CheckBadgeIcon v-if="match.profile?.verification_status === 'verified'" class="w-3.5 h-3.5 text-[#7C3AED]" />
              </div>
              
              <!-- Typing Simulation or text -->
              <span v-if="chatStore.typingIndicators[match.id]" class="text-xs text-accent font-semibold flex items-center gap-1 mt-1">
                Escribiendo
                <!-- Typing bubble simulation -->
                <span class="flex gap-0.5 items-center">
                  <span class="w-1 h-1 bg-accent rounded-full animate-ping"></span>
                  <span class="w-1 h-1 bg-accent rounded-full animate-ping [animation-delay:0.2s]"></span>
                </span>
              </span>
              <p v-else class="text-xs text-brand-gray mt-1.5 truncate max-w-[200px] font-light">
                {{ getLastMessagePreview(match.id) }}
              </p>
            </div>
          </div>

          <!-- Unread indicator or date metadata -->
          <div class="flex flex-col items-end gap-1.5 shrink-0 select-none">
            <span class="text-[9px] text-brand-gray/80">
              {{ formatMessageTime(match.last_message_at) }}
            </span>
            <span
              v-if="match.unreadCount && match.unreadCount > 0"
              class="bg-accent text-white text-[9px] font-bold px-2 py-0.5 rounded-full"
            >
              {{ match.unreadCount }}
            </span>
          </div>
        </div>
      </div>

      <!-- No conversations placeholder -->
      <div v-else class="text-center py-12 glass-panel border border-white/5 rounded-2xl">
        <HeartIcon class="w-8 h-8 text-brand-gray/30 mx-auto mb-3" />
        <p class="text-sm text-brand-gray">Aún no tienes chats activos. ¡Haz match en Descubrir!</p>
      </div>
    </div>
  </div>
</template>
