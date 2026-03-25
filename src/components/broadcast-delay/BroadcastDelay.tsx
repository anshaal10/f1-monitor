'use client';

import { useState } from 'react';

interface BroadcastDelayProps {
  onDelayChange?: (seconds: number) => void;
}

/**
 * Broadcast delay offset control. Allows users to sync
 * the live data feed with their TV broadcast delay (typically 30-60s).
 */
export default function BroadcastDelay({ onDelayChange }: BroadcastDelayProps) {
  const [delay, setDelay] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const presets = [0, 15, 30, 45, 60];

  const handleChange = (value: number) => {
    const clamped = Math.max(0, Math.min(120, value));
    setDelay(clamped);
    onDelayChange?.(clamped);
  };

  return (
    <div className="glass-card animate-fade-in">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Broadcast Delay
        </h3>
        <div className="flex items-center gap-2">
          {delay > 0 && (
            <span className="font-mono text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
              -{delay}s
            </span>
          )}
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none"
            stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-3 animate-fade-in">
          {/* Slider */}
          <div className="relative">
            <input
              type="range"
              min={0}
              max={120}
              step={1}
              value={delay}
              onChange={(e) => handleChange(parseInt(e.target.value))}
              className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--f1-red)]
                [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white/20
                [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform
                [&::-webkit-slider-thumb]:hover:scale-110"
              aria-label="Broadcast delay in seconds"
            />
            <div className="flex justify-between mt-1">
              <span className="text-[9px] text-[var(--text-muted)] font-mono">0s</span>
              <span className="text-[9px] text-[var(--text-muted)] font-mono">60s</span>
              <span className="text-[9px] text-[var(--text-muted)] font-mono">120s</span>
            </div>
          </div>

          {/* Presets */}
          <div className="flex gap-1.5">
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => handleChange(p)}
                className={`flex-1 py-1.5 rounded-md text-[10px] font-mono font-semibold transition-all
                  ${delay === p
                    ? 'bg-[var(--f1-red)] text-white shadow-lg shadow-[var(--f1-red-glow)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-medium)]'
                  }`}
              >
                {p === 0 ? 'LIVE' : `${p}s`}
              </button>
            ))}
          </div>

          {/* Current value display */}
          <div className="flex items-center justify-center gap-2 py-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <button
              onClick={() => handleChange(delay - 1)}
              disabled={delay === 0}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-colors px-2"
            >
              −
            </button>
            <span className="font-mono text-lg font-bold text-[var(--text-primary)] min-w-[60px] text-center">
              {delay}<span className="text-xs text-[var(--text-muted)] ml-0.5">s</span>
            </span>
            <button
              onClick={() => handleChange(delay + 1)}
              disabled={delay >= 120}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-colors px-2"
            >
              +
            </button>
          </div>

          <p className="text-[9px] text-[var(--text-muted)] text-center leading-relaxed">
            Offset data to sync with your TV broadcast. Set to 0 for real-time.
          </p>
        </div>
      )}
    </div>
  );
}
