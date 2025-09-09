# Dolarito 💰

Dashboard minimalista y animado para visualizar datos económicos de Argentina en tiempo real.

## 🚀 Características

- **Dashboard en tiempo real**: Datos actualizados automáticamente cada 5 minutos
- **Animaciones fluidas**: Implementado con GSAP para transiciones suaves
- **Diseño minimalista**: Interface moderna usando Tailwind CSS
- **Responsive**: Optimizado para todos los dispositivos
- **TypeScript**: Tipado estático para mayor confiabilidad
- **Next.js 15**: Framework React moderno con App Router

## 📊 Datos Mostrados

### Cotizaciones del Dólar
- Dólar Blue
- Dólar Oficial
- Dólar Oficial Minorista
- Brecha entre dólar blue y oficial

### Indicadores Económicos
- Reservas Internacionales del BCRA
- Tasa LELIQ
- Inflación Mensual e Interanual
- MERVAL y MERVAL en USD

## 🛠️ Tecnologías

- **Next.js 15** - Framework React
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **GSAP** - Animaciones de alta performance
- **Prisma** - ORM para base de datos
- **Neon** - Base de datos PostgreSQL serverless
- **ESLint** - Linting de código

## 🏃‍♂️ Desarrollo

### Comandos disponibles

```bash
# Ejecutar en modo desarrollo
npm run dev

# Compilar para producción
npm run build

# Ejecutar versión de producción
npm start

# Linting
npm run lint

# Base de datos
npm run db:generate    # Generar cliente Prisma
npm run db:push        # Sincronizar schema con DB
npm run db:migrate     # Crear migración
npm run db:studio      # Abrir Prisma Studio
npm run db:reset       # Resetear base de datos
```

### Estructura del proyecto

```
src/
├── app/                    # App Router de Next.js
│   ├── api/               # API Routes
│   │   ├── bcra/         # Proxy para API BCRA (legacy)
│   │   ├── dolar/        # Endpoint público del dólar
│   │   └── cron/         # Cron jobs
│   ├── layout.tsx         # Layout principal
│   ├── page.tsx           # Página home
│   └── globals.css        # Estilos globales
├── components/            # Componentes React
│   ├── Dashboard.tsx      # Componente principal del dashboard
│   ├── MetricCard.tsx     # Tarjeta para mostrar métricas
│   ├── MiniChart.tsx      # Gráfico miniatura con GSAP
│   └── UsdCard.tsx        # Tarjeta optimizada para USD
├── hooks/                 # Custom hooks
│   └── use-usd-rate.ts    # Hook para consumir USD desde DB
├── lib/                   # Librerías y configuración
│   └── prisma.ts          # Cliente de Prisma
├── services/              # Servicios para APIs
│   ├── economic-data.ts   # Servicio para datos del BCRA (legacy)
│   ├── usd-service.ts     # Servicio optimizado para USD
│   └── api-config.ts      # Configuración de APIs
└── types/                 # Definiciones de tipos TypeScript
    └── economic-data.ts   # Tipos para datos económicos
prisma/
└── schema.prisma          # Schema de la base de datos
```

## 🔌 API y Base de Datos

### Optimización de requests
- **Solo 4 consultas/día** a la API del BCRA (9:00, 12:00, 15:00, 18:00)
- **Persistencia en Neon** (PostgreSQL serverless)
- **Cron jobs automáticos** en Vercel
- **Endpoint optimizado** `/api/dolar` que consulta solo la DB

### Base de datos
- **Neon PostgreSQL**: Base de datos serverless
- **Prisma ORM**: Gestión de datos tipada
- **Modelo UsdRate**: id, fecha, valor, timestamps

### Configuración de API Token (Opcional)

Si tienes un token de acceso para la API del BCRA:

1. Crea un archivo `.env.local` en la raíz del proyecto:
```bash
cp .env.example .env.local
```

2. Agrega tu configuración en el archivo `.env.local`:
```env
# Token API BCRA
BCRA_TOKEN=tu_token_de_acceso_aqui

# Base de datos Neon
DATABASE_URL="postgresql://username:password@hostname:5432/database?sslmode=require"

# Cron secret para Vercel
CRON_SECRET=tu_secret_muy_seguro_aqui
```

**Nota**: Los archivos `.env.local` están en `.gitignore` y no se subirán al repositorio por seguridad.

## 🎨 Personalización

### Colores
Los colores principales están definidos en Tailwind CSS:
- Fondo: `slate-950` a `slate-900`
- Tarjetas: `slate-900/50` con `backdrop-blur-sm`
- Texto: `white` y variaciones de `slate`

### Animaciones
Las animaciones están configuradas en los componentes usando GSAP:
- Entrada de tarjetas: `power2.out`
- Actualización de valores: Scale y fade
- Gráficos: Stroke animation

## 📱 Responsive Design

- **Mobile**: 1 columna
- **Tablet (md)**: 2 columnas  
- **Desktop (lg)**: 3 columnas
- **Large (xl)**: 4 columnas

## 🔄 Actualización de Datos

- Automática cada 5 minutos
- Botón de refresh manual
- Indicador de última actualización
- Loading states durante la carga

## 🚦 Estados de Carga

- Skeleton loading para tarjetas
- Animaciones de transición
- Error handling silencioso con logs

## 🎯 Próximas Mejoras

- [ ] Gráficos históricos más detallados
- [ ] Alertas de cambios significativos
- [ ] Modo oscuro/claro
- [ ] Filtros por período de tiempo
- [ ] PWA para uso offline
- [ ] Notificaciones push

## 🚀 Deployment en Vercel con Neon

### 1. Configurar Neon Database

1. Ve a [neon.tech](https://neon.tech) y crea una cuenta
2. Crea un nuevo proyecto PostgreSQL
3. Copia la connection string desde el dashboard
4. Asegúrate de que termine con `?sslmode=require`

### 2. Variables de entorno en Vercel

1. Ve a tu proyecto en Vercel Dashboard
2. Settings → Environment Variables
3. Agrega estas variables:

```env
DATABASE_URL=postgresql://username:password@hostname:5432/database?sslmode=require
BCRA_TOKEN=tu_token_del_bcra
CRON_SECRET=un_secret_muy_seguro_para_cron
```

### 3. Deploy inicial

```bash
# Generar cliente Prisma
npm run db:generate

# Push del schema a Neon (primera vez)
npm run db:push

# Deploy a Vercel
vercel --prod
```

### 4. Verificar cron jobs

1. En Vercel Dashboard → Functions
2. Busca `/api/cron/sync-usd`
3. Verifica que esté configurado para ejecutarse a las 9, 12, 15 y 18 hs

### 5. Testing

```bash
# Test manual del cron
curl -X POST https://tu-app.vercel.app/api/cron/sync-usd \
  -H "Authorization: Bearer tu_cron_secret"

# Test del endpoint público
curl https://tu-app.vercel.app/api/dolar
```

### 6. Monitoreo

- Logs de Vercel para verificar ejecución de cron jobs
- Neon Dashboard para verificar datos en la tabla
- `/api/dolar` debería devolver siempre el último valor guardado

---

Desarrollado con ❤️ para la comunidad argentina 🇦🇷
