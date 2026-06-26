import { defineStore } from 'pinia';
import { useAuthStore } from './auth';
import { isMockMode } from '../services/supabase';
import type { Badge, Mission, ProfileBadge, ProfileMission } from '../types';

export interface ToastMessage {
  id: string;
  type: 'achievement' | 'level_up' | 'mission' | 'info';
  title: string;
  content: string;
  xp?: number;
  points?: number;
  icon?: string;
}

export const useGamificationStore = defineStore('gamification', {
  state: () => ({
    badges: [
      { id: 'first_match', name: 'Primer Flechazo', description: 'Consigue tu primer match en Vylora', icon: 'SparklesIcon', xp_reward: 100, category: 'social' },
      { id: 'icebreaker_master', name: 'Rompehielos Experto', description: 'Utiliza el asistente de IA 5 veces', icon: 'ChatBubbleBottomCenterTextIcon', xp_reward: 150, category: 'ai' },
      { id: 'profile_complete', name: 'Libro Abierto', description: 'Completa el 100% de tu perfil', icon: 'UserIcon', xp_reward: 200, category: 'profile' },
      { id: 'daily_streak_5', name: 'Fiel Conector', description: 'Inicia sesión durante 5 días seguidos', icon: 'FireIcon', xp_reward: 250, category: 'gamification' },
      { id: 'verified_user', name: 'Auténtico', description: 'Verifica tu identidad con verificación facial', icon: 'CheckBadgeIcon', xp_reward: 300, category: 'safety' }
    ] as Badge[],
    
    missions: [
      { id: 'daily_login', title: 'Conexión Diaria', description: 'Entra a Vylora hoy', xp_reward: 50, points_reward: 10, type: 'daily', target_count: 1 },
      { id: 'send_3_messages', title: 'Conversador Nato', description: 'Envía 3 mensajes en un chat', xp_reward: 100, points_reward: 20, type: 'daily', target_count: 3 },
      { id: 'swipe_10', title: 'Explorando Horizontes', description: 'Desliza en 10 perfiles en Descubrir', xp_reward: 80, points_reward: 15, type: 'daily', target_count: 10 },
      { id: 'use_ai_helper', title: 'Asistente de Cupido', description: 'Usa la sugerencia de IA en el chat', xp_reward: 120, points_reward: 25, type: 'daily', target_count: 1 }
    ] as Mission[],

    userBadges: [] as ProfileBadge[],
    userMissions: [] as ProfileMission[],
    leaderboard: [
      { rank: 1, name: 'Sofía', level: 6, xp: 2400, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=60' },
      { rank: 2, name: 'Mateo', level: 5, xp: 1900, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=60' },
      { rank: 3, name: 'Valeria', level: 3, xp: 1450, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=60' },
      { rank: 4, name: 'Santiago', level: 4, xp: 1120, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=60' },
      { rank: 5, name: 'Camila', level: 2, xp: 730, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=60' }
    ] as Array<{ rank: number; name: string; level: number; xp: number; avatar: string; isCurrentUser?: boolean }>,

    toasts: [] as ToastMessage[],
    loading: false
  }),

  actions: {
    initializeGamification() {
      const authStore = useAuthStore();
      if (!authStore.userId) return;

      // Populate user missions with progress 0 if not exist
      const savedMissions = localStorage.getItem(`vylora_missions_${authStore.userId}`);
      if (savedMissions) {
        this.userMissions = JSON.parse(savedMissions);
      } else {
        this.userMissions = this.missions.map(m => ({
          profile_id: authStore.userId,
          mission_id: m.id,
          progress: 0,
          completed: false,
          last_updated: new Date().toISOString()
        }));
        this.saveMissionsState();
      }

      // Load user badges
      const savedBadges = localStorage.getItem(`vylora_badges_${authStore.userId}`);
      if (savedBadges) {
        this.userBadges = JSON.parse(savedBadges);
      } else {
        this.userBadges = [];
      }

      // Check daily login mission
      this.incrementMissionProgress('daily_login', 1);
    },

    saveMissionsState() {
      const authStore = useAuthStore();
      if (authStore.userId) {
        localStorage.setItem(`vylora_missions_${authStore.userId}`, JSON.stringify(this.userMissions));
      }
    },

    saveBadgesState() {
      const authStore = useAuthStore();
      if (authStore.userId) {
        localStorage.setItem(`vylora_badges_${authStore.userId}`, JSON.stringify(this.userBadges));
      }
    },

    addXp(amount: number) {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return;

      const profile = authStore.profile;
      let newXp = profile.xp + amount;
      let currentLevel = profile.level;
      let levelUpOccurred = false;

      // Formula: XP threshold = Level * 500
      while (newXp >= currentLevel * 500) {
        newXp -= currentLevel * 500;
        currentLevel++;
        levelUpOccurred = true;
      }

      profile.xp = newXp;
      profile.level = currentLevel;

      // Save Profile
      if (isMockMode) {
        localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(profile));
      }

      if (levelUpOccurred) {
        this.triggerToast({
          id: 'lvl_' + Date.now(),
          type: 'level_up',
          title: `¡Subiste al nivel ${currentLevel}!`,
          content: 'Sigue conectando y ganando recompensas.',
          icon: 'ArrowTrendingUpIcon'
        });
      }
    },

    addPoints(amount: number) {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return;

      authStore.profile.points += amount;
      if (isMockMode) {
        localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(authStore.profile));
      }
    },

    incrementMissionProgress(missionId: string, amount: number = 1) {
      const authStore = useAuthStore();
      if (!authStore.userId) return;

      const missionIndex = this.userMissions.findIndex(m => m.mission_id === missionId);
      if (missionIndex === -1) return;

      const userMission = this.userMissions[missionIndex];
      if (userMission.completed) return;

      const missionMeta = this.missions.find(m => m.id === missionId);
      if (!missionMeta) return;

      userMission.progress = Math.min(missionMeta.target_count, userMission.progress + amount);
      userMission.last_updated = new Date().toISOString();

      if (userMission.progress >= missionMeta.target_count) {
        userMission.completed = true;
        this.addXp(missionMeta.xp_reward);
        this.addPoints(missionMeta.points_reward);

        this.triggerToast({
          id: 'miss_' + missionId + '_' + Date.now(),
          type: 'mission',
          title: 'Misión Completada',
          content: `Has completado "${missionMeta.title}"`,
          xp: missionMeta.xp_reward,
          points: missionMeta.points_reward,
          icon: 'ClipboardDocumentCheckIcon'
        });
      }

      this.saveMissionsState();
    },

    checkAndUnlockBadge(badgeId: string) {
      const authStore = useAuthStore();
      if (!authStore.userId) return;

      // Check if already unlocked
      const exists = this.userBadges.some(b => b.badge_id === badgeId);
      if (exists) return;

      const badgeMeta = this.badges.find(b => b.id === badgeId);
      if (!badgeMeta) return;

      const newBadgeBadge: ProfileBadge = {
        profile_id: authStore.userId,
        badge_id: badgeId,
        earned_at: new Date().toISOString(),
        badge: badgeMeta // hydrate
      };

      this.userBadges.push(newBadgeBadge);
      this.addXp(badgeMeta.xp_reward);

      this.triggerToast({
        id: 'badge_' + badgeId + '_' + Date.now(),
        type: 'achievement',
        title: '¡Nueva Insignia Desbloqueada!',
        content: `Ganaste la insignia "${badgeMeta.name}"`,
        xp: badgeMeta.xp_reward,
        icon: badgeMeta.icon
      });

      this.saveBadgesState();
    },

    triggerToast(message: ToastMessage) {
      this.toasts.push(message);
      // Remove toast after 4 seconds
      setTimeout(() => {
        this.toasts = this.toasts.filter(t => t.id !== message.id);
      }, 4000);
    },

    // Get current leaderboards with user dynamic injection
    getUpdatedLeaderboard() {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return this.leaderboard;

      const profile = authStore.profile;
      const userRank = {
        rank: 0,
        name: `${profile.display_name} (Tú)`,
        level: profile.level,
        xp: profile.xp + (profile.level - 1) * 500, // Total XP approx
        avatar: profile.photos && profile.photos.length > 0 ? profile.photos[0].url : '',
        isCurrentUser: true
      };

      // Filter out existing user references, insert current, sort, re-rank
      const list = this.leaderboard
        .filter(item => !item.isCurrentUser)
        .map(item => ({ ...item }));

      list.push(userRank);
      list.sort((a, b) => b.xp - a.xp);

      return list.map((item, idx) => {
        item.rank = idx + 1;
        return item;
      });
    }
  }
});
