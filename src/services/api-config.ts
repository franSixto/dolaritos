interface ApiConfig {
  token?: string;
  baseUrl?: string;
  headers?: Record<string, string>;
}

export const getApiConfig = (): ApiConfig => {
  return {
    token: process.env.BCRA_TOKEN || process.env.NEXT_PUBLIC_BCRA_TOKEN,
    baseUrl: process.env.API_BASE_URL || 'https://api.estadisticasbcra.com',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      // Agregamos headers para CORS
      'Access-Control-Allow-Origin': '*',
    }
  };
};

export const buildAuthHeaders = (customHeaders?: Record<string, string>): Record<string, string> => {
  const config = getApiConfig();
  const headers = { ...config.headers, ...customHeaders };

  if (config.token) {
    // Configura según el tipo de autenticación que use tu API
    headers['Authorization'] = `Bearer ${config.token}`;
    
    // Si la API usa un header personalizado, descomenta y ajusta:
    // headers['X-API-Key'] = config.token;
    // headers['X-Access-Token'] = config.token;
  }

  console.log('🔑 Built headers:', headers);
  return headers;
};

// Función para headers simples sin auth (para testing)
export const buildSimpleHeaders = (): Record<string, string> => {
  return {
    'Accept': 'application/json',
  };
};
