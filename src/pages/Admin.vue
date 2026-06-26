<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useChatStore } from '../stores/chat';
import { useExploreStore } from '../stores/explore';
import { useGamificationStore } from '../stores/gamification';
import {
  UsersIcon,
  ChartBarIcon,
  ShieldExclamationIcon,
  CurrencyDollarIcon,
  SparklesIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/vue/24/solid';

const authStore = useAuthStore();
const chatStore = useChatStore();
const exploreStore = useExploreStore();
const gamificationStore = useGamificationStore();

const activeTab = ref<'overview' | 'users' | 'reports' | 'logs'>('overview');

// Mock dashboard stats
const stats = computed(() => [
  { label: 'Usuarios Activos', value: '12,847', change: '+4.2%', icon: UsersIcon, color: 'text-primary bg-primary/15 border-primary/20' },
  { label: 'Matches Hoy', value: '1,203', change: '+12.8%', icon: SparklesIcon, color: 'text-accent bg-accent/15 border-accent/20' },
  { label: 'Ingresos Mensuales', value: '$48,320', change: '+8.1%', icon: CurrencyDollarIcon, color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/20' },
  { label: 'Reportes Pendientes', value: '23', change: '-2.4%', icon: ShieldExclamationIcon, color: 'text-amber-400 bg-amber-500/15 border-amber-500/20' }
]);

// Mock recent reports
const mockReports = ref([
  { id: 'r1', reporter: 'Camila', reported: 'UsuarioX', reason: 'Contenido inapropiado', status: 'pending', date: '2026-06-25' },
  { id: 'r2', reporter: 'Santiago', reported: 'FakeBot23', reason: 'Posible bot / spam', status: 'pending', date: '2026-06-25' },
  { id: 'r3', reporter: 'Valeria', reported: 'TrollUser', reason: 'Acoso verbal', status: 'resolved', date: '2026-06-24' },
  { id: 'r4', reporter: 'Sofía', reported: 'Scammer99', reason: 'Intento de estafa', status: 'dismissed', date: '2026-06-23' }
]);

// Mock system logs
const mockLogs = [
  { id: 'log1', type: 'auth', message: 'Nuevo registro: usuario camila@vylora.com', time: 'Hace 5 min', severity: 'info' },
  { id: 'log2', type: 'match', message: 'Match creado entre Valeria ↔ Edisson', time: 'Hace 12 min', severity: 'info' },
  { id: 'log3', type: 'report', message: 'Reporte #r2 escalado: posible bot detectado', time: 'Hace 28 min', severity: 'warning' },
  { id: 'log4', type: 'payment', message: 'Pago Premium recibido: $9.99 (txn_abc123)', time: 'Hace 1h', severity: 'success' },
  { id: 'log5', type: 'moderation', message: 'IA moderación: imagen rechazada por contenido explícito', time: 'Hace 2h', severity: 'warning' },
  { id: 'log6', type: 'system', message: 'Edge Function deploy completado: ai-icebreaker v2.1', time: 'Hace 3h', severity: 'info' }
];

const resolveReport = (reportId: string) => {
  const r = mockReports.value.find(rep => rep.id === reportId);
  if (r) r.status = 'resolved';
};

const dismissReport = (reportId: string) => {
  const r = mockReports.value.find(rep => rep.id === reportId);
  if (r) r.status = 'dismissed';
};

const severityClass = (sev: string) => {
  switch (sev) {
    case 'warning': return 'text-amber-400 bg-amber-500/10 border-amber-500/15';
    case 'success': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/15';
    default: return 'text-brand-gray bg-white/5 border-white/5';
  }
};

const statusBadge = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
    case 'resolved': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
    case 'dismissed': return 'bg-zinc-700/40 text-zinc-400 border-zinc-600/20';
    default: return 'bg-white/5 text-brand-gray border-white/5';
  }
};
</script>

