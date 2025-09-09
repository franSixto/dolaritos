import { NextRequest, NextResponse } from 'next/server';
import { UsdService } from '@/services/usd-service';

export async function POST(request: NextRequest) {
  try {
    // Verificar autorización del cron job
    const authHeader = request.headers.get('authorization');
    const expectedAuth = `Bearer ${process.env.CRON_SECRET}`;

    if (!authHeader || authHeader !== expectedAuth) {
      console.log('🚫 Unauthorized cron request');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('⏰ Cron job triggered: USD sync');

    // Sincronizar datos desde BCRA
    const syncedData = await UsdService.syncFromBCRA();

    console.log('✅ Cron job completed successfully:', syncedData);

    return NextResponse.json({
      success: true,
      message: 'USD rate synced successfully',
      data: syncedData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Cron job failed:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Sync failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

// También permitir GET para testing manual
export async function GET(request: NextRequest) {
  return POST(request);
}
