# Dolarito - Dashboard Económico Argentina

Este es un dashboard minimalista desarrollado en Next.js que muestra datos económicos de Argentina en tiempo real.

## Tecnologías utilizadas
- Next.js 15 con App Router y TypeScript
- Tailwind CSS para estilos
- GSAP para animaciones fluidas
- API del Banco Central de la República Argentina (BCRA)

## Estructura del proyecto
- `/src/app` - Páginas y layout principal de Next.js
- `/src/components` - Componentes React reutilizables
- `/src/services` - Servicios para consumir APIs externas
- `/src/types` - Definiciones de tipos TypeScript

## Funcionalidades principales
- Dashboard responsive con grid adaptativo
- Tarjetas animadas para mostrar métricas económicas
- Actualización automática de datos cada 5 minutos
- Gráficos miniatura con animaciones GSAP
- Estados de carga con skeleton UI
- Botón de refresh manual

## APIs utilizadas
Todas las consultas se realizan a la API pública del BCRA:
`https://api.estadisticasbcra.com/`

## Datos mostrados
- Cotizaciones del dólar (blue, oficial, minorista)
- Reservas internacionales
- Tasas de interés (LELIQ)
- Indicadores de inflación
- MERVAL y variaciones

## Comandos de desarrollo
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Compilación para producción
- `npm run lint` - Verificación de código

El proyecto está optimizado para performance y experiencia de usuario, con animaciones suaves y diseño minimalista.
