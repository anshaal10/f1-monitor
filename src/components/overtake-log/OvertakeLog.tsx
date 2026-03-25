'use client';

import { useF1Store } from '@/lib/store';
import { useEffect, useRef, useState } from 'react';

interface OvertakeEvent {
  id: string;
  overtaker: { number: number; acronym: string; color: string };
  overtaken: { number: number; acronym: string; color: string };
  newPosition: number;
  timestamp: Date;
}

/**
 * Monitors position changes in the timing data to detect overtakes.
 * Displays a scrollable feed of overtake events.
 */
export default function OvertakeLog() {
  const timing = useF1Store((s) => s.timing);
  const drivers = useF1Store((s) => s.drivers);
  const [events, setEvents] = useState<OvertakeEvent[]>([]);
  const prevPositions = useRef<Record<number, number>>({});

  useEffect(() => {
    const currentPositions: Record<number, number> = {};
    for (const t of Object.values(timing)) {
      if (t.position > 0) {
        currentPositions[t.driverNumber] = t.position;
      }
    }

    // Skip first run (no previous data to compare)
    if (Object.keys(prevPositions.current).length === 0) {
      prevPositions.current = currentPositions;
      return;
    }

    const newEvents: OvertakeEvent[] = [];

    for (const [dnStr, newPos] of Object.entries(currentPositions)) {
      const dn = parseInt(dnStr);
      const oldPos = prevPositions.current[dn];

      // Driver moved forward (lower position number = higher up)
      if (oldPos && newPos < oldPos) {
        // Find who they overtook (driver who was in their new position before)
        const overtakenDn = Object.entries(prevPositions.current).find(
          ([, pos]) => pos === newPos
        );

        const overtaker = drivers[dn];
        const overtakenDriver = overtakenDn ? drivers[parseInt(overtakenDn[0])] : null;

        if (overtaker) {
          newEvents.push({
            id: `${Date.now()}-${dn}-${newPos}`,
            overtaker: {
              number: dn,
              acronym: overtaker.nameAcronym,
              color: overtaker.teamColour,
            },
            overtaken: overtakenDriver
              ? {
                  number: overtakenDriver.driverNumber,
                  acronym: overtakenDriver.nameAcronym,
                  color: overtakenDriver.teamColour,
                }
              : { number: 0, acronym: '???', color: '#666' },
            newPosition: newPos,
            timestamp: new Date(),
          });
        }
      }
    }

    if (newEvents.length > 0) {
      setEvents((prev) => [...newEvents, ...prev].slice(0, 50));
    }

    prevPositions.current = currentPositions;
  }, [timing, drivers]);

  return (
    <div className="glass-card animate-fade-in">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="17 1 21 5 17 9" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 23 3 19 7 15" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
        Overtakes
        {events.length > 0 && (
          <span className="ml-auto font-mono text-[10px] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">
            {events.length}
          </span>
        )}
      </h3>

      <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
        {events.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] italic text-center py-4">
            No overtakes detected yet
          </p>
        ) : (
          events.map((evt) => (
            <div
              key={evt.id}
              className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-subtle)] animate-fade-in"
            >
              {/* Position badge */}
              <span className="font-mono text-[10px] font-bold text-[var(--text-muted)] bg-[var(--bg-elevated)] w-6 h-6 flex items-center justify-center rounded shrink-0">
                P{evt.newPosition}
              </span>

              {/* Overtaker */}
              <div className="flex items-center gap-1">
                <div className="w-1 h-4 rounded-full" style={{ backgroundColor: evt.overtaker.color }} />
                <span className="font-mono text-xs font-bold" style={{ color: evt.overtaker.color }}>
                  {evt.overtaker.acronym}
                </span>
              </div>

              {/* Arrow */}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>

              {/* Overtaken */}
              <div className="flex items-center gap-1">
                <div className="w-1 h-4 rounded-full" style={{ backgroundColor: evt.overtaken.color }} />
                <span className="font-mono text-xs font-bold opacity-60" style={{ color: evt.overtaken.color }}>
                  {evt.overtaken.acronym}
                </span>
              </div>

              {/* Time */}
              <span className="ml-auto font-mono text-[9px] text-[var(--text-muted)] shrink-0">
                {evt.timestamp.toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
