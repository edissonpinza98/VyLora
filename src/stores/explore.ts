import { defineStore } from 'pinia';
import { supabase, isMockMode } from '../services/supabase';
import { useAuthStore } from './auth';
import { useChatStore } from './chat';
import { useGamificationStore } from './gamification';
import type { Profile } from '../types';

// Compatibility calculator
export function calculateCompatibility(user: Profile, other: Profile): number {
  let score = 55; // Base compatibility
  
  // Shared interests
  const userInterests = user.interests || [];
  const otherInterests = other.interests || [];
  const shared = userInterests.filter(i => otherInterests.includes(i));
  score += shared.length * 6;

  // Age match
  const ageDiff = Math.abs(user.age - other.age);
  if (ageDiff <= 3) score += 10;
  else if (ageDiff <= 6) score += 5;

  // Location / City
  if (user.city === other.city) score += 8;

  // Mascotas / Fumar check compatibility
  if (user.has_pets === other.has_pets) score += 5;
  if (user.smoker === other.smoker) score += 5;

  // Cap at 99%, minimum 60% for discoverability
  return Math.min(99, Math.max(60, score));
}

// Predefined high-quality profiles for exploration
const MOCK_PROFILES: Profile[] = [
  {
    id: 'usr_valeria',
    display_name: 'Valeria',
    age: 24,
    gender: 'female',
    preference: 'male',
    bio: 'Fotógrafa y amante de los atardeceres. Busco a alguien para recorrer cafés y hablar de cine independiente. 🪐',
    city: 'Bogotá',
    interests: ['Fotografía', 'Cine', 'Café', 'Viajes', 'Música'],
    languages: ['Español', 'Inglés', 'Francés'],
    studies: 'Diseño Visual',
    job: 'Freelance Photographer',
    has_pets: true,
    smoker: false,
    drinker: true,
    wants_kids: false,
    level: 3,
    xp: 450,
    points: 200,
    verification_status: 'verified',
    photos: [
      { id: 'v1', profile_id: 'usr_valeria', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600', sort_order: 0 },
      { id: 'v2', profile_id: 'usr_valeria', url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=600', sort_order: 1 }
    ],
    is_admin: false
  },
  {
    id: 'usr_mateo',
    display_name: 'Mateo',
    age: 27,
    gender: 'male',
    preference: 'female',
    bio: 'Melómano y coleccionista de vinilos. Si te gusta el indie rock y cocinar pastas los domingos, ya ganaste puntos. 🍝🎸',
    city: 'Medellín',
    interests: ['Música', 'Cocina', 'Vino', 'Arte', 'Lectura'],
    languages: ['Español', 'Inglés'],
    studies: 'Gastronomía',
    job: 'Chef Ejecutivo',
    has_pets: false,
    smoker: true,
    drinker: true,
    wants_kids: true,
    level: 5,
    xp: 900,
    points: 400,
    verification_status: 'verified',
    photos: [
      { id: 'm1', profile_id: 'usr_mateo', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600', sort_order: 0 }
    ],
    is_admin: false
  },
  {
    id: 'usr_camila',
    display_name: 'Camila',
    age: 26,
    gender: 'female',
    preference: 'everyone',
    bio: 'Nómada digital, entusiasta del yoga y creadora de contenido. Creo que las mejores conexiones empiezan con una buena taza de té verde. ☕️🧘‍♀️',
    city: 'Bogotá',
    interests: ['Yoga', 'Tecnología', 'Viajes', 'Café', 'Lectura'],
    languages: ['Español', 'Inglés', 'Portugués'],
    studies: 'Marketing Digital',
    job: 'Social Media Manager',
    has_pets: true,
    smoker: false,
    drinker: false,
    wants_kids: false,
    level: 2,
    xp: 230,
    points: 120,
    verification_status: 'verified',
    photos: [
      { id: 'c1', profile_id: 'usr_camila', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600', sort_order: 0 },
      { id: 'c2', profile_id: 'usr_camila', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600', sort_order: 1 }
    ],
    is_admin: false
  },
  {
    id: 'usr_santiago',
    display_name: 'Santiago',
    age: 28,
    gender: 'male',
    preference: 'female',
    bio: 'Buscando compañero de senderismo. Ingeniero de día, explorador de montañas de fin de semana. Fanático del buen café espresso. ⛰️☕️',
    city: 'Bogotá',
    interests: ['Viajes', 'Naturaleza', 'Deportes', 'Café', 'Cine'],
    languages: ['Español', 'Inglés'],
    studies: 'Ingeniería Civil',
    job: 'Project Manager',
    has_pets: true,
    smoker: false,
    drinker: true,
    wants_kids: true,
    level: 4,
    xp: 620,
    points: 310,
    verification_status: 'unverified',
    photos: [
      { id: 's1', profile_id: 'usr_santiago', url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600', sort_order: 0 }
    ],
    is_admin: false
  },
  {
    id: 'usr_sofia',
    display_name: 'Sofía',
    age: 23,
    gender: 'female',
    preference: 'everyone',
    bio: 'Apasionada por la tecnología, el diseño UX y los videojuegos. ¿Jugamos una partida de Mario Kart o planeamos el próximo hackatón? 🎮💻',
    city: 'Bogotá',
    interests: ['Tecnología', 'Videojuegos', 'Cine', 'Música', 'Diseño'],
    languages: ['Español', 'Inglés'],
    studies: 'Diseño UX/UI',
    job: 'Product Designer',
    has_pets: true,
    smoker: false,
    drinker: false,
    wants_kids: false,
    level: 6,
    xp: 1400,
    points: 500,
    verification_status: 'verified',
    photos: [
      { id: 'so1', profile_id: 'usr_sofia', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600', sort_order: 0 },
      { id: 'so2', profile_id: 'usr_sofia', url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=600', sort_order: 1 }
    ],
    is_admin: false
  }
];

export const useExploreStore = defineStore('explore', {
  state: () => ({
    profiles: [] as Profile[],
    currentIndex: 0,
    loading: false,
    error: null as string | null,
    likesList: [] as string[], // IDs of swiped profiles
  }),

  getters: {
    currentCard: (state): Profile | null => {
      if (state.currentIndex < state.profiles.length) {
        return state.profiles[state.currentIndex];
      }
      return null;
    },
    hasMoreCards: (state): boolean => {
      return state.currentIndex < state.profiles.length;
    }
  },

  actions: {
    async fetchProfiles() {
      this.loading = true;
      this.error = null;
      try {
        const authStore = useAuthStore();
        
        if (isMockMode) {
          // Simulate fetch, filter out user's own profile and already swiped ones
          await new Promise((resolve) => setTimeout(resolve, 600));
          this.profiles = MOCK_PROFILES.filter(p => p.id !== authStore.userId && !this.likesList.includes(p.id));
          this.currentIndex = 0;
        } else {
          // Supabase fetch
          const { data, error } = await supabase
            .from('profiles')
            .select('*, photos(*)')
            .neq('id', authStore.userId);

          if (error) throw error;
          
          // Get user likes to filter out
          const { data: liked } = await supabase
            .from('likes')
            .select('to_profile_id')
            .eq('from_profile_id', authStore.userId);
            
          const likedIds = liked?.map((l: any) => l.to_profile_id) || [];
          
          this.profiles = (data as Profile[] || []).filter(p => !likedIds.includes(p.id));
          this.currentIndex = 0;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al buscar perfiles';
      } finally {
        this.loading = false;
      }
    },

    async swipe(direction: 'left' | 'right' | 'up') {
      const authStore = useAuthStore();
      const chatStore = useChatStore();
      const gamificationStore = useGamificationStore();
      
      const current = this.currentCard;
      if (!current || !authStore.userId) return null;

      const targetId = current.id;
      this.likesList.push(targetId);
      
      // Advance stack
      this.currentIndex++;

      // award points and XP for swiping!
      gamificationStore.addXp(15); // Swiping awards XP
      gamificationStore.incrementMissionProgress('swipe_10');

      try {
        const swipeType = direction === 'left' ? 'dislike' : direction === 'right' ? 'like' : 'superlike';

        if (isMockMode) {
          // If it's a right or up swipe, determine if we match
          // 50% chance for right, 100% chance for up (superlike)
          const isMatch = swipeType === 'superlike' || (swipeType === 'like' && Math.random() > 0.5);
          
          if (isMatch) {
            // Register a simulated match
            const matchId = `match_${Math.random().toString(36).substring(2, 9)}`;
            
            // Add match to ChatStore
            const newMatch = {
              id: matchId,
              profile1_id: authStore.userId,
              profile2_id: targetId,
              created_at: new Date().toISOString(),
              last_message_at: new Date().toISOString(),
              profile: current, // hydrate
              unreadCount: 0
            };
            
            chatStore.matches.unshift(newMatch);
            
            // Trigger badge check / level check
            gamificationStore.addXp(100); // 100 XP for matching
            gamificationStore.checkAndUnlockBadge('first_match');
            
            return { match: newMatch };
          }
          return null;
        } else {
          // Insert swipe in Supabase
          const { error } = await supabase
            .from('likes')
            .insert({
              from_profile_id: authStore.userId,
              to_profile_id: targetId,
              type: swipeType
            });
            
          if (error) throw error;
          
          // Check if a match was created via trigger
          // We can fetch matches list to verify if a match object was inserted
          await chatStore.fetchMatches();
          const activeMatch = chatStore.matches.find(m => 
            m.profile1_id === targetId || m.profile2_id === targetId
          );
          
          if (activeMatch) {
            gamificationStore.addXp(100);
            return { match: activeMatch };
          }
          return null;
        }
      } catch (err: any) {
        console.error('Error in swiping:', err);
        return null;
      }
    }
  }
});
