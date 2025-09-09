export interface EconomicDataPoint {
  d: string; // fecha
  v: number; // valor
}

export interface EconomicIndicator {
  name: string;
  displayName: string;
  value: number;
  date: string;
  change?: number;
  changePercent?: number;
  category: 'dollar' | 'monetary' | 'rates' | 'inflation' | 'market';
  unit?: string;
  icon?: string;
}

export interface ApiResponse {
  data: EconomicDataPoint[];
}

export const API_ENDPOINTS = {
  // Dólares y cotizaciones principales
  usd: 'https://api.estadisticasbcra.com/usd',
  usd_of: 'https://api.estadisticasbcra.com/usd_of',
  usd_of_minorista: 'https://api.estadisticasbcra.com/usd_of_minorista',
  var_usd_vs_usd_of: 'https://api.estadisticasbcra.com/var_usd_vs_usd_of',
  
  // Base monetaria y reservas
  base: 'https://api.estadisticasbcra.com/base',
  base_usd: 'https://api.estadisticasbcra.com/base_usd',
  base_usd_of: 'https://api.estadisticasbcra.com/base_usd_of',
  reservas: 'https://api.estadisticasbcra.com/reservas',
  base_div_res: 'https://api.estadisticasbcra.com/base_div_res',
  
  // Tasas de interés
  tasa_leliq: 'https://api.estadisticasbcra.com/tasa_leliq',
  tasa_depositos_30_dias: 'https://api.estadisticasbcra.com/tasa_depositos_30_dias',
  tasa_prestamos_personales: 'https://api.estadisticasbcra.com/tasa_prestamos_personales',
  tasa_badlar: 'https://api.estadisticasbcra.com/tasa_badlar',
  
  // Inflación
  inflacion_mensual_oficial: 'https://api.estadisticasbcra.com/inflacion_mensual_oficial',
  inflacion_interanual_oficial: 'https://api.estadisticasbcra.com/inflacion_interanual_oficial',
  inflacion_esperada_oficial: 'https://api.estadisticasbcra.com/inflacion_esperada_oficial',
  
  // Mercado
  merval: 'https://api.estadisticasbcra.com/merval',
  merval_usd: 'https://api.estadisticasbcra.com/merval_usd',
  
  // Variaciones anuales
  var_usd_anual: 'https://api.estadisticasbcra.com/var_usd_anual',
  var_usd_oficial_anual: 'https://api.estadisticasbcra.com/var_usd_of_anual',
  var_merval_anual: 'https://api.estadisticasbcra.com/var_merval_anual',
} as const;

export type ApiEndpoint = keyof typeof API_ENDPOINTS;
