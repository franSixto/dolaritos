'use client';

import { useUsdRate } from '@/hooks/use-usd-rate';
import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';

export default function UsdCard() {
  const { data, loading, error, refetch } = useUsdRate();
  const cardRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(cardRef.current, 
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
      );
    }
  }, []);

  useEffect(() => {
    if (data?.valor && valueRef.current) {
      gsap.fromTo(valueRef.current,
        { scale: 1.1, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.3, ease: "power2.out" }
      );
    }
  }, [data?.valor]);

  if (loading) {
    return (
      <div ref={cardRef} className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-6 border border-slate-800/50">
        <div className="animate-pulse">
          <div className="h-4 bg-slate-700 rounded w-24 mb-3"></div>
          <div className="h-8 bg-slate-700 rounded w-32 mb-2"></div>
          <div className="h-3 bg-slate-700 rounded w-20"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div ref={cardRef} className="bg-red-900/20 backdrop-blur-sm rounded-xl p-6 border border-red-700/50">
        <h3 className="text-red-400 font-semibold mb-2">Error</h3>
        <p className="text-red-300 text-sm">{error}</p>
        <button 
          onClick={refetch}
          className="mt-3 px-3 py-1 bg-red-700/50 text-red-200 rounded-md text-sm hover:bg-red-700/70 transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div ref={cardRef} className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-6 border border-slate-800/50 hover:border-slate-700/50 transition-all duration-300 group">
      {/* Efecto de brillo sutil */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wide">
            Dólar Blue
          </h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-2xl opacity-50 group-hover:opacity-70 transition-opacity">
              💵
            </span>
          </div>
        </div>
        
        <div className="space-y-2">
          <span ref={valueRef} className="text-2xl font-bold text-white font-mono block">
            ${data?.valor?.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </span>
          
          <div className="text-xs text-slate-500 space-y-1">
            <p>Fecha: {data?.fecha}</p>
            <p>Actualizado: {data?.ultimaActualizacion ? 
              new Date(data.ultimaActualizacion).toLocaleString('es-AR') : 
              'N/A'
            }</p>
          </div>
        </div>

        <button 
          onClick={refetch}
          className="mt-4 w-full px-3 py-2 bg-slate-800/50 text-slate-300 rounded-md text-sm hover:bg-slate-700/50 transition-colors border border-slate-700/30"
        >
          Actualizar
        </button>
      </div>
    </div>
  );
}
