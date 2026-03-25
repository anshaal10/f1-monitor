'use client';

import { useF1Store } from '@/lib/store';
import { useEffect, useCallback, useState } from 'react';
import { fetchLaps, fetchStints } from '@/lib/api/openf1';
import { TYRE_COLORS } from '@/lib/constants/teams';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import type { LapHistoryEntry, TyreCompound } from '@/lib/types';

export default function LapChart() {
  const selectedDriver = useF1Store((s) => s.selectedDriver);
  const drivers = useF1Store((s) => s.drivers);
  const session = useF1Store((s) => s.session);
  const lapHistory = useF1Store((s) => s.lapHistory);
  const setLapHistory = useF1Store((s) => s.setLapHistory);
  const [loading, setLoading] = useState(false);

  const driver = selectedDriver ? drivers[selectedDriver] : null;
  const laps = selectedDriver ? lapHistory[selectedDriver] ?? [] : [];

  const loadLapHistory = useCallback(async () => {
    if (!selectedDriver || !session) return;
    setLoading(true);
    try {
      const [lapsData, stintsData] = await Promise.all([
        fetchLaps(session.sessionKey, selectedDriver),
        fetchStints(session.sessionKey),
      ]);

      // Map stints to get compound per lap range
      const driverStints = Object.entries(stintsData)
        .filter(([dn]) => parseInt(dn) === selectedDriver)
        .map(([, s]) => s);

      const entries: LapHistoryEntry[] = (lapsData ?? [])
        .filter((l: Record<string, unknown>) => l.lap_duration && (l.lap_duration as number) > 0)
        .map((l: Record<string, unknown>) => ({
          lapNumber: l.lap_number as number,
          lapDuration: l.lap_duration as number,
          sector1: (l.duration_sector_1 as number) ?? null,
          sector2: (l.duration_sector_2 as number) ?? null,
          sector3: (l.duration_sector_3 as number) ?? null,
          compound: (driverStints[0]?.compound ?? 'UNKNOWN') as TyreCompound,
          isPit: (l.is_pit_out_lap as boolean) ?? false,
        }));

      setLapHistory(selectedDriver, entries);
    } catch {
      console.error('Failed to load lap history');
    } finally {
      setLoading(false);
    }
  }, [selectedDriver, session, setLapHistory]);

  useEffect(() => {
    if (selectedDriver) {
      loadLapHistory();
    }
  }, [selectedDriver, loadLapHistory]);

  // Format lap time for display
  const formatLapTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}:${secs.toFixed(3).padStart(6, '0')}`;
    }
    return secs.toFixed(3);
  };

  if (!selectedDriver || !driver) {
    return (
      <div className="glass-card animate-fade-in">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3v18h18" />
            <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" />
          </svg>
          Lap Times
        </h3>
        <div className="text-center py-6">
          <p className="text-xs text-[var(--text-muted)]">
            Select a driver to view lap time history
          </p>
        </div>
      </div>
    );
  }

  // Chart data
  const chartData = laps
    .filter((l) => !l.isPit && l.lapDuration > 0 && l.lapDuration < 200)
    .map((l) => ({
      lap: l.lapNumber,
      time: l.lapDuration,
      compound: l.compound,
      color: TYRE_COLORS[l.compound] ?? TYRE_COLORS.UNKNOWN,
    }));

  // Stats
  const bestLap = chartData.length > 0
    ? chartData.reduce((best, l) => l.time < best.time ? l : best, chartData[0])
    : null;
  const avgLap = chartData.length > 0
    ? chartData.reduce((sum, l) => sum + l.time, 0) / chartData.length
    : 0;

  return (
    <div className="glass-card animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3v18h18" />
            <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" />
          </svg>
          Lap Times — {driver.nameAcronym}
        </h3>
        {bestLap && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)] block">BEST</span>
              <span className="font-mono font-bold text-xs text-[var(--sector-purple)]">
                {formatLapTime(bestLap.time)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)] block">AVG</span>
              <span className="font-mono font-bold text-xs text-[var(--text-secondary)]">
                {formatLapTime(avgLap)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Chart */}
      {loading ? (
        <div className="shimmer h-[180px] rounded-lg" />
      ) : chartData.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-xs text-[var(--text-muted)]">No lap data available</p>
        </div>
      ) : (
        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="lapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={driver.teamColour} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={driver.teamColour} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.05)"
              />
              <XAxis
                dataKey="lap"
                tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                tickLine={false}
                label={{
                  value: 'Lap',
                  position: 'insideBottomRight',
                  offset: -5,
                  style: { fontSize: 10, fill: 'var(--text-muted)' },
                }}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => formatLapTime(v)}
                width={55}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                }}
                formatter={(value: unknown) => [formatLapTime(Number(value)), 'Lap Time']}
                labelFormatter={(label: unknown) => `Lap ${label}`}
              />
              {/* Best lap reference line */}
              {bestLap && (
                <ReferenceLine
                  y={bestLap.time}
                  stroke="var(--sector-purple)"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  opacity={0.6}
                />
              )}
              <Line
                type="monotone"
                dataKey="time"
                stroke={driver.teamColour}
                strokeWidth={2}
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (!cx || !cy) return <circle key={`dot-${payload.lap}`} />;
                  return (
                    <circle
                      key={`dot-${payload.lap}`}
                      cx={cx}
                      cy={cy}
                      r={3}
                      fill={payload.color}
                      stroke={payload.color}
                      strokeWidth={1}
                    />
                  );
                }}
                activeDot={{
                  r: 5,
                  stroke: '#fff',
                  strokeWidth: 2,
                  fill: driver.teamColour,
                }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
