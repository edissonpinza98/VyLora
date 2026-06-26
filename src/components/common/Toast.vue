<script setup lang="ts">
import { computed } from 'vue';
import type { ToastMessage } from '../../stores/gamification';
import {
  ArrowTrendingUpIcon,
  ClipboardDocumentCheckIcon,
  SparklesIcon,
  ChatBubbleBottomCenterTextIcon,
  UserIcon,
  FireIcon,
  CheckBadgeIcon,
  InformationCircleIcon
} from '@heroicons/vue/24/solid';

const props = defineProps<{
  toast: ToastMessage;
}>();

// Map string icon name to actual component
const iconComponent = computed(() => {
  switch (props.toast.icon) {
    case 'ArrowTrendingUpIcon':
      return ArrowTrendingUpIcon;
    case 'ClipboardDocumentCheckIcon':
      return ClipboardDocumentCheckIcon;
    case 'SparklesIcon':
      return SparklesIcon;
    case 'ChatBubbleBottomCenterTextIcon':
      return ChatBubbleBottomCenterTextIcon;
    case 'UserIcon':
      return UserIcon;
    case 'FireIcon':
      return FireIcon;
    case 'CheckBadgeIcon':
      return CheckBadgeIcon;
    default:
      return InformationCircleIcon;
  }
});

// Color themes based on notification type
const typeClasses = computed(() => {
  switch (props.toast.type) {
    case 'level_up':
      return 'border-purple-500/30 bg-purple-950/20 text-purple-200';
    case 'achievement':
      return 'border-amber-500/30 bg-amber-950/20 text-amber-200';
    case 'mission':
      return 'border-emerald-500/30 bg-emerald-950/20 text-emerald-200';
    default:
      return 'border-white/10 bg-zinc-900/60 text-white';
  }
});

const typeLabel = computed(() => {
  switch (props.toast.type) {
    case 'level_up':
      return '¡Level Up!';
    case 'achievement':
      return 'Logro Desbloqueado';
    case 'mission':
      return 'Misión Completada';
    default:
      return 'Vylora';
  }
});
</script>

<template>
  <div
    class="glass-panel border rounded-2xl p-4 shadow-xl flex items-start gap-3.5 backdrop-blur-xl animate-slide-up pointer-events-auto"
    :class="typeClasses"
  >
    <!-- Left Icon (Colored background bubble) -->
    <div 
      class="flex items-center justify-center w-10 h-10 rounded-xl shrink-0"
      :class="{
        'bg-purple-500/25': toast.type === 'level_up',
        'bg-amber-500/25': toast.type === 'achievement',
        'bg-emerald-500/25': toast.type === 'mission',
        'bg-white/10': toast.type === 'info',
      }"
    >
      <component :is="iconComponent" class="w-5.5 h-5.5" />
    </div>

    <!-- Content -->
    <div class="flex-1 min-w-0">
      <span class="text-[10px] font-bold uppercase tracking-widest text-brand-gray/80">
        {{ typeLabel }}
      </span>
      <h4 class="text-sm font-bold text-white mt-0.5 leading-snug">
        {{ toast.title }}
      </h4>
      <p class="text-xs text-brand-gray mt-1 leading-normal">
        {{ toast.content }}
      </p>

      <!-- Rewards tags -->
      <div v-if="toast.xp || toast.points" class="flex gap-2 mt-2">
        <span v-if="toast.xp" class="inline-flex items-center bg-purple-500/20 text-purple-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-purple-500/30">
          +{{ toast.xp }} XP
        </span>
        <span v-if="toast.points" class="inline-flex items-center bg-accent/20 text-pink-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-accent/30">
          +{{ toast.points }} PTS
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animate-slide-up {
  animation: slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
