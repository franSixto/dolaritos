import { prisma } from '@/lib/prisma';
import { buildAuthHeaders } from './api-config';

export interface UsdData {
  id: string;
  fecha: string;
  valor: number;
  createdAt: Date;
}

export class UsdService {
  /**
   * Obtiene el último valor del dólar desde la base de datos
   */
  static async getLatestUsdRate(): Promise<UsdData | null> {
    try {
      const latestRate = await prisma.usdRate.findFirst({
        orderBy: {
          fecha: 'desc'
        }
      });

      if (!latestRate) {
        return null;
      }

      return {
        id: latestRate.id,
        fecha: latestRate.fecha.toISOString().split('T')[0], // YYYY-MM-DD
        valor: latestRate.valor,
        createdAt: latestRate.createdAt
      };
    } catch (error) {
      console.error('❌ Error fetching USD rate from DB:', error);
      throw new Error('Failed to fetch USD rate from database');
    }
  }

  /**
   * Obtiene el valor del dólar desde la API del BCRA
   */
  static async fetchUsdFromBCRA(): Promise<number> {
    try {
      const apiUrl = 'https://api.estadisticasbcra.com/usd';
      console.log('🚀 Fetching USD from BCRA API:', apiUrl);

      const response = await fetch(apiUrl, {
        headers: buildAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`BCRA API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('📡 BCRA API response:', data);

      // La API devuelve un array, tomamos el último valor
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Invalid response format from BCRA API');
      }

      const latestData = data[data.length - 1];
      return parseFloat(latestData.v);

    } catch (error) {
      console.error('❌ Error fetching USD from BCRA:', error);
      throw error;
    }
  }

  /**
   * Guarda o actualiza el valor del dólar en la base de datos
   */
  static async saveUsdRate(valor: number, fecha?: Date): Promise<UsdData> {
    try {
      const fechaToSave = fecha || new Date();
      const fechaStr = fechaToSave.toISOString().split('T')[0];

      console.log('💾 Saving USD rate:', { valor, fecha: fechaStr });

      const savedRate = await prisma.usdRate.upsert({
        where: {
          fecha: new Date(fechaStr)
        },
        update: {
          valor: valor
        },
        create: {
          fecha: new Date(fechaStr),
          valor: valor
        }
      });

      console.log('✅ USD rate saved successfully:', savedRate);

      return {
        id: savedRate.id,
        fecha: fechaStr,
        valor: savedRate.valor,
        createdAt: savedRate.createdAt
      };

    } catch (error) {
      console.error('❌ Error saving USD rate:', error);
      throw new Error('Failed to save USD rate to database');
    }
  }

  /**
   * Sincroniza datos desde BCRA API y los guarda en DB
   */
  static async syncFromBCRA(): Promise<UsdData> {
    try {
      console.log('🔄 Starting USD sync from BCRA...');
      
      const valor = await this.fetchUsdFromBCRA();
      const savedData = await this.saveUsdRate(valor);
      
      console.log('✅ USD sync completed:', savedData);
      return savedData;

    } catch (error) {
      console.error('❌ USD sync failed:', error);
      throw error;
    }
  }
}
