<script setup lang="ts">
import { ref } from 'vue';
import { useGamificationStore } from '../../stores/gamification';
import { generateIcebreaker } from '../../services/ai';
import type { Profile } from '../../types';
import {
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  HandThumbUpIcon,
  QueueListIcon,
  DocumentDuplicateIcon,
  PaperAirplaneIcon,
  XMarkIcon
} from '@heroicons/vue/24/solid';

const props = defineProps<{
  recipient: Profile;
  lastMessageText?: string;
}>();

const emit = defineEmits<{
  (e: 'select-suggestion', text: string): void;
  (e: 'close'): void;
}>();

const gamificationStore = useGamificationStore();

const isThinking = ref(false);
const resultText = ref('');
const selectedType = ref('');

const fetchSuggestion = async (type: 'fun_question' | 'compliment' | 'topic_suggestion' | 'reply_suggestion') => {
  isThinking.value = true;
  selectedType.value = type;
  resultText.value = '';
  
  try {
    const suggestion = await generateIcebreaker({
      type,
      recipient: props.recipient,
      lastMessageText: props.lastMessageText
    });
    
    resultText.value = suggestion;
    
    // Reward points for using AI
    gamificationStore.addXp(10);
    gamificationStore.incrementMissionProgress('use_ai_helper');
  } catch (err) {
    resultText.value = 'Lo siento, no pude conectar con la IA de Cupido. Inténtalo de nuevo.';
  } finally {
    isThinking.value = false;
  }
};

const handleSelect = () => {
  if (resultText.value) {
    emit('select-suggestion', resultText.value);
    emit('close');
  }
};
</script>

<template>
  <div class="glass-panel border border-white/10 rounded-3xl p-5 shadow-2xl relative overflow-hidden flex flex-col h-full bg-[#18181B]/85">
    <!-- Glowing background decoration -->
    <div class="absolute -top-16 -right-16 w-36 h-36 bg-primary/20 rounded-full blur-2xl"></div>

    <!-- Header -->
    <div class="flex justify-between items-center mb-4 pb-3 border-b border-white/5">
      <div class="flex items-center gap-2">
        <SparklesIcon class="w-5 h-5 text-accent animate-pulse" />
        <h4 class="text-sm font-bold text-white tracking-tight">Vylora Asistente IA</h4>
      </div>
      <button @click="emit('close')" class="text-brand-gray hover:text-white transition">
        <XMarkIcon class="w-5 h-5" />
      </button>
    </div>

    <!-- Buttons Grid -->
    <div class="grid grid-cols-2 gap-2 mb-4">
      <button
        @click="fetchSuggestion('fun_question')"
        class="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-center group active:scale-95"
      >
        <ChatBubbleLeftRightIcon class="w-5 h-5 text-primary mb-1 group-hover:scale-110 transition" />
        <span class="text-[10px] font-semibold text-white">Pregunta divertida</span>
      </button>

      <button
        @click="fetchSuggestion('compliment')"
        class="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-center group active:scale-95"
      >
        <HandThumbUpIcon class="w-5 h-5 text-accent mb-1 group-hover:scale-110 transition" />
        <span class="text-[10px] font-semibold text-white">Dar cumplido</span>
      </button>

      <button
        @click="fetchSuggestion('reply_suggestion')"
        class="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-center group active:scale-95"
        :disabled="!lastMessageText"
        :class="{ 'opacity-40 cursor-not-allowed': !lastMessageText }"
      >
        <PaperAirplaneIcon class="w-5 h-5 text-indigo-400 mb-1 group-hover:scale-110 transition" />
        <span class="text-[10px] font-semibold text-white">Sugerir respuesta</span>
      </button>

      <button
        @click="fetchSuggestion('topic_suggestion')"
        class="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-center group active:scale-95"
      >
        <QueueListIcon class="w-5 h-5 text-green-400 mb-1 group-hover:scale-110 transition" />
        <span class="text-[10px] font-semibold text-white">Tema charlar</span>
      </button>
    </div>

    <!-- Suggestions Output Box -->
    <div class="flex-1 min-h-[120px] rounded-2xl bg-black/40 border border-white/5 p-4 flex flex-col justify-center relative overflow-hidden">
      <!-- Loading indicator -->
      <div v-if="isThinking" class="flex flex-col items-center gap-3">
        <div class="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin"></div>
        <span class="text-[10px] font-bold text-accent uppercase tracking-widest animate-pulse">IA pensando...</span>
        
        <!-- Glowing scan lines -->
        <div class="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent top-0 animate-bounce"></div>
      </div>

      <!-- Result Text -->
      <div v-else-if="resultText" class="flex flex-col h-full justify-between gap-3 animate-fade">
        <p class="text-xs text-white leading-relaxed italic font-light">
          "{{ resultText }}"
        </p>
        <div class="flex justify-end gap-2 mt-auto">
          <button
            @click="handleSelect"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-primary to-accent text-[10px] font-bold text-white shadow-md active:scale-95 transition"
          >
            <DocumentDuplicateIcon class="w-3.5 h-3.5" />
            Usar en Chat
          </button>
        </div>
      </div>

      <!-- Prompt Message -->
      <div v-else class="text-center text-brand-gray text-[11px] font-light leading-relaxed">
        Selecciona una de las opciones de arriba para que la IA escanee el perfil de <strong class="text-white font-medium">{{ recipient.display_name }}</strong> y redacte una frase ideal.
      </div>
    </div>
  </div>
</template>
