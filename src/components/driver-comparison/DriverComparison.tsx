'use client';

import { useF1Store } from '@/lib/store';
import { useEffect, useCallback, useState } from 'react';
import { fetchCarData } from '@/lib/api/openf1';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

/**
 * Driver comparison overlay — select two drivers and overlay their
 * telemetry channels for side-by-side analysis.
 */
export default function DriverComparison() {
  const drivers = useF1Store((s) => s.drivers);
  const session = useF1Store((s) => s.session);
  const selectedDriver = useF1Store((s) => s.selectedDriver);
  const [compareDriver, setCompareDriver] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [primaryData, setPrimaryData] = useState<Record<string, unknown>[]>([]);
  const [compareData, setCompareData] = useState<Record<string, unknown>[]>([]);

  const primaryInfo = selectedDriver ? drivers[selectedDriver] : null;
  const compareInfo = compareDriver ? drivers[compareDriver] : null;

  const loadCompareData = useCallback(async () => {
    if (!session || !selectedDriver || !compareDriver) return;
    try {
      const [pData, cData] = await Promise.all([
        fetchCarData(session.sessionKey, selectedDriver),
        fetchCarData(session.sessionKey, compareDriver),
      ]);
      setPrimaryData(pData.slice(-60).map((s, i) => ({
        idx: i,
        pSpeed: s.speed,
        pThrottle: s.throttle,
        pBrake: s.brake,
      })));
      setCompareData(cData.slice(-60).map((s, i) => ({
        idx: i,
        cSpeed: s.speed,
        cThrottle: s.throttle,
        cBrake: s.brake,
      })));
    } catch {
      // silent
    }
  }, [session, selectedDriver, compareDriver]);

  useEffect(() => {
    if (compareDriver && selectedDriver) {
      loadCompareData();
    }
  }, [compareDriver, selectedDriver, loadCompareData]);

  // Merge data
  const mergedData = primaryData.map((p, i) => ({
    ...p,
    ...(compareData[i] ?? {}),
  }));

  const driverList = Object.values(drivers).filter((d) =>
    d.driverNumber !== selectedDriver
  );

  if (!selectedDriver || !primaryInfo) {
    return null; // hidden unless a driver is selected
  }

  return (
    <div className="glass-card animate-fade-in">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          Compare Drivers
        </h3>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-3 animate-fade-in">
          {/* Driver selector */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <div className="w-1 h-4 rounded-full" style={{ backgroundColor: primaryInfo.teamColour }} />
              <span className="font-mono text-xs font-bold" style={{ color: primaryInfo.teamColour }}>
                {primaryInfo.nameAcronym}
              </span>
            </div>

            <span className="text-[10px] text-[var(--text-muted)]">vs</span>

            <select
              value={compareDriver ?? ''}
              onChange={(e) => setCompareDriver(e.target.value ? parseInt(e.target.value) : null)}
              className="flex-1 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--f1-red)] transition-colors"
            >
              <option value="">Select driver...</option>
              {driverList.map((d) => (
                <option key={d.driverNumber} value={d.driverNumber}>
                  {d.nameAcronym} — {d.broadcastName}
                </option>
              ))}
            </select>
          </div>

          {/* Comparison charts */}
          {compareInfo && mergedData.length > 0 && (
            <div className="space-y-2">
              {/* Speed comparison */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Speed</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono" style={{ color: primaryInfo.teamColour }}>
                      ── {primaryInfo.nameAcronym}
                    </span>
                    <span className="text-[9px] font-mono" style={{ color: compareInfo.teamColour }}>
                      - - {compareInfo.nameAcronym}
                    </span>
                  </div>
                </div>
                <div className="h-[70px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mergedData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                      <XAxis dataKey="idx" hide />
                      <YAxis domain={[0, 380]} hide />
                      <Tooltip
                        contentStyle={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          fontSize: '10px',
                          fontFamily: 'var(--font-mono)',
                        }}
                        labelStyle={{ display: 'none' }}
                      />
                      <Area
                        type="monotone" dataKey="pSpeed" stroke={primaryInfo.teamColour}
                        strokeWidth={1.5} fill="transparent" isAnimationActive={false} dot={false}
                      />
                      <Area
                        type="monotone" dataKey="cSpeed" stroke={compareInfo.teamColour}
                        strokeWidth={1.5} strokeDasharray="4 3" fill="transparent" isAnimationActive={false} dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Throttle comparison */}
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Throttle</span>
                <div className="h-[50px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mergedData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                      <XAxis dataKey="idx" hide />
                      <YAxis domain={[0, 100]} hide />
                      <Area
                        type="monotone" dataKey="pThrottle" stroke={primaryInfo.teamColour}
                        strokeWidth={1.5} fill="transparent" isAnimationActive={false} dot={false}
                      />
                      <Area
                        type="monotone" dataKey="cThrottle" stroke={compareInfo.teamColour}
                        strokeWidth={1.5} strokeDasharray="4 3" fill="transparent" isAnimationActive={false} dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {compareDriver && mergedData.length === 0 && (
            <div className="shimmer h-[120px] rounded-lg" />
          )}
        </div>
      )}
    </div>
  );
}
