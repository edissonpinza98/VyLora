<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useExploreStore } from '../stores/explore';
import { useAuthStore } from '../stores/auth';
import CardStack from '../components/discover/CardStack.vue';
import {
  SparklesIcon,
  XMarkIcon
} from '@heroicons/vue/24/solid';

const exploreStore = useExploreStore();
const authStore = useAuthStore();

// Stories state
const activeStoryIndex = ref<number | null>(null);
const storyProgress = ref(0);
let storyTimer: any = null;

const stories = [
  { id: 's_valeria', name: 'Valeria', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120', media: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800' },
  { id: 's_camila', name: 'Camila', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120', media: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=800' },
  { id: 's_sofia', name: 'Sofía', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120', media: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=800' },
  { id: 's_mateo', name: 'Mateo', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120', media: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800' }
];

onMounted(async () => {
  await exploreStore.fetchProfiles();
});

const openStory = (idx: number) => {
  activeStoryIndex.value = idx;
  storyProgress.value = 0;
  
  // Progress Bar timer
  if (storyTimer) clearInterval(storyTimer);
  storyTimer = setInterval(() => {
    if (storyProgress.value >= 100) {
      nextStory();
    } else {
      storyProgress.value += 2;
    }
  }, 80);
};

const closeStory = () => {
  activeStoryIndex.value = null;
  storyProgress.value = 0;
  if (storyTimer) {
    clearInterval(storyTimer);
    storyTimer = null;
  }
};

const nextStory = () => {
  if (activeStoryIndex.value !== null && activeStoryIndex.value < stories.length - 1) {
    openStory(activeStoryIndex.value + 1);
  } else {
    closeStory();
  }
};

const prevStory = () => {
  if (activeStoryIndex.value !== null && activeStoryIndex.value > 0) {
    openStory(activeStoryIndex.value - 1);
  } else {
    closeStory();
  }
};

onUnmounted(() => {
  if (storyTimer) {
    clearInterval(storyTimer);
  }
});
</script>

<template>
  <div class="flex flex-col gap-6 w-full max-w-lg mx-auto">
    <!-- Stories Carousel Bar -->
    <div class="glass-panel border border-white/5 rounded-3xl p-4 flex gap-4 overflow-x-auto select-none shrink-0 scrollbar-none">
      <!-- User's own story upload mock button -->
      <div class="flex flex-col items-center gap-1.5 cursor-pointer shrink-0">
        <div class="w-16 h-16 rounded-full border border-dashed border-white/20 flex items-center justify-center relative">
          <span class="text-white text-xl font-bold">+</span>
          <div class="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[10px] text-white font-bold border-2 border-[#18181B]">
            Mi
          </div>
        </div>
        <span class="text-[10px] text-brand-gray">Tu Historia</span>
      </div>

      <!-- Other profile stories -->
      <div
        v-for="(story, idx) in stories"
        :key="story.id"
        @click="openStory(idx)"
        class="flex flex-col items-center gap-1.5 cursor-pointer shrink-0"
      >
        <div class="story-ring relative">
          <img
            :src="story.avatar"
            alt="Avatar"
            class="w-14 h-14 rounded-full object-cover border-2 border-[#18181b]"
          />
        </div>
        <span class="text-[10px] text-[#E2E2E7] font-medium">{{ story.name }}</span>
      </div>
    </div>

    <!-- Active Swiper Section -->
    <div class="flex-1 flex justify-center items-center">
      <CardStack />
    </div>

    <!-- Stories Full Screen Viewer Overlay -->
    <transition name="fade">
      <div v-if="activeStoryIndex !== null" class="fixed inset-0 bg-[#09090B] z-50 flex items-center justify-center">
        <!-- Close overlay -->
        <div class="absolute inset-0 bg-black/60 backdrop-blur-md" @click="closeStory"></div>

        <!-- Story card container -->
        <div class="relative w-full max-w-md h-[90vh] sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl z-10 flex flex-col justify-between">
          <img
            :src="stories[activeStoryIndex].media"
            class="absolute inset-0 w-full h-full object-cover"
            alt="Story Media"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60"></div>

          <!-- Header (Progress bar & username) -->
          <div class="relative z-10 p-5 space-y-3">
            <!-- Progress Line -->
            <div class="w-full bg-white/20 rounded-full h-1 overflow-hidden flex gap-1">
              <div
                v-for="(st, idx) in stories"
                :key="st.id"
                class="h-full flex-1 rounded-full bg-white/30"
              >
                <div
                  v-if="idx === activeStoryIndex"
                  class="bg-white h-full transition-all duration-75"
                  :style="{ width: `${storyProgress}%` }"
                ></div>
                <div
                  v-else-if="idx < activeStoryIndex"
                  class="bg-white h-full"
                ></div>
              </div>
            </div>

            <!-- Profile Info & Close -->
            <div class="flex justify-between items-center">
              <div class="flex items-center gap-3">
                <img
                  :src="stories[activeStoryIndex].avatar"
                  class="w-9 h-9 rounded-full object-cover border border-white/10"
                  alt="Story author"
                />
                <span class="text-sm font-bold text-white tracking-tight">{{ stories[activeStoryIndex].name }}</span>
              </div>
              <button @click="closeStory" class="text-brand-gray hover:text-white transition">
                <XMarkIcon class="w-6 h-6" />
              </button>
            </div>
          </div>

          <!-- Left/Right Tap zones for story nav -->
          <div class="absolute inset-0 flex select-none">
            <div @click="prevStory" class="w-1/3 h-full cursor-pointer"></div>
            <div @click="nextStory" class="w-2/3 h-full cursor-pointer"></div>
          </div>

          <!-- Footer placeholder -->
          <div class="relative z-10 p-6 flex items-center justify-between text-white/95">
            <span class="text-[10px] bg-primary/20 border border-primary/30 px-3 py-1 rounded-full text-primary font-bold uppercase tracking-wider flex items-center gap-1 shadow">
              <SparklesIcon class="w-3.5 h-3.5" />
              Historias Nuevas
            </span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
