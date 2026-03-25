'use client';

import { useF1Store } from '@/lib/store';
import { useEffect, useCallback } from 'react';
import { fetchCarData } from '@/lib/api/openf1';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface ChannelConfig {
  key: string;
  label: string;
  color: string;
  max: number;
  unit: string;
}

const CHANNELS: ChannelConfig[] = [
  { key: 'speed', label: 'Speed', color: '#60A5FA', max: 380, unit: 'km/h' },
  { key: 'throttle', label: 'Throttle', color: '#34D399', max: 100, unit: '%' },
  { key: 'brake', label: 'Brake', color: '#F87171', max: 100, unit: '%' },
  { key: 'rpm', label: 'RPM', color: '#FBBF24', max: 15000, unit: '' },
  { key: 'gear', label: 'Gear', color: '#A78BFA', max: 8, unit: '' },
];

export default function TelemetryPanel() {
  const selectedDriver = useF1Store((s) => s.selectedDriver);
  const drivers = useF1Store((s) => s.drivers);
  const telemetry = useF1Store((s) => s.telemetry);
  const session = useF1Store((s) => s.session);
  const addTelemetrySamples = useF1Store((s) => s.addTelemetrySamples);
  const setSelectedDriver = useF1Store((s) => s.setSelectedDriver);

  const driver = selectedDriver ? drivers[selectedDriver] : null;
  const samples = selectedDriver ? telemetry[selectedDriver] ?? [] : [];

  // Fetch telemetry when driver is selected
  const loadTelemetry = useCallback(async () => {
    if (!selectedDriver || !session) return;
    try {
      const data = await fetchCarData(session.sessionKey, selectedDriver);
      if (data.length > 0) {
        addTelemetrySamples(selectedDriver, data);
      }
    } catch {
      console.error('Failed to load telemetry');
    }
  }, [selectedDriver, session, addTelemetrySamples]);

  useEffect(() => {
    if (selectedDriver) {
      loadTelemetry();
    }
  }, [selectedDriver, loadTelemetry]);

  // Format data for charts — last 60 samples (~16s at 3.7Hz)
  const chartData = samples.slice(-60).map((s, i) => ({
    idx: i,
    speed: s.speed,
    throttle: s.throttle,
    brake: s.brake,
    rpm: s.rpm,
    gear: s.gear,
    drs: s.drs > 10 ? 1 : 0,
  }));

  if (!selectedDriver || !driver) {
    return (
      <div className="glass-card animate-fade-in">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Telemetry
        </h3>
        <div className="text-center py-6">
          <p className="text-xs text-[var(--text-muted)]">
            Select a driver from the leaderboard or track map to view telemetry
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Telemetry
        </h3>
        <button
          onClick={() => setSelectedDriver(null)}
          className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-2 py-1 rounded hover:bg-[var(--bg-elevated)]"
        >
          ✕ Close
        </button>
      </div>

      {/* Driver info bar */}
      <div className="flex items-center gap-3 mb-4 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
        <div
          className="w-1 h-8 rounded-full"
          style={{ backgroundColor: driver.teamColour }}
        />
        <div>
          <span className="font-mono font-bold text-sm" style={{ color: driver.teamColour }}>
            {driver.nameAcronym}
          </span>
          <span className="text-xs text-[var(--text-muted)] ml-2">
            {driver.broadcastName}
          </span>
        </div>
        {/* Latest values */}
        {chartData.length > 0 && (
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)] block">SPD</span>
              <span className="font-mono font-bold text-sm text-blue-400">
                {chartData[chartData.length - 1].speed}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)] block">GEAR</span>
              <span className="font-mono font-bold text-sm text-purple-400">
                {chartData[chartData.length - 1].gear}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)] block">DRS</span>
              <span className={`font-mono font-bold text-sm ${chartData[chartData.length - 1].drs ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}>
                {chartData[chartData.length - 1].drs ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Charts */}
      {chartData.length === 0 ? (
        <div className="text-center py-8">
          <div className="shimmer h-24 rounded-lg mb-2" />
          <p className="text-[10px] text-[var(--text-muted)] mt-2">Loading telemetry data...</p>
        </div>
      ) : (
        <div className="space-y-2">
          {CHANNELS.map((ch) => (
            <div key={ch.key} className="relative">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: ch.color }}>
                  {ch.label}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(chartData[chartData.length - 1] as any)?.[ch.key] ?? 0}
                  {ch.unit && ` ${ch.unit}`}
                </span>
              </div>
              <div className="h-[50px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`grad-${ch.key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={ch.color} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={ch.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.04)"
                      horizontal={false}
                    />
                    <XAxis dataKey="idx" hide />
                    <YAxis domain={[0, ch.max]} hide />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontFamily: 'var(--font-mono)',
                      }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Area
                      type="monotone"
                      dataKey={ch.key}
                      stroke={ch.color}
                      strokeWidth={1.5}
                      fill={`url(#grad-${ch.key})`}
                      isAnimationActive={false}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
