import { defineStore } from 'pinia';
import { supabase, isMockMode } from '../services/supabase';
import { useAuthStore } from './auth';
import type { Profile, Photo, Settings } from '../types';

export const useProfileStore = defineStore('profile', {
  state: () => ({
    settings: {
      profile_id: '',
      email_notifications: true,
      push_notifications: true,
      incognito_mode: false,
      show_distance_in_km: true,
      age_range_min: 18,
      age_range_max: 35,
      max_distance_km: 30
    } as Settings,
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetchSettings() {
      const authStore = useAuthStore();
      if (!authStore.userId) return;

      this.loading = true;
      try {
        if (isMockMode) {
          const cachedSettings = localStorage.getItem(`vylora_settings_${authStore.userId}`);
          if (cachedSettings) {
            this.settings = JSON.parse(cachedSettings);
          } else {
            this.settings.profile_id = authStore.userId;
            localStorage.setItem(`vylora_settings_${authStore.userId}`, JSON.stringify(this.settings));
          }
        } else {
          const { data, error } = await supabase
            .from('settings')
            .select('*')
            .eq('profile_id', authStore.userId)
            .single();

          if (!error && data) {
            this.settings = data;
          }
        }
      } catch (err: any) {
        this.error = err.message || 'Error al obtener configuraciones';
      } finally {
        this.loading = false;
      }
    },

    async updateProfile(updates: Partial<Profile>) {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return false;

      this.loading = true;
      try {
        if (isMockMode) {
          authStore.profile = { ...authStore.profile, ...updates };
          localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(authStore.profile));
          return true;
        } else {
          const { error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', authStore.userId);

          if (error) throw error;
          authStore.profile = { ...authStore.profile, ...updates };
          return true;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al actualizar perfil';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async updateSettings(updates: Partial<Settings>) {
      const authStore = useAuthStore();
      if (!authStore.userId) return false;

      this.loading = true;
      try {
        this.settings = { ...this.settings, ...updates };
        if (isMockMode) {
          localStorage.setItem(`vylora_settings_${authStore.userId}`, JSON.stringify(this.settings));
          return true;
        } else {
          const { error } = await supabase
            .from('settings')
            .update(updates)
            .eq('profile_id', authStore.userId);

          if (error) throw error;
          return true;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al guardar configuraciones';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async uploadPhoto(photoUrl: string) {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return false;

      try {
        const photos = authStore.profile.photos || [];
        const nextOrder = photos.length;
        
        const newPhoto: Photo = {
          id: isMockMode ? 'photo_' + Math.random().toString(36).substring(2, 9) : '',
          profile_id: authStore.userId,
          url: photoUrl,
          sort_order: nextOrder
        };

        if (isMockMode) {
          photos.push(newPhoto);
          authStore.profile.photos = [...photos];
          localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(authStore.profile));
          return true;
        } else {
          const { data, error } = await supabase
            .from('photos')
            .insert(newPhoto)
            .select()
            .single();

          if (error) throw error;
          if (data) {
            photos.push(data);
            authStore.profile.photos = [...photos];
          }
          return true;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al cargar foto';
        return false;
      }
    },

    async deletePhoto(photoId: string) {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return false;

      try {
        let photos = authStore.profile.photos || [];
        photos = photos.filter(p => p.id !== photoId);

        // Re-index sort order
        photos.forEach((p, idx) => {
          p.sort_order = idx;
        });

        if (isMockMode) {
          authStore.profile.photos = photos;
          localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(authStore.profile));
          return true;
        } else {
          const { error } = await supabase
            .from('photos')
            .delete()
            .eq('id', photoId);

          if (error) throw error;
          
          // Batch update orders in Supabase
          for (const p of photos) {
            await supabase
              .from('photos')
              .update({ sort_order: p.sort_order })
              .eq('id', p.id);
          }

          authStore.profile.photos = photos;
          return true;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al borrar foto';
        return false;
      }
    },

    async reorderPhotos(newPhotos: Photo[]) {
      const authStore = useAuthStore();
      if (!authStore.userId || !authStore.profile) return;

      authStore.profile.photos = newPhotos;
      if (isMockMode) {
        localStorage.setItem(`vylora_profile_${authStore.userId}`, JSON.stringify(authStore.profile));
      } else {
        try {
          for (const p of newPhotos) {
            await supabase
              .from('photos')
              .update({ sort_order: p.sort_order })
              .eq('id', p.id);
          }
        } catch (err: any) {
          this.error = err.message;
        }
      }
    }
  }
});
