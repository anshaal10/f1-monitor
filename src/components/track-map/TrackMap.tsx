'use client';

import { useF1Store } from '@/lib/store';
import { useMemo } from 'react';

/**
 * TrackMap renders an SVG-based 2D track layout using driver location data
 * from the OpenF1 API. Since the API provides raw X/Y coordinates, we
 * normalize them to fit within our SVG viewBox.
 */
export default function TrackMap() {
  const locations = useF1Store((s) => s.locations);
  const drivers = useF1Store((s) => s.drivers);
  const selectedDriver = useF1Store((s) => s.selectedDriver);
  const setSelectedDriver = useF1Store((s) => s.setSelectedDriver);

  // Normalize coordinates to SVG viewBox
  const { markers, hasData } = useMemo(() => {
    const entries = Object.entries(locations);
    if (entries.length === 0) return { markers: [], hasData: false };

    // Find bounds
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    for (const [, loc] of entries) {
      if (loc.x < minX) minX = loc.x;
      if (loc.x > maxX) maxX = loc.x;
      if (loc.y < minY) minY = loc.y;
      if (loc.y > maxY) maxY = loc.y;
    }

    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;
    const padding = 40;
    const svgW = 400 - padding * 2;
    const svgH = 300 - padding * 2;

    const mapped = entries.map(([dnStr, loc]) => {
      const dn = parseInt(dnStr);
      const driver = drivers[dn];
      const nx = padding + ((loc.x - minX) / rangeX) * svgW;
      const ny = padding + ((loc.y - minY) / rangeY) * svgH;
      return {
        driverNumber: dn,
        x: nx,
        y: ny,
        color: driver?.teamColour ?? '#999999',
        acronym: driver?.nameAcronym ?? `${dn}`,
        fullName: driver?.fullName ?? `Driver ${dn}`,
        isSelected: selectedDriver === dn,
      };
    });

    return { markers: mapped, hasData: true };
  }, [locations, drivers, selectedDriver]);

  if (!hasData) {
    return (
      <div className="glass-card animate-fade-in">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          Track Map
        </h3>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <p className="text-xs text-[var(--text-muted)]">Waiting for location data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card animate-fade-in">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        Track Map
      </h3>

      <div className="relative bg-[var(--bg-primary)] rounded-lg border border-[var(--border-subtle)] overflow-hidden">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-auto"
          style={{ minHeight: '200px' }}
        >
          {/* Background grid */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="0.5"
              />
            </pattern>
            {/* Glow filter for selected driver */}
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="400" height="300" fill="url(#grid)" />

          {/* Draw a track path outline by connecting all points */}
          {markers.length > 2 && (
            <path
              d={`M ${markers.map((m) => `${m.x},${m.y}`).join(' L ')} Z`}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Driver markers */}
          {markers.map((m) => (
            <g
              key={m.driverNumber}
              className="cursor-pointer"
              onClick={() => setSelectedDriver(m.isSelected ? null : m.driverNumber)}
              filter={m.isSelected ? 'url(#glow)' : undefined}
            >
              {/* Outer ring for selected */}
              {m.isSelected && (
                <circle
                  cx={m.x}
                  cy={m.y}
                  r={14}
                  fill="none"
                  stroke={m.color}
                  strokeWidth="1.5"
                  opacity={0.5}
                >
                  <animate
                    attributeName="r"
                    values="12;16;12"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.5;0.2;0.5"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              {/* Main dot */}
              <circle
                cx={m.x}
                cy={m.y}
                r={m.isSelected ? 10 : 7}
                fill={m.color}
                stroke={m.isSelected ? '#fff' : 'rgba(0,0,0,0.5)'}
                strokeWidth={m.isSelected ? 2 : 1}
                className="transition-all duration-200"
              />

              {/* Driver code */}
              <text
                x={m.x}
                y={m.y + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#fff"
                fontSize={m.isSelected ? '7' : '5.5'}
                fontWeight="700"
                fontFamily="var(--font-mono)"
                style={{ pointerEvents: 'none' }}
              >
                {m.acronym.slice(0, 3)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
