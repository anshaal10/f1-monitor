'use client';

import { useF1Store } from '@/lib/store';
import { TYRE_COLORS, TYRE_LABELS } from '@/lib/constants/teams';
import type { LeaderboardEntry, SectorStatus } from '@/lib/types';

function getSectorColorClass(status: SectorStatus): string {
  switch (status) {
    case 'purple': return 'sector-purple';
    case 'green': return 'sector-green';
    case 'yellow': return 'sector-yellow';
    default: return 'text-[var(--text-muted)]';
  }
}

function formatSectorTime(value: number | null): string {
  if (value === null) return '—';
  return value.toFixed(3);
}

export default function Leaderboard() {
  const drivers = useF1Store((s) => s.drivers);
  const timing = useF1Store((s) => s.timing);
  const tyres = useF1Store((s) => s.tyres);
  const selectedDriver = useF1Store((s) => s.selectedDriver);
  const setSelectedDriver = useF1Store((s) => s.setSelectedDriver);

  // Build combined leaderboard entries sorted by position
  const entries: LeaderboardEntry[] = Object.values(timing)
    .sort((a, b) => (a.position || 99) - (b.position || 99))
    .map((t) => ({
      driver: drivers[t.driverNumber] ?? {
        driverNumber: t.driverNumber,
        broadcastName: `Driver ${t.driverNumber}`,
        fullName: `Driver ${t.driverNumber}`,
        nameAcronym: `D${t.driverNumber}`,
        teamName: 'Unknown',
        teamColour: '#999999',
        countryCode: '',
      },
      timing: t,
      tyre: tyres[t.driverNumber] ?? {
        driverNumber: t.driverNumber,
        compound: 'UNKNOWN',
        age: 0,
        isNew: true,
      },
    }));

  if (entries.length === 0) {
    return (
      <div className="glass-card animate-fade-in">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 11H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h5m1-10V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3m6-3h5a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5" />
          </svg>
          Leaderboard
        </h3>
        <div className="space-y-2">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="h-8 rounded shimmer" style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card animate-fade-in overflow-hidden !p-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 11H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h5m1-10V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3m6-3h5a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5" />
          </svg>
          Leaderboard
        </h3>
      </div>

      {/* Column headers — compact */}
      <div className="grid grid-cols-[32px_3px_1fr_64px_64px_76px_76px_44px] items-center px-4 py-2 border-b border-[var(--border-subtle)] text-[9px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        <span className="text-center">P</span>
        <span />
        <span>DRIVER</span>
        <span className="text-right">GAP</span>
        <span className="text-right">INT</span>
        <span className="text-right">LAST</span>
        <span className="text-right">BEST</span>
        <span className="text-center">TYRE</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-[var(--border-subtle)]">
        {entries.map((entry, idx) => {
          const { driver, timing: t, tyre } = entry;
          const isRetired = t.retired;
          const rowOpacity = isRetired ? 'opacity-40' : '';
          const isSelected = selectedDriver === driver.driverNumber;

          return (
            <div
              key={driver.driverNumber}
              className={`leaderboard-row grid grid-cols-[32px_3px_1fr_64px_64px_76px_76px_44px] items-center px-4 py-2 cursor-pointer ${rowOpacity} ${isSelected ? 'bg-[var(--bg-card-hover)]' : ''}`}
              style={{
                animationDelay: `${idx * 30}ms`,
                borderLeft: isSelected ? `2px solid ${driver.teamColour}` : '2px solid transparent',
              }}
              tabIndex={0}
              role="row"
              aria-label={`Position ${t.position}, ${driver.fullName}`}
              aria-selected={isSelected}
              onClick={() => setSelectedDriver(isSelected ? null : driver.driverNumber)}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedDriver(isSelected ? null : driver.driverNumber)}
            >
              {/* Position */}
              <span className="text-center font-mono font-bold text-xs text-[var(--text-primary)]">
                {t.position || '—'}
              </span>

              {/* Team color bar */}
              <div
                className="w-[3px] h-5 rounded-full"
                style={{ backgroundColor: driver.teamColour }}
              />

              {/* Driver name + tyre inline */}
              <div className="flex items-center gap-1.5 min-w-0 pl-1.5">
                <span className="font-mono font-bold text-[11px] tracking-wider text-[var(--text-primary)]">
                  {driver.nameAcronym}
                </span>
                <span className="text-[10px] text-[var(--text-muted)] truncate hidden lg:block">
                  {driver.broadcastName}
                </span>
              </div>

              {/* Gap to leader */}
              <span className="text-right font-mono text-[11px] text-[var(--text-secondary)]">
                {t.position === 1 ? '' : t.gapToLeader}
              </span>

              {/* Interval */}
              <span className="text-right font-mono text-[11px] text-[var(--text-secondary)]">
                {t.position === 1 ? '' : t.intervalToAhead}
              </span>

              {/* Last lap */}
              <span className="text-right font-mono text-[11px] text-[var(--text-primary)]">
                {t.lastLapTime || '—'}
              </span>

              {/* Best lap */}
              <span className="text-right font-mono text-[11px] text-[var(--text-secondary)]">
                {t.bestLapTime || '—'}
              </span>

              {/* Tyre */}
              <div className="flex items-center justify-center gap-0.5">
                <span
                  className="tyre-badge"
                  style={{
                    backgroundColor: `${TYRE_COLORS[tyre.compound]}20`,
                    color: TYRE_COLORS[tyre.compound],
                    border: `1.5px solid ${TYRE_COLORS[tyre.compound]}`,
                  }}
                >
                  {TYRE_LABELS[tyre.compound]}
                </span>
                {tyre.age > 0 && (
                  <span className="font-mono text-[9px] text-[var(--text-muted)]">
                    {tyre.age}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
