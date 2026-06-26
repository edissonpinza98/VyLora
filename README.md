# VYLORA - Conecta. Comparte. Crea algo real.

Una plataforma premium moderna para conocer personas, hacer amigos o encontrar pareja. Diseñada con una experiencia de usuario elegante, intuitiva y extremadamente rápida.

![VYLORA](https://img.shields.io/badge/Vue-3.5-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-4.3-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

## 🚀 Características

### Core
- ✅ **Autenticación completa**: Email OTP, OAuth (Google, Apple, Facebook), Teléfono
- ✅ **Sistema de Matches**: Swipe gestures (like, dislike, superlike) con animaciones fluidas
- ✅ **Chat Realtime**: Mensajes texto, fotos, audio, reacciones, editar/eliminar, typing indicators
- ✅ **Stories**: Carrusel de historias con progreso automático
- ✅ **Gamificación**: XP, niveles, misiones diarias, insignias, leaderboard
- ✅ **IA Rompehielos**: Asistente de IA para sugerir conversaciones

### Premium
- ✅ **Suscripción Premium**: UI completa con simulación de pago
- ✅ **Boost de perfil**: Destacar perfil en búsquedas
- ✅ **Filtros avanzados**: Búsqueda por preferencias específicas
- ✅ **Ver quién te dio like**: Desbloquear likes recibidos

### Seguridad
- ✅ **Row Level Security (RLS)**: Políticas de seguridad completas en Supabase
- ✅ **Verificación de identidad**: Sistema de verificación facial
- ✅ **Reporte y bloqueo**: Sistema de moderación de usuarios
- ✅ **Detección de bots**: IA para detectar comportamientos sospechosos

### Admin
- ✅ **Dashboard completo**: Estadísticas, usuarios, reportes, logs
- ✅ **Moderación**: Gestión de reportes y usuarios
- ✅ **Analytics**: Métricas en tiempo real

## 🛠️ Stack Tecnológico

### Frontend
- **Vue 3** con Composition API y `<script setup>`
- **TypeScript** para type safety
- **Vite** para build tooling ultra rápido
- **Vue Router** con guards de autenticación
- **Pinia** para state management
- **TailwindCSS v4** con tema personalizado
- **Heroicons** para iconos
- **VueUse** para composables reutilizables
- **Vite PWA** para Progressive Web App

### Backend
- **Supabase** (PostgreSQL, Auth, Storage, Realtime)
- **Edge Functions** para lógica serverless
- **RPC Functions** para procedimientos almacenados
- **Row Level Security** para seguridad a nivel de fila

### Despliegue
- **Vercel** para hosting frontend
- **Supabase** para backend y base de datos

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- Cuenta de Supabase

### Pasos

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/vylora.git
cd vylora
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de Supabase:
```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

4. **Ejecutar el schema de base de datos**
```bash
# En el dashboard de Supabase, ve a SQL Editor
# Copia y ejecuta el contenido de supabase/schema.sql
```

5. **Iniciar desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🏗️ Estructura del Proyecto

```
vylora/
├── src/
│   ├── assets/          # Imágenes y recursos estáticos
│   ├── components/      # Componentes reutilizables
│   │   ├── chat/       # Componentes de chat
│   │   ├── common/     # Componentes comunes (Toast, etc.)
│   │   └── discover/   # Componentes de descubrimiento
│   ├── composables/     # Composables de Vue (useLocalStorage, etc.)
│   ├── layouts/        # Layouts de la aplicación
│   ├── pages/          # Páginas de la aplicación
│   ├── router/         # Configuración de Vue Router
│   ├── services/       # Servicios (Supabase, AI)
│   ├── stores/         # Stores de Pinia
│   ├── types/          # Definiciones de TypeScript
│   ├── utils/          # Funciones helper
│   ├── App.vue         # Componente raíz
│   ├── index.css       # Estilos globales
│   └── main.ts         # Punto de entrada
├── supabase/
│   ├── functions/      # Edge Functions de Supabase
│   └── schema.sql      # Schema de base de datos
├── public/             # Archivos públicos
├── index.html          # HTML principal
├── package.json        # Dependencias
├── vite.config.ts      # Configuración de Vite
└── tsconfig.json       # Configuración de TypeScript
```

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Type checking
npm run type-check
```

## 📱 PWA

VYLORA es una Progressive Web App completa. Para instalarla:

1. Abre la aplicación en un navegador compatible (Chrome, Safari, Edge)
2. Verás el prompt de instalación o el icono de "Agregar a inicio"
3. La app se instalará como una app nativa

## 🚀 Despliegue en Vercel

### Configuración Automática

1. **Conectar repositorio a Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Importa tu repositorio de GitHub

2. **Configurar variables de entorno**
   - Agrega `VITE_SUPABASE_URL`
   - Agrega `VITE_SUPABASE_ANON_KEY`

3. **Desplegar**
   - Vercel detectará automáticamente que es un proyecto Vite
   - Haz clic en "Deploy"

### Configuración Manual (vercel.json)

El proyecto incluye configuración para Vercel en `vercel.json`:
- Build command: `npm run build`
- Output directory: `dist`
- Headers para PWA y seguridad

## 🔐 Seguridad

### Row Level Security (RLS)

Todas las tablas tienen políticas RLS implementadas:
- Los usuarios solo pueden ver/editar sus propios datos
- Los mensajes solo son visibles para los participantes del match
- Los perfiles son públicos pero editables solo por el dueño

### Variables de Entorno

Nunca commits las variables de entorno. Usa `.env.example` como plantilla.

## 📊 Base de Datos

### Tablas Principales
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

### RPC Functions
- `get_compatible_profiles` - Obtener perfiles compatibles
- `add_xp` - Agregar XP a usuario
- `get_unread_count` - Contar mensajes no leídos
- `search_by_interests` - Buscar por intereses

## 🎨 Personalización

### Colores de Marca

Edita `src/index.css` para personalizar:

```css
--color-primary: #7C3AED;
--color-secondary: #A855F7;
--color-accent: #EC4899;
--color-brand-bg: #09090B;
--color-brand-card: #18181B;
```

### Tipografía

La app usa **Outfit** y **Plus Jakarta Sans** de Google Fonts.

## 🐛 Troubleshooting

### Error de conexión a Supabase
- Verifica que las variables de entorno estén correctas
- Revisa que el proyecto de Supabase esté activo
- Verifica las políticas RLS en el dashboard

### Build falla
- Borra `node_modules` y `package-lock.json`
- Ejecuta `npm install` nuevamente
- Verifica que Node.js sea versión 18+

### PWA no funciona
- Verifica que el build sea HTTPS (requerido para PWA)
- Revisa la configuración en `vite.config.ts`

## 📄 Licencia

Este proyecto es propiedad de VYLORA. Todos los derechos reservados.

## 🤝 Contribuciones

Este es un proyecto privado. No se aceptan contribuciones externas en este momento.

## 📞 Soporte

Para soporte técnico, contacta a: support@vylora.com

---

**Desarrollado con ❤️ usando Vue 3, TypeScript y Supabase**