<template>
  <div v-if="authStore.profile?.is_admin" class="space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-3xl font-extrabold text-white tracking-tight">Panel de Administración</h2>
      <p class="text-xs text-brand-gray mt-1">Monitorea usuarios, reportes, estadísticas y logs del sistema en tiempo real.</p>
    </div>

    <!-- Tab navigation -->
    <div class="flex gap-2 overflow-x-auto pb-1 select-none scrollbar-none">
      <button
        v-for="tab in [
          { id: 'overview', label: 'Resumen' },
          { id: 'users', label: 'Usuarios' },
          { id: 'reports', label: 'Reportes' },
          { id: 'logs', label: 'Logs' }
        ]"
        :key="tab.id"
        @click="activeTab = tab.id as any"
        class="text-xs font-semibold px-4.5 py-2.5 rounded-full border shrink-0 transition duration-200"
        :class="activeTab === tab.id
          ? 'bg-primary border-primary text-white shadow shadow-primary/20'
          : 'bg-white/5 border-white/5 text-brand-gray hover:text-white'"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- OVERVIEW TAB -->
    <div v-if="activeTab === 'overview'" class="space-y-6">
      <!-- Stats grid -->
      <div class="grid grid-cols-2 gap-4">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="glass-panel border border-white/5 rounded-2xl p-5 flex flex-col gap-3"
        >
          <div class="flex justify-between items-start">
            <div
              class="w-9 h-9 rounded-xl border flex items-center justify-center"
              :class="stat.color"
            >
              <component :is="stat.icon" class="w-4.5 h-4.5" />
            </div>
            <span
              class="text-[10px] font-bold px-2 py-0.5 rounded-full border"
              :class="stat.change.startsWith('+')
                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                : 'text-red-400 bg-red-500/10 border-red-500/20'"
            >
              {{ stat.change }}
            </span>
          </div>
          <div>
            <h3 class="text-2xl font-black text-white tracking-tight leading-none">{{ stat.value }}</h3>
            <span class="text-[10px] text-brand-gray mt-1 block font-medium">{{ stat.label }}</span>
          </div>
        </div>
      </div>

      <!-- Revenue chart mock -->
      <div class="glass-panel border border-white/5 rounded-[26px] p-6 space-y-4">
        <div class="flex justify-between items-center">
          <h4 class="text-sm font-bold text-white">Ingresos Últimos 7 Días</h4>
          <span class="text-[10px] text-accent font-bold bg-accent/10 border border-accent/20 px-2.5 py-0.5 rounded-full">+18.3%</span>
        </div>
        <!-- Simulated bar chart -->
        <div class="flex items-end justify-between gap-2 h-28 pt-4">
          <div v-for="(val, idx) in [45, 62, 38, 74, 55, 82, 91]" :key="idx" class="flex-1 flex flex-col items-center gap-1.5">
            <div
              class="w-full rounded-t-lg bg-gradient-to-t from-primary to-accent transition-all duration-500"
              :style="{ height: `${val}%` }"
            ></div>
            <span class="text-[8px] text-brand-gray">{{ ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][idx] }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- USERS TAB -->
    <div v-if="activeTab === 'users'" class="space-y-4">
      <div class="glass-panel border border-white/5 rounded-[26px] overflow-hidden divide-y divide-white/5">
        <div
          v-for="profile in exploreStore.profiles"
          :key="profile.id"
          class="px-5 py-4 flex items-center justify-between hover:bg-white/[0.02] transition"
        >
          <div class="flex items-center gap-3.5 min-w-0">
            <img
              :src="profile.photos?.[0]?.url"
              alt="Avatar"
              class="w-10 h-10 rounded-full object-cover border border-white/10 shrink-0"
            />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <h5 class="text-xs font-bold text-white truncate">{{ profile.display_name }}</h5>
                <span v-if="profile.verification_status === 'verified'" class="text-[8px] bg-primary/15 text-primary px-1.5 py-0.5 rounded font-bold border border-primary/20">✓</span>
              </div>
              <span class="text-[10px] text-brand-gray">{{ profile.city }} • {{ profile.age }} años • LVL {{ profile.level }}</span>
            </div>
          </div>
          <div class="flex gap-2 shrink-0 select-none">
            <span class="text-[9px] bg-white/5 border border-white/5 px-2 py-1 rounded text-brand-gray font-semibold">
              {{ profile.xp }} XP
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- REPORTS TAB -->
    <div v-if="activeTab === 'reports'" class="space-y-4">
      <div class="glass-panel border border-white/5 rounded-[26px] overflow-hidden divide-y divide-white/5">
        <div
          v-for="report in mockReports"
          :key="report.id"
          class="px-5 py-4 flex items-center justify-between hover:bg-white/[0.02] transition"
        >
          <div class="min-w-0 flex-1 pr-4">
            <div class="flex items-center gap-2">
              <h5 class="text-xs font-bold text-white">{{ report.reporter }} → {{ report.reported }}</h5>
              <span
                class="text-[8px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider"
                :class="statusBadge(report.status)"
              >
                {{ report.status === 'pending' ? 'Pendiente' : report.status === 'resolved' ? 'Resuelto' : 'Descartado' }}
              </span>
            </div>
            <p class="text-[10px] text-brand-gray mt-1 font-light">{{ report.reason }}</p>
            <span class="text-[9px] text-brand-gray/60 mt-0.5 block">{{ report.date }}</span>
          </div>

          <div v-if="report.status === 'pending'" class="flex gap-2 shrink-0 select-none">
            <button
              @click="resolveReport(report.id)"
              class="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg hover:bg-emerald-500/20 transition active:scale-95"
            >
              Resolver
            </button>
            <button
              @click="dismissReport(report.id)"
              class="text-[9px] font-bold bg-white/5 text-brand-gray border border-white/5 px-3 py-1.5 rounded-lg hover:bg-white/10 transition active:scale-95"
            >
              Descartar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- LOGS TAB -->
    <div v-if="activeTab === 'logs'" class="space-y-4">
      <div class="glass-panel border border-white/5 rounded-[26px] overflow-hidden divide-y divide-white/5">
        <div
          v-for="log in mockLogs"
          :key="log.id"
          class="px-5 py-3.5 flex items-center gap-3 hover:bg-white/[0.02] transition"
        >
          <div
            class="w-2 h-2 rounded-full shrink-0"
            :class="{
              'bg-brand-gray': log.severity === 'info',
              'bg-amber-400': log.severity === 'warning',
              'bg-emerald-400': log.severity === 'success'
            }"
          ></div>
          <div class="flex-1 min-w-0">
            <p class="text-[11px] text-[#E2E2E7] font-medium truncate">{{ log.message }}</p>
            <div class="flex items-center gap-2 mt-0.5">
              <span class="text-[9px] text-brand-gray/60 font-semibold uppercase">{{ log.type }}</span>
              <span class="text-[9px] text-brand-gray/40">•</span>
              <span class="text-[9px] text-brand-gray/60">{{ log.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Non-admin banner fallback (for demo: always hidden since we check is_admin) -->
  </div>

  <!-- Non-admin fallback -->
  <div v-else class="flex flex-col items-center justify-center h-[60vh] text-center px-6">
    <ExclamationTriangleIcon class="w-12 h-12 text-amber-500/50 mb-4" />
    <h3 class="text-lg font-bold text-white">Acceso Restringido</h3>
    <p class="text-xs text-brand-gray mt-2 max-w-xs leading-relaxed">
      Solo los administradores de Vylora pueden acceder a este panel. Si crees que deberías tener acceso, contacta al equipo de soporte.
    </p>
  </div>
</template>
