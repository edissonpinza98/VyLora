import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Splash',
    component: () => import('../pages/Splash.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login.vue'),
    meta: { requiresAuth: false, guestOnly: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../pages/Register.vue'),
    meta: { requiresAuth: false, guestOnly: true }
  },
  {
    path: '/onboarding',
    name: 'Onboarding',
    component: () => import('../pages/Onboarding.vue'),
    meta: { requiresAuth: true, onboardingOnly: true }
  },
  {
    path: '/app',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true, requiresOnboarded: true },
    children: [
      {
        path: '',
        redirect: { name: 'Home' }
      },
      {
        path: 'home',
        name: 'Home',
        component: () => import('../pages/Home.vue')
      },
      {
        path: 'explore',
        name: 'Explore',
        component: () => import('../pages/Explore.vue')
      },
      {
        path: 'matches',
        name: 'Matches',
        component: () => import('../pages/Matches.vue')
      },
      {
        path: 'chat/:id',
        name: 'Chat',
        component: () => import('../components/chat/ChatWindow.vue')
      },
      {
        path: 'gamification',
        name: 'Gamification',
        component: () => import('../pages/Gamification.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../pages/Profile.vue')
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../pages/Settings.vue')
      },
      {
        path: 'premium',
        name: 'Premium',
        component: () => import('../pages/Premium.vue')
      },
      {
        path: 'admin',
        name: 'Admin',
        component: () => import('../pages/Admin.vue')
      }
    ]
  },
  // Catch-all redirect
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  
  // Wait for session check if needed
  if (!authStore.userId && localStorage.getItem('vylora_user_id')) {
    await authStore.initialize();
  }

  const isAuthenticated = authStore.isAuthenticated;
  const isOnboardingCompleted = authStore.isOnboardingCompleted;

  if (to.meta.requiresAuth && !isAuthenticated) {
    // Guest tries to access auth route
    next({ name: 'Login' });
  } else if (to.meta.guestOnly && isAuthenticated) {
    // Authenticated user tries to access login/register
    if (isOnboardingCompleted) {
      next({ name: 'Home' });
    } else {
      next({ name: 'Onboarding' });
    }
  } else if (isAuthenticated) {
    // Authenticated routing checks
    if (!isOnboardingCompleted && !to.meta.onboardingOnly && to.name !== 'Splash') {
      // Authenticated but onboarding incomplete: force onboarding
      next({ name: 'Onboarding' });
    } else if (isOnboardingCompleted && to.meta.onboardingOnly) {
      // Completed onboarding tries to access onboarding page again
      next({ name: 'Home' });
    } else {
      next();
    }
  } else {
    next();
  }
});

export default router;
