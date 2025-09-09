'use client';

import { useState, useEffect } from 'react';

interface UsdRateData {
  valor: number;
  fecha: string;
  ultimaActualizacion: string;
}

interface UseUsdRateReturn {
  data: UsdRateData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useUsdRate(): UseUsdRateReturn {
  const [data, setData] = useState<UsdRateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsdRate = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/dolar');
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const usdData = await response.json();
      setData(usdData);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('❌ Error fetching USD rate:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsdRate();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchUsdRate
  };
}
