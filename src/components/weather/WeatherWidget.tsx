'use client';

import { useF1Store } from '@/lib/store';

export default function WeatherWidget() {
  const weather = useF1Store((s) => s.weather);

  if (!weather) {
    return (
      <div className="glass-card animate-fade-in">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
          Weather
        </h3>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 rounded shimmer" />
          ))}
        </div>
      </div>
    );
  }

  const windArrow = (deg: number) => {
    return { transform: `rotate(${deg}deg)` };
  };

  return (
    <div className="glass-card animate-fade-in">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        Weather
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Track Temp */}
        <div className="flex flex-col">
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Track</span>
          <span className="font-mono font-bold text-lg text-[var(--text-primary)]">
            {weather.trackTemperature.toFixed(1)}°
          </span>
        </div>

        {/* Air Temp */}
        <div className="flex flex-col">
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Air</span>
          <span className="font-mono font-bold text-lg text-[var(--text-primary)]">
            {weather.airTemperature.toFixed(1)}°
          </span>
        </div>

        {/* Humidity */}
        <div className="flex flex-col">
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Humidity</span>
          <span className="font-mono font-semibold text-sm text-[var(--text-secondary)]">
            {weather.humidity.toFixed(0)}%
          </span>
        </div>

        {/* Wind */}
        <div className="flex flex-col">
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Wind</span>
          <span className="font-mono font-semibold text-sm text-[var(--text-secondary)] flex items-center gap-1">
            {weather.windSpeed.toFixed(1)}
            <span className="text-[10px]">km/h</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={windArrow(weather.windDirection)}
              className="text-[var(--text-muted)]"
            >
              <polygon points="12,2 20,20 12,16 4,20" />
            </svg>
          </span>
        </div>
      </div>

      {/* Rain indicator */}
      {weather.rainfall && (
        <div className="mt-3 flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-blue-500/10 border border-blue-500/20">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
          <span className="text-xs font-semibold text-blue-400 tracking-wider">RAIN DETECTED</span>
        </div>
      )}
    </div>
  );
}
