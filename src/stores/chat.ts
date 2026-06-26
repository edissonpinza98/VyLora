import { defineStore } from 'pinia';
import { supabase, isMockMode } from '../services/supabase';
import { useAuthStore } from './auth';
import { useGamificationStore } from './gamification';
import { generateIcebreaker } from '../services/ai';
import type { Match, Message } from '../types';

export const useChatStore = defineStore('chat', {
  state: () => ({
    matches: [] as Match[],
    messages: {} as Record<string, Message[]>, // keyed by matchId
    activeMatchId: '',
    loading: false,
    error: null as string | null,
    typingIndicators: {} as Record<string, boolean>, // keyed by matchId
  }),

  actions: {
    async fetchMatches() {
      const authStore = useAuthStore();
      if (!authStore.userId) return;

      this.loading = true;
      try {
        if (isMockMode) {
          // Keep existing matches or populate defaults if empty
          if (this.matches.length === 0) {
            this.matches = [
              {
                id: 'match_valeria',
                profile1_id: authStore.userId,
                profile2_id: 'usr_valeria',
                created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
                last_message_at: new Date(Date.now() - 600000).toISOString(),
                profile: {
                  id: 'usr_valeria',
                  display_name: 'Valeria',
                  age: 24,
                  gender: 'female',
                  preference: 'male',
                  bio: 'Fotógrafa y amante de los atardeceres. Busco a alguien para recorrer cafés y hablar de cine independiente. 🪐',
                  city: 'Bogotá',
                  interests: ['Fotografía', 'Cine', 'Café', 'Viajes', 'Música'],
                  languages: ['Español', 'Inglés'],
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
                  is_admin: false,
                  photos: [{ id: 'v1', profile_id: 'usr_valeria', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600', sort_order: 0 }]
                },
                unreadCount: 1
              }
            ];

            // Seed initial messages for this match
            this.messages['match_valeria'] = [
              {
                id: 'msg_v1',
                match_id: 'match_valeria',
                sender_id: 'usr_valeria',
                content: '¡Hola! Qué gran perfil tienes. Veo que también te gusta la fotografía de calle.',
                type: 'text',
                status: 'read',
                reactions: {},
                created_at: new Date(Date.now() - 3600000).toISOString()
              },
              {
                id: 'msg_u1',
                match_id: 'match_valeria',
                sender_id: authStore.userId,
                content: '¡Hola Valeria! ¡Muchas gracias! Sí, me encanta capturar momentos cotidianos. ¿Cuál es tu lugar favorito para hacer fotos?',
                type: 'text',
                status: 'read',
                reactions: { '❤️': ['usr_valeria'] },
                created_at: new Date(Date.now() - 1800000).toISOString()
              },
              {
                id: 'msg_v2',
                match_id: 'match_valeria',
                sender_id: 'usr_valeria',
                content: '¡Excelente! Definitivamente el centro histórico o los parques en la tarde por la luz dorada. ¿Has probado fotografiar de noche?',
                type: 'text',
                status: 'sent',
                reactions: {},
                created_at: new Date(Date.now() - 600000).toISOString()
              }
            ];
          }
        } else {
          // Supabase fetch
          const { data, error } = await supabase
            .from('matches')
            .select(`
              *,
              profile1:profile1_id(*, photos(*)),
              profile2:profile2_id(*, photos(*))
            `)
            .or(`profile1_id.eq.${authStore.userId},profile2_id.eq.${authStore.userId}`)
            .order('last_message_at', { ascending: false });

          if (error) throw error;
          
          this.matches = (data || []).map((m: any) => {
            const profile = m.profile1_id === authStore.userId ? m.profile2 : m.profile1;
            return {
              id: m.id,
              profile1_id: m.profile1_id,
              profile2_id: m.profile2_id,
              created_at: m.created_at,
              last_message_at: m.last_message_at,
              profile,
              unreadCount: 0
            };
          });
        }
      } catch (err: any) {
        this.error = err.message || 'Error al obtener tus matches';
      } finally {
        this.loading = false;
      }
    },

    async fetchMessages(matchId: string) {
      this.activeMatchId = matchId;
      
      // Clear unread count locally
      const matchIndex = this.matches.findIndex(m => m.id === matchId);
      if (matchIndex !== -1) {
        this.matches[matchIndex].unreadCount = 0;
      }

      if (isMockMode) {
        if (!this.messages[matchId]) {
          this.messages[matchId] = [];
        }
        return;
      }

      this.loading = true;
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('match_id', matchId)
          .order('created_at', { ascending: true });

        if (error) throw error;
        this.messages[matchId] = data || [];
      } catch (err: any) {
        this.error = err.message || 'Error al obtener mensajes';
      } finally {
        this.loading = false;
      }
    },

    async sendMessage(content: string, type: Message['type'] = 'text', repliesTo: string | null = null) {
      const authStore = useAuthStore();
      const gamificationStore = useGamificationStore();
      const matchId = this.activeMatchId;
      
      if (!authStore.userId || !matchId) return false;

      const newMsg: Message = {
        id: isMockMode ? 'msg_' + Math.random().toString(36).substring(2, 9) : '',
        match_id: matchId,
        sender_id: authStore.userId,
        content,
        type,
        status: 'sent',
        replies_to: repliesTo,
        reactions: {},
        created_at: new Date().toISOString()
      };

      // Add points & XP for sending message
      gamificationStore.addXp(10);
      gamificationStore.incrementMissionProgress('send_3_messages');

      try {
        if (isMockMode) {
          if (!this.messages[matchId]) this.messages[matchId] = [];
          this.messages[matchId].push(newMsg);
          
          // Update last message timestamp
          const matchIndex = this.matches.findIndex(m => m.id === matchId);
          if (matchIndex !== -1) {
            this.matches[matchIndex].last_message_at = newMsg.created_at;
          }

          // Trigger simulated reply from the match partner
          const currentMatch = this.matches.find(m => m.id === matchId);
          if (currentMatch && currentMatch.profile) {
            this.simulateReply(matchId, currentMatch.profile, content);
          }
          return true;
        } else {
          const { data, error } = await supabase
            .from('messages')
            .insert(newMsg)
            .select()
            .single();

          if (error) throw error;
          
          if (data) {
            if (!this.messages[matchId]) this.messages[matchId] = [];
            this.messages[matchId].push(data);
            
            // Update last message timestamp in DB
            await supabase
              .from('matches')
              .update({ last_message_at: data.created_at })
              .eq('id', matchId);
          }
          return true;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al enviar mensaje';
        return false;
      }
    },

    async editMessage(messageId: string, newContent: string) {
      const matchId = this.activeMatchId;
      if (!matchId) return;

      const msgIndex = this.messages[matchId]?.findIndex(m => m.id === messageId);
      if (msgIndex === -1 || msgIndex === undefined) return;

      try {
        if (isMockMode) {
          this.messages[matchId][msgIndex].content = newContent;
          this.messages[matchId][msgIndex].edited_at = new Date().toISOString();
        } else {
          const { error } = await supabase
            .from('messages')
            .update({ content: newContent, edited_at: new Date().toISOString() })
            .eq('id', messageId);

          if (error) throw error;
          this.messages[matchId][msgIndex].content = newContent;
          this.messages[matchId][msgIndex].edited_at = new Date().toISOString();
        }
      } catch (err: any) {
        this.error = err.message;
      }
    },

    async deleteMessage(messageId: string) {
      const matchId = this.activeMatchId;
      if (!matchId) return;

      try {
        if (isMockMode) {
          this.messages[matchId] = this.messages[matchId].filter(m => m.id !== messageId);
        } else {
          const { error } = await supabase
            .from('messages')
            .delete()
            .eq('id', messageId);

          if (error) throw error;
          this.messages[matchId] = this.messages[matchId].filter(m => m.id !== messageId);
        }
      } catch (err: any) {
        this.error = err.message;
      }
    },

    async toggleReaction(messageId: string, emoji: string) {
      const authStore = useAuthStore();
      const matchId = this.activeMatchId;
      if (!authStore.userId || !matchId) return;

      const msgIndex = this.messages[matchId]?.findIndex(m => m.id === messageId);
      if (msgIndex === -1 || msgIndex === undefined) return;

      const message = this.messages[matchId][msgIndex];
      const reactions = { ...message.reactions };

      if (!reactions[emoji]) {
        reactions[emoji] = [];
      }

      const userIdx = reactions[emoji].indexOf(authStore.userId);
      if (userIdx !== -1) {
        // Remove reaction
        reactions[emoji].splice(userIdx, 1);
        if (reactions[emoji].length === 0) {
          delete reactions[emoji];
        }
      } else {
        // Add reaction
        reactions[emoji].push(authStore.userId);
      }

      try {
        if (isMockMode) {
          message.reactions = reactions;
        } else {
          const { error } = await supabase
            .from('messages')
            .update({ reactions })
            .eq('id', messageId);

          if (error) throw error;
          message.reactions = reactions;
        }
      } catch (err: any) {
        this.error = err.message;
      }
    },

    // SIMULATED REALTIME CHAT ENGINE (MOCK ONLY)
    simulateReply(matchId: string, partnerProfile: any, userMessageText: string) {
      // 1. Trigger typing indicator after 1.5 seconds
      setTimeout(() => {
        if (this.activeMatchId === matchId) {
          this.typingIndicators[matchId] = true;
        }
      }, 1500);

      // 2. Add message reply after 4.5 seconds
      setTimeout(async () => {
        this.typingIndicators[matchId] = false;
        
        // Use AI helper generator to write response
        const replyText = await generateIcebreaker({
          type: 'reply_suggestion',
          recipient: partnerProfile,
          lastMessageText: userMessageText
        });

        const replyMsg: Message = {
          id: 'msg_' + Math.random().toString(36).substring(2, 9),
          match_id: matchId,
          sender_id: partnerProfile.id,
          content: replyText,
          type: 'text',
          status: 'sent',
          reactions: {},
          created_at: new Date().toISOString()
        };

        if (this.messages[matchId]) {
          this.messages[matchId].push(replyMsg);
        }

        // Increment unread count if chat window is not focused on this match
        if (this.activeMatchId !== matchId) {
          const matchIndex = this.matches.findIndex(m => m.id === matchId);
          if (matchIndex !== -1) {
            this.matches[matchIndex].unreadCount = (this.matches[matchIndex].unreadCount || 0) + 1;
          }
        }

        // Update last message timestamp
        const matchIndex = this.matches.findIndex(m => m.id === matchId);
        if (matchIndex !== -1) {
          this.matches[matchIndex].last_message_at = replyMsg.created_at;
          
          // Re-sort matches array to put the active thread first
          const [movedMatch] = this.matches.splice(matchIndex, 1);
          this.matches.unshift(movedMatch);
        }
      }, 4500);
    }
  }
});
