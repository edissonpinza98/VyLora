import { defineStore } from 'pinia';
import { supabase, isMockMode } from '../services/supabase';
import type { Profile } from '../types';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    userId: localStorage.getItem('vylora_user_id') || '',
    userEmail: localStorage.getItem('vylora_user_email') || '',
    profile: null as Profile | null,
    loading: false,
    error: null as string | null,
    isOnboardingCompleted: localStorage.getItem('vylora_onboarding_completed') === 'true',
  }),

  getters: {
    isAuthenticated: (state) => !!state.userId,
  },

  actions: {
    async initialize() {
      this.loading = true;
      try {
        if (isMockMode) {
          if (this.userId) {
            // Load mock profile
            const savedProfile = localStorage.getItem(`vylora_profile_${this.userId}`);
            if (savedProfile) {
              this.profile = JSON.parse(savedProfile);
            } else {
              // Create default mock profile
              this.profile = {
                id: this.userId,
                display_name: 'Edisson',
                age: 25,
                gender: 'male',
                preference: 'everyone',
                bio: 'Me encanta la tecnología, viajar y la música indie. Buscando conectar de verdad.',
                city: 'Bogotá',
                interests: ['Tecnología', 'Viajes', 'Música', 'Café', 'Cine'],
                languages: ['Español', 'Inglés'],
                studies: 'Ingeniería de Sistemas',
                job: 'Software Engineer',
                has_pets: true,
                smoker: false,
                drinker: false,
                wants_kids: false,
                level: 1,
                xp: 120,
                points: 150,
                verification_status: 'verified',
                is_admin: true,
                photos: [
                  { id: '1', profile_id: this.userId, url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600', sort_order: 0 }
                ]
              };
              localStorage.setItem(`vylora_profile_${this.userId}`, JSON.stringify(this.profile));
            }
          }
        } else {
          // Supabase session lookup
          const { data: { session }, error } = await supabase.auth.getSession();
          if (error) throw error;
          
          if (session?.user) {
            this.userId = session.user.id;
            this.userEmail = session.user.email || '';
            localStorage.setItem('vylora_user_id', this.userId);
            localStorage.setItem('vylora_user_email', this.userEmail);
            
            // Fetch profile
            const { data: profileData, error: profileErr } = await supabase
              .from('profiles')
              .select('*, photos(*)')
              .eq('id', this.userId)
              .single();
              
            if (!profileErr && profileData) {
              this.profile = profileData;
            }
          }
        }
      } catch (err: any) {
        this.error = err.message || 'Error al inicializar sesión';
      } finally {
        this.loading = false;
      }
    },

    async signInWithOtp(email: string) {
      this.loading = true;
      this.error = null;
      try {
        if (isMockMode) {
          // Just simulate sending OTP
          console.log(`Mock OTP sent to: ${email}`);
          this.userEmail = email;
          localStorage.setItem('vylora_user_email', email);
          return true;
        } else {
          const { error } = await supabase.auth.signInWithOtp({ email });
          if (error) throw error;
          this.userEmail = email;
          localStorage.setItem('vylora_user_email', email);
          return true;
        }
      } catch (err: any) {
        this.error = err.message || 'Error al enviar código de acceso';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async verifyOtp(token: string) {
      this.loading = true;
      this.error = null;
      try {
        if (isMockMode) {
          // Mock verification (accepts any code, default is 123456)
          const mockId = 'usr_' + Math.random().toString(36).substring(2, 11);
          this.userId = mockId;
          localStorage.setItem('vylora_user_id', mockId);
          await this.initialize();
          return true;
        } else {
          const { data, error } = await supabase.auth.verifyOtp({
            email: this.userEmail,
            token,
            type: 'email'
          });
          if (error) throw error;
          if (data.session?.user) {
            this.userId = data.session.user.id;
            localStorage.setItem('vylora_user_id', this.userId);
            await this.initialize();
            return true;
          }
          return false;
        }
      } catch (err: any) {
        this.error = err.message || 'Código de verificación incorrecto';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async signInWithOAuth(provider: 'google' | 'facebook' | 'apple') {
      this.loading = true;
      this.error = null;
      try {
        if (isMockMode) {
          // Simulate instant login
          const mockId = 'usr_oauth_' + Math.random().toString(36).substring(2, 11);
          this.userId = mockId;
          this.userEmail = `${provider}-user@vylora.com`;
          localStorage.setItem('vylora_user_id', mockId);
          localStorage.setItem('vylora_user_email', this.userEmail);
          await this.initialize();
          return true;
        } else {
          const { error } = await supabase.auth.signInWithOAuth({ provider });
          if (error) throw error;
          return true;
        }
      } catch (err: any) {
        this.error = err.message || `Error al iniciar sesión con ${provider}`;
        return false;
      } finally {
        this.loading = false;
      }
    },

    async signOut() {
      this.loading = true;
      try {
        if (!isMockMode) {
          await supabase.auth.signOut();
        }
        this.userId = '';
        this.userEmail = '';
        this.profile = null;
        this.isOnboardingCompleted = false;
        localStorage.removeItem('vylora_user_id');
        localStorage.removeItem('vylora_user_email');
        localStorage.removeItem('vylora_onboarding_completed');
      } catch (err: any) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    completeOnboarding(profileData: Partial<Profile>) {
      if (this.profile) {
        this.profile = { ...this.profile, ...profileData };
      } else {
        this.profile = {
          id: this.userId,
          display_name: profileData.display_name || 'Nuevo Usuario',
          age: profileData.age || 18,
          gender: profileData.gender || 'other',
          preference: profileData.preference || 'everyone',
          bio: profileData.bio || '',
          city: profileData.city || '',
          interests: profileData.interests || [],
          languages: profileData.languages || [],
          has_pets: profileData.has_pets || false,
          smoker: profileData.smoker || false,
          drinker: profileData.drinker || false,
          wants_kids: profileData.wants_kids || false,
          level: 1,
          xp: 0,
          points: 100,
          verification_status: 'unverified',
          is_admin: false,
          photos: profileData.photos || []
        };
      }
      this.isOnboardingCompleted = true;
      localStorage.setItem('vylora_onboarding_completed', 'true');
      localStorage.setItem(`vylora_profile_${this.userId}`, JSON.stringify(this.profile));
    }
  }
});
