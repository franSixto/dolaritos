import { NextRequest, NextResponse } from 'next/server';
import { buildAuthHeaders } from '@/services/api-config';

export async function GET(request: NextRequest) {
  try {
    // Obtener el endpoint desde los parámetros de consulta
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');

    if (!endpoint) {
      return NextResponse.json(
        { error: 'Endpoint parameter is required' },
        { status: 400 }
      );
    }

    // Construir la URL completa
    const apiUrl = `https://api.estadisticasbcra.com/${endpoint}`;
    console.log('🚀 Proxying request to:', apiUrl);

    // Hacer la request desde el servidor (sin restricciones CORS)
    const response = await fetch(apiUrl, {
      headers: buildAuthHeaders(),
      // No usamos next.revalidate aquí porque estamos en un API route
    });

    console.log('📡 BCRA API response:', response.status, response.ok);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ BCRA API error:', response.status, errorText);
      
      return NextResponse.json(
        { 
          error: `BCRA API error: ${response.status}`,
          details: errorText 
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ Data received from BCRA:', data?.length || 'unknown', 'items');

    // Devolver los datos con headers CORS apropiados
    return NextResponse.json(data, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });

  } catch (error) {
    console.error('❌ Proxy error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch data from BCRA API',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Manejar requests OPTIONS para CORS preflight
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
