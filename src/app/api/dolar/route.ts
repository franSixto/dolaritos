import { NextResponse } from 'next/server';
import { UsdService } from '@/services/usd-service';

export async function GET() {
  try {
    console.log('📊 Getting latest USD rate...');
    
    const latestRate = await UsdService.getLatestUsdRate();

    if (!latestRate) {
      return NextResponse.json(
        { 
          error: 'No USD rate data available',
          message: 'Please wait for the next sync cycle'
        },
        { status: 404 }
      );
    }

    console.log('✅ Returning USD rate:', latestRate);

    return NextResponse.json({
      valor: latestRate.valor,
      fecha: latestRate.fecha,
      ultimaActualizacion: latestRate.createdAt
    });

  } catch (error) {
    console.error('❌ Error in /api/dolar:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch USD rate',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
