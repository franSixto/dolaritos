'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { EconomicDataPoint } from '@/types/economic-data';

interface MiniChartProps {
  data: EconomicDataPoint[];
  color?: string;
  height?: number;
  className?: string;
}

export default function MiniChart({ 
  data, 
  color = '#10b981', 
  height = 60,
  className = '' 
}: MiniChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!data.length || !svgRef.current || !pathRef.current) return;

    const svg = svgRef.current;
    const path = pathRef.current;
    
    // Obtener dimensiones del SVG
    const width = svg.clientWidth;
    const svgHeight = height;

    // Preparar datos
    const values = data.map(d => d.v);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    // Crear path
    let pathData = '';
    
    values.forEach((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = svgHeight - ((value - minValue) / range) * svgHeight;
      
      if (index === 0) {
        pathData += `M ${x} ${y}`;
      } else {
        pathData += ` L ${x} ${y}`;
      }
    });

    // Aplicar el path
    path.setAttribute('d', pathData);
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');

    // Calcular longitud del path para animación
    const pathLength = path.getTotalLength();

    // Configurar animación
    gsap.set(path, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
    });

    // Animar el path
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.5,
      ease: "power2.out",
      delay: 0.3,
    });

    // Crear puntos en los extremos
    const firstPoint = svg.querySelector('.first-point') as SVGCircleElement;
    const lastPoint = svg.querySelector('.last-point') as SVGCircleElement;

    if (firstPoint && lastPoint && values.length > 1) {
      const firstX = 0;
      const firstY = svgHeight - ((values[0] - minValue) / range) * svgHeight;
      const lastX = width;
      const lastY = svgHeight - ((values[values.length - 1] - minValue) / range) * svgHeight;

      firstPoint.setAttribute('cx', firstX.toString());
      firstPoint.setAttribute('cy', firstY.toString());
      lastPoint.setAttribute('cx', lastX.toString());
      lastPoint.setAttribute('cy', lastY.toString());

      // Animar puntos
      gsap.fromTo([firstPoint, lastPoint], 
        { scale: 0, transformOrigin: 'center' },
        { scale: 1, duration: 0.6, ease: "back.out(1.7)", delay: 1.2 }
      );
    }

  }, [data, color, height]);

  if (!data.length) {
    return (
      <div className={`w-full ${className}`} style={{ height }}>
        <div className="w-full h-full bg-slate-800/30 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Área bajo la curva */}
        <path
          className="area-path"
          fill={`url(#gradient-${color.replace('#', '')})`}
          stroke="none"
        />
        
        {/* Línea principal */}
        <path ref={pathRef} />
        
        {/* Puntos de inicio y fin */}
        <circle
          className="first-point"
          r="3"
          fill={color}
          opacity="0.8"
        />
        <circle
          className="last-point"
          r="3"
          fill={color}
          opacity="0.8"
        />
      </svg>
    </div>
  );
}
