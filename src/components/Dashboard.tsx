'use client';

import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import MetricCard from './MetricCard';
import MiniChart from './MiniChart';
import UsdCard from './UsdCard';
import { EconomicDataService } from '@/services/economic-data';
import { EconomicDataPoint, ApiEndpoint } from '@/types/economic-data';

interface DashboardData {
  usd: EconomicDataPoint | null;
  usd_of: EconomicDataPoint | null;
  usd_of_minorista: EconomicDataPoint | null;
  var_usd_vs_usd_of: EconomicDataPoint | null;
  reservas: EconomicDataPoint | null;
  tasa_leliq: EconomicDataPoint | null;
  inflacion_mensual_oficial: EconomicDataPoint | null;
  inflacion_interanual_oficial: EconomicDataPoint | null;
  merval: EconomicDataPoint | null;
  merval_usd: EconomicDataPoint | null;
}

interface HistoricalData {
  [key: string]: EconomicDataPoint[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    usd: null,
    usd_of: null,
    usd_of_minorista: null,
    var_usd_vs_usd_of: null,
    reservas: null,
    tasa_leliq: null,
    inflacion_mensual_oficial: null,
    inflacion_interanual_oficial: null,
    merval: null,
    merval_usd: null,
  });

  const [historicalData, setHistoricalData] = useState<HistoricalData>({});
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'failed' | 'unknown'>('unknown');
  
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setConnectionStatus('testing');
      
      // Primero probamos la conexión
      console.log('🔍 Testing API connection...');
      const connectionTest = await EconomicDataService.testConnection();
      console.log('🔍 Connection test result:', connectionTest);
      
      setConnectionStatus(connectionTest ? 'connected' : 'failed');
      
      // Obtener datos principales
      const indicators = await EconomicDataService.getAllMainIndicators();
      
      const newData: DashboardData = {
        usd: null,
        usd_of: null,
        usd_of_minorista: null,
        var_usd_vs_usd_of: null,
        reservas: null,
        tasa_leliq: null,
        inflacion_mensual_oficial: null,
        inflacion_interanual_oficial: null,
        merval: null,
        merval_usd: null,
      };

      indicators.forEach(({ indicator, data: indicatorData }) => {
        if (indicatorData && indicator in newData) {
          newData[indicator as keyof DashboardData] = indicatorData;
        }
      });

      setData(newData);

      // Obtener datos históricos para los gráficos
      const historicalPromises = [
        { key: 'usd', endpoint: 'usd' as ApiEndpoint },
        { key: 'usd_of', endpoint: 'usd_of' as ApiEndpoint },
        { key: 'merval', endpoint: 'merval' as ApiEndpoint },
      ].map(async ({ key, endpoint }) => {
        const historical = await EconomicDataService.getHistoricalData(endpoint, 15);
        return { key, data: historical };
      });

      const historicalResults = await Promise.all(historicalPromises);
      const newHistoricalData: HistoricalData = {};
      
      historicalResults.forEach(({ key, data: histData }) => {
        newHistoricalData[key] = histData;
      });

      setHistoricalData(newHistoricalData);
      setLastUpdate(new Date());
      
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Actualizar cada 5 minutos
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (headerRef.current) {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: -30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
      );
    }

    if (gridRef.current) {
      const cards = gridRef.current.children;
      gsap.fromTo(
        cards,
        { opacity: 0, y: 50, stagger: 0.1 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.3 }
      );
    }
  }, []);

  const formatValue = (value: number | null, type: 'currency' | 'percent' | 'number' = 'number'): string => {
    if (value === null) return 'N/A';
    
    switch (type) {
      case 'currency':
        return EconomicDataService.formatCurrency(value);
      case 'percent':
        return EconomicDataService.formatPercent(value);
      default:
        return EconomicDataService.formatNumber(value);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <div ref={headerRef} className="container mx-auto px-6 pt-8 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Dolarito 💰
            </h1>
            <p className="text-slate-400">
              Dashboard económico de Argentina en tiempo real
            </p>
          </div>
          
          {lastUpdate && (
            <div className="text-right">
              <p className="text-xs text-slate-500">Última actualización</p>
              <p className="text-sm text-slate-300 font-mono">
                {lastUpdate.toLocaleTimeString('es-AR')}
              </p>
              {/* Indicador de conexión */}
              <div className="flex items-center justify-end mt-1 space-x-2">
                <span className={`
                  w-2 h-2 rounded-full 
                  ${connectionStatus === 'connected' ? 'bg-green-500' : 
                    connectionStatus === 'failed' ? 'bg-red-500' : 
                    connectionStatus === 'testing' ? 'bg-yellow-500 animate-pulse' : 'bg-gray-500'}
                `} />
                <span className="text-xs text-slate-400">
                  {connectionStatus === 'connected' ? 'Conectado' : 
                   connectionStatus === 'failed' ? 'Sin conexión' : 
                   connectionStatus === 'testing' ? 'Probando...' : 'Desconocido'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dashboard Grid */}
      <div ref={gridRef} className="container mx-auto px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          
          {/* Dólar Blue desde Base de Datos */}
          <UsdCard />

          {/* Dólar Oficial */}
          <MetricCard
            title="Dólar Oficial"
            value={formatValue(data.usd_of?.v || null, 'currency')}
            subtitle={data.usd_of?.d || 'Sin fecha'}
            icon="🏛️"
            loading={loading}
          />

          {/* Dólar Oficial Minorista */}
          <MetricCard
            title="USD Oficial Minorista"
            value={formatValue(data.usd_of_minorista?.v || null, 'currency')}
            subtitle={data.usd_of_minorista?.d || 'Sin fecha'}
            icon="🏪"
            loading={loading}
          />

          {/* Brecha */}
          <MetricCard
            title="Brecha USD"
            value={formatValue(data.var_usd_vs_usd_of?.v || null, 'percent')}
            subtitle={data.var_usd_vs_usd_of?.d || 'Sin fecha'}
            changePercent={data.var_usd_vs_usd_of?.v || undefined}
            icon="📊"
            loading={loading}
          />

          {/* Reservas con gráfico */}
          <div className="md:col-span-2 lg:col-span-2 xl:col-span-2">
            <MetricCard
              title="Reservas Internacionales"
              value={formatValue(data.reservas?.v || null, 'currency')}
              subtitle={data.reservas?.d || 'Sin fecha'}
              icon="🏦"
              loading={loading}
              className="h-full"
            />
          </div>

          {/* LELIQ */}
          <MetricCard
            title="Tasa LELIQ"
            value={formatValue(data.tasa_leliq?.v || null, 'percent')}
            subtitle={data.tasa_leliq?.d || 'Sin fecha'}
            icon="📈"
            loading={loading}
          />

          {/* Inflación Mensual */}
          <MetricCard
            title="Inflación Mensual"
            value={formatValue(data.inflacion_mensual_oficial?.v || null, 'percent')}
            subtitle={data.inflacion_mensual_oficial?.d || 'Sin fecha'}
            changePercent={data.inflacion_mensual_oficial?.v || undefined}
            icon="🔥"
            loading={loading}
          />

          {/* MERVAL con gráfico */}
          <div className="md:col-span-2 lg:col-span-2 xl:col-span-2">
            <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-xl p-6 h-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wide">
                  MERVAL
                </h3>
                <span className="text-2xl opacity-50">📈</span>
              </div>
              
              <div className="mb-4">
                <p className="text-2xl font-bold text-white font-mono">
                  {formatValue(data.merval?.v || null, 'number')}
                </p>
                <p className="text-xs text-slate-500">
                  {data.merval?.d || 'Sin fecha'}
                </p>
              </div>
              
              {historicalData.merval && (
                <MiniChart
                  data={historicalData.merval}
                  color="#10b981"
                  height={80}
                />
              )}
            </div>
          </div>

          {/* Inflación Interanual */}
          <MetricCard
            title="Inflación Interanual"
            value={formatValue(data.inflacion_interanual_oficial?.v || null, 'percent')}
            subtitle={data.inflacion_interanual_oficial?.d || 'Sin fecha'}
            changePercent={data.inflacion_interanual_oficial?.v || undefined}
            icon="📊"
            loading={loading}
          />

          {/* MERVAL USD */}
          <MetricCard
            title="MERVAL en USD"
            value={formatValue(data.merval_usd?.v || null, 'number')}
            subtitle={data.merval_usd?.d || 'Sin fecha'}
            icon="💹"
            loading={loading}
          />
          
        </div>
      </div>

      {/* Refresh Button */}
      <div className="fixed bottom-6 right-6">
        <button
          onClick={fetchData}
          disabled={loading}
          className={`
            bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full shadow-lg
            transition-all duration-200 hover:scale-105 border border-slate-700
            ${loading ? 'animate-spin' : 'hover:shadow-xl'}
          `}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
