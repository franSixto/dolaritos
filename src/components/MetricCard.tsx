'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  change?: number;
  changePercent?: number;
  icon?: string;
  loading?: boolean;
  className?: string;
}

export default function MetricCard({
  title,
  value,
  subtitle,
  changePercent,
  icon,
  loading = false,
  className = '',
}: MetricCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLDivElement>(null);
  const changeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cardRef.current) {
      // Animación de entrada
      gsap.fromTo(
        cardRef.current,
        { 
          opacity: 0, 
          y: 20,
          scale: 0.95
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: "power2.out"
        }
      );
    }
  }, []);

  useEffect(() => {
    if (valueRef.current && !loading) {
      // Animación del valor cuando cambia
      gsap.fromTo(
        valueRef.current,
        { scale: 1.1, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "power2.out" }
      );
    }
  }, [value, loading]);

  useEffect(() => {
    if (changeRef.current && changePercent !== undefined) {
      // Animación del cambio
      gsap.fromTo(
        changeRef.current,
        { x: -10, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.3, ease: "power2.out" }
      );
    }
  }, [changePercent]);

  const isPositive = changePercent !== undefined && changePercent > 0;
  const isNegative = changePercent !== undefined && changePercent < 0;

  return (
    <div
      ref={cardRef}
      className={`
        relative overflow-hidden rounded-xl bg-slate-900/50 backdrop-blur-sm border border-slate-800/50
        p-6 transition-all duration-300 hover:bg-slate-900/70 hover:border-slate-700/50
        hover:shadow-lg hover:shadow-slate-900/20 group
        ${className}
      `}
    >
      {/* Efecto de brillo sutil */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wide">
            {title}
          </h3>
          {icon && (
            <span className="text-2xl opacity-50 group-hover:opacity-70 transition-opacity">
              {icon}
            </span>
          )}
        </div>

        {/* Valor principal */}
        <div ref={valueRef} className="mb-2">
          {loading ? (
            <div className="h-8 w-32 bg-slate-800 rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-bold text-white font-mono">
              {value}
            </p>
          )}
        </div>

        {/* Subtítulo */}
        {subtitle && (
          <p className="text-xs text-slate-500 mb-3">
            {subtitle}
          </p>
        )}

        {/* Cambio porcentual */}
        {changePercent !== undefined && !loading && (
          <div ref={changeRef} className="flex items-center space-x-2">
            <span
              className={`
                inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                ${isPositive 
                  ? 'bg-green-900/30 text-green-400 border border-green-800/30' 
                  : isNegative 
                    ? 'bg-red-900/30 text-red-400 border border-red-800/30'
                    : 'bg-slate-800/30 text-slate-400 border border-slate-700/30'
                }
              `}
            >
              {isPositive && '↗'}
              {isNegative && '↙'}
              {changePercent === 0 && '→'}
              <span className="ml-1 font-mono">
                {Math.abs(changePercent).toFixed(2)}%
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
