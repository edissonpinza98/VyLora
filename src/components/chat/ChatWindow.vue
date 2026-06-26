<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useChatStore } from '../../stores/chat';
import { useAuthStore } from '../../stores/auth';
import { useGamificationStore } from '../../stores/gamification';
import IcebreakerPanel from './IcebreakerPanel.vue';
import {
  PaperAirplaneIcon,
  SparklesIcon,
  PhotoIcon,
  MicrophoneIcon,
  ArrowTurnDownLeftIcon,
  TrashIcon,
  PencilIcon,
  FaceSmileIcon,
  CheckIcon,
  ArrowLeftIcon,
  PhoneIcon
} from '@heroicons/vue/24/solid';

const route = useRoute();
const router = useRouter();
const chatStore = useChatStore();
const authStore = useAuthStore();
const gamificationStore = useGamificationStore();

const messageText = ref('');

const showPremiumAlert = () => {
  gamificationStore.triggerToast({
    id: `premium_call_${Date.now()}`,
    type: 'info',
    title: 'Función Premium',
    content: 'Las videollamadas estarán disponibles en la próxima versión premium de Vylora.',
    icon: 'SparklesIcon'
  });
};
const messageContainer = ref<HTMLElement | null>(null);

// Custom states
const isAiPanelOpen = ref(false);
const activeReactionMenuId = ref<string | null>(null);
const replyingToMessageId = ref<string | null>(null);
const editingMessageId = ref<string | null>(null);
const isRecordingVoice = ref(false);

const currentMatch = computed(() => {
  const matchId = (route.params.id as string) || chatStore.activeMatchId;
  return chatStore.matches.find(m => m.id === matchId) || null;
});

const currentMessages = computed(() => {
  const matchId = currentMatch.value?.id;
  if (!matchId) return [];
  return chatStore.messages[matchId] || [];
});

onMounted(async () => {
  const matchId = route.params.id as string;
  if (matchId) {
    await chatStore.fetchMatches();
    await chatStore.fetchMessages(matchId);
    scrollToBottom();
  }
});

// Watch messages length to scroll down
watch(
  () => currentMessages.value.length,
  () => {
    nextTick(() => {
      scrollToBottom();
    });
  }
);

// Watch typing indicators to scroll down
watch(
  () => currentMatch.value ? chatStore.typingIndicators[currentMatch.value.id] : false,
  (isTyping) => {
    if (isTyping) {
      nextTick(() => {
        scrollToBottom();
      });
    }
  }
);

const scrollToBottom = () => {
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
  }
};

const handleSend = async () => {
  if (!messageText.value.trim() || !currentMatch.value) return;

  if (editingMessageId.value) {
    // Edit action
    await chatStore.editMessage(editingMessageId.value, messageText.value);
    editingMessageId.value = null;
  } else {
    // Regular or reply action
    await chatStore.sendMessage(messageText.value, 'text', replyingToMessageId.value);
    replyingToMessageId.value = null;
  }

  messageText.value = '';
};

// Simulation of photo attachment
const simulateSendPhoto = async () => {
  if (!currentMatch.value) return;
  const photoUrl = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400';
  await chatStore.sendMessage(photoUrl, 'photo');
};

// Simulation of voice recording
const toggleVoiceRecord = async () => {
  if (isRecordingVoice.value) {
    // Stop and send
    isRecordingVoice.value = false;
    if (currentMatch.value) {
      await chatStore.sendMessage('Mensaje de audio (0:14)', 'audio');
    }
  } else {
    isRecordingVoice.value = true;
  }
};

const setEditing = (msg: any) => {
  editingMessageId.value = msg.id;
  messageText.value = msg.content;
  replyingToMessageId.value = null;
};

const cancelEdit = () => {
  editingMessageId.value = null;
  messageText.value = '';
};

const selectAiSuggestion = (suggestion: string) => {
  messageText.value = suggestion;
};

const toggleReaction = async (msgId: string, emoji: string) => {
  await chatStore.toggleReaction(msgId, emoji);
  activeReactionMenuId.value = null;
};

