import { EconomicDataPoint, API_ENDPOINTS, ApiEndpoint } from '@/types/economic-data';

export class EconomicDataService {
  private static async fetchData(endpoint: string): Promise<EconomicDataPoint[]> {
    try {
      // Extraer solo el nombre del endpoint de la URL completa
      const endpointName = endpoint.replace('https://api.estadisticasbcra.com/', '');
      
      // Usar nuestro proxy interno para evitar problemas de CORS
      const proxyUrl = `/api/bcra?endpoint=${endpointName}`;
      
      console.log('🚀 Fetching data via proxy:', proxyUrl);
      console.log('🎯 Target endpoint:', endpointName);
      
      const response = await fetch(proxyUrl, {
        headers: {
          'Accept': 'application/json',
        },
        next: { revalidate: 300 }, // Cache por 5 minutos
      });

      console.log('📡 Proxy response status:', response.status);
      console.log('📡 Proxy response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Proxy response not ok:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        throw new Error(`Proxy error! status: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      const data: EconomicDataPoint[] = await response.json();
      console.log('✅ Data received via proxy:', data.length, 'items');
      return data;
    } catch (error) {
      console.error(`❌ Error fetching from ${endpoint}:`, error);
      
      // Si es un error de red, devolver array vacío en lugar de fallar
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.warn('🌐 Network error, returning empty data');
        return [];
      }
      
      return [];
    }
  }

  static async getLatestValue(endpointKey: ApiEndpoint): Promise<EconomicDataPoint | null> {
    const data = await this.fetchData(API_ENDPOINTS[endpointKey]);
    if (data.length === 0) return null;
    
    // Retorna el valor más reciente
    return data[data.length - 1];
  }

  static async getHistoricalData(endpointKey: ApiEndpoint, days = 30): Promise<EconomicDataPoint[]> {
    const data = await this.fetchData(API_ENDPOINTS[endpointKey]);
    
    // Retorna los últimos N días
    return data.slice(-days);
  }

  static async testConnection(): Promise<boolean> {
    try {
      console.log('🧪 Testing API connection via proxy...');
      
      // Probar usando nuestro proxy interno
      const testEndpoint = '/api/bcra?endpoint=usd';
      console.log('🧪 Testing proxy endpoint:', testEndpoint);
      
      const response = await fetch(testEndpoint, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      console.log('📡 Proxy test response:', response.status, response.ok);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Proxy works! Sample data:', data.slice(0, 2));
        return true;
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown' }));
        console.error('❌ Proxy test failed:', errorData);
      }
      
      return false;
    } catch (error) {
      console.error('❌ Connection test failed:', error);
      return false;
    }
  }

  static async getAllMainIndicators() {
    const indicators = [
      'usd',
      'usd_of',
      'usd_of_minorista',
      'var_usd_vs_usd_of',
      'reservas',
      'tasa_leliq',
      'inflacion_mensual_oficial',
      'inflacion_interanual_oficial',
      'merval',
      'merval_usd'
    ] as ApiEndpoint[];

    const results = await Promise.allSettled(
      indicators.map(async (indicator) => {
        const latest = await this.getLatestValue(indicator);
        return { indicator, data: latest };
      })
    );

    return results
      .filter((result): result is PromiseFulfilledResult<{ indicator: ApiEndpoint; data: EconomicDataPoint | null }> => 
        result.status === 'fulfilled' && result.value.data !== null
      )
      .map(result => result.value);
  }

  static calculateChange(current: number, previous: number): { change: number; changePercent: number } {
    const change = current - previous;
    const changePercent = previous !== 0 ? (change / previous) * 100 : 0;
    return { change, changePercent };
  }

  static formatCurrency(value: number, currency = 'ARS'): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  static formatPercent(value: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value / 100);
  }

  static formatNumber(value: number): string {
    return new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }
}
