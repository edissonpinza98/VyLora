# Arquitectura de VYLORA

## Visión General

VYLORA es una aplicación SPA (Single Page Application) construida con Vue 3, TypeScript y Supabase. La arquitectura sigue principios de separación de responsabilidades y escalabilidad.

## Frontend Architecture

### Estructura de Componentes

```
src/
├── components/          # Componentes reutilizables
│   ├── chat/           # Componentes específicos de chat
│   ├── common/         # Componentes compartidos (Toast, Modal)
│   └── discover/       # Componentes de descubrimiento (CardStack)
├── layouts/            # Layouts de la aplicación
│   ├── AuthLayout.vue  # Layout para páginas de autenticación
│   └── MainLayout.vue  # Layout principal con navegación
├── pages/              # Páginas de la aplicación
├── composables/        # Vue Composables reutilizables
├── stores/             # Pinia stores (state management)
├── services/           # Servicios externos (Supabase, AI)
├── utils/              # Funciones helper
└── types/              # Definiciones TypeScript
```

### State Management (Pinia)

VYLORA usa Pinia para el estado global:

- **auth.ts**: Estado de autenticación, perfil de usuario
- **chat.ts**: Mensajes, matches, typing indicators
- **explore.ts**: Perfiles para descubrir, swipe actions
- **gamification.ts**: XP, niveles, misiones, insignias
- **profile.ts**: Edición de perfil, configuración

### Routing (Vue Router)

El router implementa guards para:
- Redirigir usuarios no autenticados
- Forzar onboarding para nuevos usuarios
- Proteger rutas de admin
- Lazy loading de todas las rutas

## Backend Architecture

### Supabase

VYLORA usa Supabase como backend BaaS (Backend as a Service):

#### Base de Datos (PostgreSQL)

16 tablas con relaciones y RLS:
- `profiles` - Perfiles de usuarios
- `photos` - Fotos de perfil
- `likes` - Likes y dislikes
- `matches` - Matches entre usuarios
- `messages` - Mensajes de chat
- `notifications` - Notificaciones
- `subscriptions` - Suscripciones Premium
- `badges` - Insignias de gamificación
- `missions` - Misiones diarias
- `reports` - Reportes de usuarios
- Y más...

#### Autenticación

- Email OTP (magic link)
- OAuth (Google, Apple, Facebook)
- Teléfono (SMS)
- Row Level Security integrado

#### Realtime

- Suscripciones a cambios en tiempo real
- Typing indicators en chat
- Notificaciones push

#### Storage

- Upload de fotos de perfil
- CDN automático
- Transformaciones de imagen

### Edge Functions

Funciones serverless en Deno:

- **ai-icebreaker**: Genera sugerencias de conversación con IA
- **send-notification**: Envía notificaciones push

### RPC Functions

Procedimientos almacenados en PostgreSQL:

- `get_compatible_profiles`: Obtiene perfiles compatibles con scoring
- `add_xp`: Agrega XP y maneja level up
- `get_unread_count`: Cuenta mensajes no leídos
- `search_by_interests`: Busca por intereses compartidos

## Seguridad

### Row Level Security (RLS)

Todas las tablas tienen políticas RLS:

```sql
-- Ejemplo: Perfiles
create policy "Anyone can read profiles" on public.profiles 
    for select using (true);
create policy "Users can update their own profile" on public.profiles 
    for update using (auth.uid() = id);
```

### Validación de Datos

- Validación en frontend (composables)
- Validación en backend (constraints de PostgreSQL)
- Sanitización de inputs

### Autenticación

- JWT tokens manejados por Supabase
- Refresh tokens automáticos
- Session management

## Performance

### Optimizaciones Frontend

- Lazy loading de rutas
- Code splitting automático por Vite
- Imágenes optimizadas con Unsplash
- Debouncing en inputs de búsqueda
- Virtual scrolling para listas largas

### Optimizaciones Backend

- Índices en columnas frecuentemente consultadas
- RPC functions para queries complejas
- Caching con Edge Functions
- CDN de Supabase Storage

## PWA

VYLORA es una Progressive Web App completa:

- Service Worker para offline
- Manifest para instalación
- Caching strategy: NetworkFirst para API, CacheFirst para assets
- Push notifications (preparado para implementación)

## Escalabilidad

### Horizontal Scaling

- Frontend: Vercel (CDN global)
- Backend: Supabase (auto-scaling)
- Database: PostgreSQL (read replicas disponibles)

### Vertical Scaling

- Optimización de queries
- Índices adicionales según necesidad
- Edge Functions para computación intensiva

## Monitoreo

### Logs

- Console logging en desarrollo
- Error tracking preparado para integración
- Admin dashboard con logs del sistema

### Analytics

- Event tracking preparado
- Dashboard de estadísticas en admin
- Métricas de uso de features

## Desarrollo

### Environment Variables

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```

### Scripts

```bash
npm run dev          # Desarrollo
npm run build        # Build producción
npm run preview      # Preview local
npm run type-check   # Type checking
```

## Testing

Preparado para implementación de testing:

- Unit tests con Vitest
- Component tests con Vue Test Utils
- E2E tests con Playwright