const formatTime = (isoString: string) => {
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
</script>

<template>
  <div v-if="currentMatch" class="flex flex-col h-[82vh] md:h-[85vh] glass-panel border border-white/10 rounded-[30px] overflow-hidden relative">
    
    <!-- Header panel -->
    <div class="px-6 py-4 bg-[#18181B]/40 border-b border-white/5 flex items-center justify-between backdrop-blur-lg shrink-0">
      <div class="flex items-center gap-3">
        <!-- Back navigation in mobile -->
        <button @click="router.push('/app/matches')" class="md:hidden text-brand-gray hover:text-white mr-1">
          <ArrowLeftIcon class="w-5 h-5" />
        </button>

        <!-- Avatar -->
        <div class="relative shrink-0">
          <img
            :src="currentMatch.profile?.photos?.[0]?.url"
            alt="Profile Avatar"
            class="w-10 h-10 rounded-full object-cover border border-white/10"
          />
          <div
            class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#18181B] bg-emerald-500"
            :class="{ 'bg-emerald-500': true }"
          ></div>
        </div>

        <div>
          <div class="flex items-center gap-1.5">
            <h4 class="text-sm font-bold text-white leading-tight">{{ currentMatch.profile?.display_name }}</h4>
            <span class="bg-primary/20 text-primary text-[9px] font-bold px-1.5 py-0.5 rounded">LVL {{ currentMatch.profile?.level }}</span>
          </div>
          <span class="text-[10px] text-brand-gray">Activo ahora</span>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="flex gap-2">
        <!-- Call Simulation -->
        <button
          @click="showPremiumAlert"
          class="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-gray hover:text-white transition active:scale-95"
        >
          <PhoneIcon class="w-4 h-4" />
        </button>
        
        <!-- Icebreaker Assistant Trigger -->
        <button
          @click="isAiPanelOpen = !isAiPanelOpen"
          class="flex items-center gap-1 px-3 py-2 rounded-xl bg-gradient-to-tr from-primary to-accent text-white text-xs font-bold shadow-md hover:opacity-90 transition active:scale-95"
        >
          <SparklesIcon class="w-4 h-4 text-white" />
          <span>Rompehielos</span>
        </button>
      </div>
    </div>

    <!-- Messages & AI Drawer Layout -->
    <div class="flex-1 flex min-h-0 relative">
      <!-- Chat feed panel -->
      <div class="flex-1 flex flex-col min-w-0 h-full p-4 relative">
        <div
          ref="messageContainer"
          class="flex-1 overflow-y-auto px-2 space-y-4 pb-4"
        >
          <div
            v-for="msg in currentMessages"
            :key="msg.id"
            class="flex flex-col group relative"
            :class="msg.sender_id === authStore.userId ? 'items-end' : 'items-start'"
          >
            <!-- Replies context bubble -->
            <div
              v-if="msg.replies_to"
              class="text-[10px] text-brand-gray/80 bg-zinc-900 border border-white/5 px-3 py-1 rounded-t-xl max-w-xs -mb-1 truncate border-b-transparent select-none"
            >
              Respondiendo a: {{ currentMessages.find(m => m.id === msg.replies_to)?.content }}
            </div>

            <!-- Message bubble container -->
            <div class="flex items-end gap-1.5 max-w-[75%]">
              
              <!-- Left spacer for delete/edit actions -->
              <div
                v-if="msg.sender_id === authStore.userId"
                class="hidden group-hover:flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition duration-300 mr-1.5 shrink-0"
              >
                <button @click="setEditing(msg)" class="text-brand-gray hover:text-white transition p-1 hover:bg-white/5 rounded" title="Editar">
                  <PencilIcon class="w-3.5 h-3.5" />
                </button>
                <button @click="chatStore.deleteMessage(msg.id)" class="text-brand-gray hover:text-red-400 transition p-1 hover:bg-white/5 rounded" title="Eliminar">
                  <TrashIcon class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Real Message content box -->
              <div
                @dblclick="activeReactionMenuId = msg.id"
                class="rounded-2xl px-4 py-2.5 relative border group-hover:shadow-md cursor-pointer transition-all"
                :class="[
                  msg.sender_id === authStore.userId
                    ? 'bg-primary text-white border-primary/20 rounded-br-none'
                    : 'bg-[#18181B]/55 text-white border-white/5 rounded-bl-none',
                  { 'bg-indigo-900/35 border-primary/30': editingMessageId === msg.id }
                ]"
              >
                <!-- Render types -->
                <p v-if="msg.type === 'text'" class="text-sm font-light leading-relaxed select-text whitespace-pre-wrap">
                  {{ msg.content }}
                </p>
                <img
                  v-else-if="msg.type === 'photo'"
                  :src="msg.content"
                  alt="Chat Photo"
                  class="rounded-xl max-w-xs h-40 object-cover shadow-sm"
                />
                <div v-else-if="msg.type === 'audio'" class="flex items-center gap-3 py-1">
                  <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <MicrophoneIcon class="w-4 h-4 text-accent" />
                  </div>
                  <div class="flex-1 space-y-1">
                    <div class="h-1 bg-white/20 rounded-full w-28 overflow-hidden">
                      <div class="h-full bg-accent w-2/3 rounded-full"></div>
                    </div>
                    <span class="text-[9px] text-brand-gray tracking-wide block">0:14 Audio</span>
                  </div>
                </div>

                <!-- Edited marker -->
                <span v-if="msg.edited_at" class="text-[8px] text-brand-gray/50 block text-right select-none mt-0.5">Editado</span>

                <!-- Reactions indicators -->
                <div
                  v-if="msg.reactions && Object.keys(msg.reactions).length > 0"
                  class="absolute -bottom-2 right-2 flex gap-1 bg-zinc-900/90 border border-white/10 px-1.5 py-0.5 rounded-full text-[10px] shadow z-10 select-none"
                >
                  <span v-for="(userIds, emoji) in msg.reactions" :key="emoji">
                    {{ emoji }} <strong class="text-white font-normal">{{ userIds.length }}</strong>
                  </span>
                </div>
              </div>

              <!-- Right Spacer for Reactions and Reply -->
              <div
                v-if="msg.sender_id !== authStore.userId"
                class="hidden group-hover:flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition duration-300 ml-1.5 shrink-0"
              >
                <button @click="replyingToMessageId = msg.id" class="text-brand-gray hover:text-white transition p-1 hover:bg-white/5 rounded" title="Responder">
                  <ArrowTurnDownLeftIcon class="w-3.5 h-3.5" />
                </button>
                <button @click="activeReactionMenuId = msg.id" class="text-brand-gray hover:text-white transition p-1 hover:bg-white/5 rounded" title="Reaccionar">
                  <FaceSmileIcon class="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            <!-- Meta details (timestamp & read indicators) -->
            <div class="flex items-center gap-1 text-[9px] text-brand-gray mt-1 px-1">
              <span>{{ formatTime(msg.created_at) }}</span>
              <span v-if="msg.sender_id === authStore.userId">
                <CheckIcon class="w-3 h-3 text-brand-gray" :class="{ 'text-primary': msg.status === 'read' }" />
              </span>
            </div>

            <!-- Double-tap / Right-click Reaction Panel overlay -->
            <div
              v-if="activeReactionMenuId === msg.id"
              class="absolute z-30 bg-zinc-900 border border-white/10 rounded-full px-3 py-1.5 shadow-xl flex gap-3 -top-10 left-1/2 -translate-x-1/2 select-none animate-fade"
            >
              <button v-for="emoji in ['❤️', '😂', '😮', '😢', '👍', '🔥']" :key="emoji" @click="toggleReaction(msg.id, emoji)" class="hover:scale-125 transition active:scale-95 text-base">
                {{ emoji }}
              </button>
              <button @click="activeReactionMenuId = null" class="text-brand-gray hover:text-white text-xs px-1 border-l border-white/5">X</button>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div
            v-if="chatStore.typingIndicators[currentMatch.id]"
            class="flex flex-col items-start"
          >
            <div class="bg-[#18181B]/55 border border-white/5 rounded-2xl rounded-bl-none px-4 py-3 max-w-[70%] shadow-sm">
              <!-- Three pulsing dots -->
              <div class="flex items-center gap-1 h-3">
                <span class="w-1.5 h-1.5 bg-brand-gray rounded-full animate-bounce"></span>
                <span class="w-1.5 h-1.5 bg-brand-gray rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span class="w-1.5 h-1.5 bg-brand-gray rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Icebreaker Drawer Panel -->
      <transition name="drawer-fade">
        <div
          v-if="isAiPanelOpen"
          class="absolute md:relative inset-y-0 right-0 w-full md:w-80 bg-zinc-950/95 border-l border-white/5 md:border-white/10 z-30 shrink-0 p-4 transition-all duration-300 backdrop-blur-xl"
        >
          <IcebreakerPanel
            :recipient="currentMatch.profile!"
            :lastMessageText="currentMessages.length > 0 ? currentMessages[currentMessages.length - 1].content : undefined"
            @select-suggestion="selectAiSuggestion"
            @close="isAiPanelOpen = false"
          />
        </div>
      </transition>
    </div>

    <!-- Active context indicators for reply / editing -->
    <div
      v-if="replyingToMessageId || editingMessageId"
      class="px-6 py-2 bg-[#18181B] border-t border-white/5 text-xs text-brand-gray flex justify-between items-center select-none"
    >
      <span v-if="replyingToMessageId">
        Respondiendo a: <strong>"{{ currentMessages.find(m => m.id === replyingToMessageId)?.content }}"</strong>
      </span>
      <span v-else-if="editingMessageId">
        Editando tu mensaje original...
      </span>
      <button
        @click="replyingToMessageId = null; editingMessageId ? cancelEdit() : null"
        class="text-accent font-semibold hover:underline"
      >
        Cancelar
      </button>
    </div>

    <!-- Message compose bar -->
    <div class="px-5 py-4 bg-[#18181B]/40 border-t border-white/5 backdrop-blur-md flex items-center gap-3 shrink-0">
      
      <!-- Photo Attachment -->
      <button
        @click="simulateSendPhoto"
        class="p-3 rounded-2xl bg-white/5 border border-white/5 text-brand-gray hover:text-white transition active:scale-95"
        title="Enviar Foto"
      >
        <PhotoIcon class="w-5 h-5" />
      </button>

      <!-- Audio Attachment -->
      <button
        @click="toggleVoiceRecord"
        class="p-3 rounded-2xl border transition active:scale-95"
        :class="isRecordingVoice
          ? 'bg-red-500/20 border-red-500/35 text-red-500 animate-pulse'
          : 'bg-white/5 border-white/5 text-brand-gray hover:text-white'"
        title="Enviar Audio"
      >
        <MicrophoneIcon class="w-5 h-5" />
      </button>

      <!-- Text Input field -->
      <div class="flex-1 relative">
        <input
          v-if="!isRecordingVoice"
          type="text"
          v-model="messageText"
          placeholder="Escribe algo real..."
          class="w-full glass-input rounded-2xl pl-5 pr-12 py-3.5 text-sm font-light focus:ring-primary focus:border-primary"
          @keyup.enter="handleSend"
        />
        
        <!-- Recording Waveform simulation -->
        <div
          v-else
          class="w-full bg-red-500/5 border border-red-500/20 text-red-400 rounded-2xl px-5 py-3.5 text-xs font-semibold flex items-center justify-between select-none"
        >
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
            <span>Grabando audio...</span>
          </div>
          <!-- Waveform indicator -->
          <div class="flex gap-0.5 items-end h-4 mr-2">
            <span class="w-0.5 h-3 bg-red-500 rounded-full animate-pulse-slow"></span>
            <span class="w-0.5 h-4 bg-red-500 rounded-full animate-pulse"></span>
            <span class="w-0.5 h-2 bg-red-500 rounded-full animate-pulse-slow"></span>
            <span class="w-0.5 h-3 bg-red-500 rounded-full animate-pulse"></span>
          </div>
        </div>
      </div>

      <!-- Send Trigger key -->
      <button
        @click="handleSend"
        :disabled="!messageText.trim() && !isRecordingVoice"
        class="p-3.5 rounded-2xl bg-gradient-to-tr from-primary to-accent text-white shadow-lg transition active:scale-90"
        :class="{ 'opacity-55 cursor-not-allowed': !messageText.trim() && !isRecordingVoice }"
      >
        <PaperAirplaneIcon class="w-5 h-5 text-white" />
      </button>
    </div>
  </div>

  <!-- Loading State -->
  <div v-else class="flex flex-col items-center justify-center h-full text-center">
    <div class="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
    <span class="text-sm text-brand-gray font-light">Cargando chat...</span>
  </div>
</template>

<style scoped>
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
