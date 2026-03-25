'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useF1Store } from '@/lib/store';
import {
  fetchSession,
  fetchDrivers,
  fetchWeather,
  fetchRaceControlMessages,
  fetchPositions,
  fetchStints,
  fetchIntervals,
  fetchLaps,
  fetchLocations,
} from '@/lib/api/openf1';
import type { TimingData, TyreCompound } from '@/lib/types';

/**
 * Hook that bootstraps session data from OpenF1 REST API
 * and polls for updates. Staggers API calls to avoid
 * hitting the 30 req/min rate limit.
 */
export function useF1DataLoader() {
  const setSession = useF1Store((s) => s.setSession);
  const setDrivers = useF1Store((s) => s.setDrivers);
  const setWeather = useF1Store((s) => s.setWeather);
  const addRaceControlMessage = useF1Store((s) => s.addRaceControlMessage);
  const setAllTiming = useF1Store((s) => s.setAllTiming);
  const updateTyre = useF1Store((s) => s.updateTyre);
  const setConnectionStatus = useF1Store((s) => s.setConnectionStatus);
  const clearRaceControl = useF1Store((s) => s.clearRaceControl);
  const setAllLocations = useF1Store((s) => s.setAllLocations);

  const sessionKeyRef = useRef<number | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Small delay helper to stagger requests
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const bootstrap = useCallback(async () => {
    setConnectionStatus('connecting');

    try {
      // 1. Fetch session
      const session = await fetchSession();
      if (!session) {
        setConnectionStatus('disconnected');
        return;
      }
      setSession(session);
      sessionKeyRef.current = session.sessionKey;

      // 2. Fetch drivers
      const drivers = await fetchDrivers(session.sessionKey);
      setDrivers(drivers);
      const driverNumbers = drivers.map((d) => d.driverNumber);

      // 3. Stagger requests in small batches to avoid 429
      // Batch 1: positions + intervals (most critical for leaderboard)
      const [positions, intervals] = await Promise.all([
        fetchPositions(session.sessionKey),
        fetchIntervals(session.sessionKey),
      ]);

      await wait(2500); // pause before next batch

      // Batch 2: laps + stints (needed for lap times & tyres)
      const [laps, stints] = await Promise.all([
        fetchLaps(session.sessionKey),
        fetchStints(session.sessionKey),
      ]);

      await wait(2500);

      // Batch 3: weather + race control (lower priority)
      const [weather, rcMessages] = await Promise.all([
        fetchWeather(session.sessionKey),
        fetchRaceControlMessages(session.sessionKey),
      ]);

      // Weather
      if (weather) setWeather(weather);

      // Race control
      clearRaceControl();
      rcMessages
        .slice(-20)
        .reverse()
        .forEach((msg) => addRaceControlMessage(msg));

      // Build timing data from positions + intervals + laps
      const timingMap: Record<number, TimingData> = {};

      // Get latest lap info per driver
      const latestLaps: Record<number, { lastLap: string; bestLap: string }> = {};
      for (const lap of laps ?? []) {
        const dn = lap.driver_number as number;
        const duration = lap.lap_duration as number;
        if (duration) {
          const formatted = formatLapTime(duration);
          latestLaps[dn] = {
            lastLap: formatted,
            bestLap: latestLaps[dn]?.bestLap
              ? (duration < parseLapTime(latestLaps[dn].bestLap) ? formatted : latestLaps[dn].bestLap)
              : formatted,
          };
        }
      }

      for (const dn of driverNumbers) {
        timingMap[dn] = {
          driverNumber: dn,
          position: positions[dn] ?? 0,
          gapToLeader: intervals[dn]?.gap ? `+${intervals[dn].gap}` : '',
          intervalToAhead: intervals[dn]?.interval ? `+${intervals[dn].interval}` : '',
          lastLapTime: latestLaps[dn]?.lastLap ?? '',
          bestLapTime: latestLaps[dn]?.bestLap ?? '',
          sectors: [
            { value: null, status: 'none' },
            { value: null, status: 'none' },
            { value: null, status: 'none' },
          ],
          inPit: false,
          pitOut: false,
          retired: false,
          knocked_out: false,
        };
      }
      setAllTiming(timingMap);

      // Stints → tyres
      for (const [dnStr, stint] of Object.entries(stints)) {
        const dn = parseInt(dnStr);
        updateTyre(dn, {
          driverNumber: dn,
          compound: stint.compound as TyreCompound,
          age: stint.age,
          isNew: stint.isNew,
        });
      }

      setConnectionStatus('connected');

      // Fetch locations in background (low priority, many requests)
      await wait(3000);
      try {
        const locations = await fetchLocations(session.sessionKey, driverNumbers, session.endDate);
        if (Object.keys(locations).length > 0) setAllLocations(locations);
      } catch {
        // non-critical
      }
    } catch {
      setConnectionStatus('disconnected');
    }
  }, [setSession, setDrivers, setWeather, addRaceControlMessage, clearRaceControl, setAllTiming, updateTyre, setConnectionStatus, setAllLocations]);

  const pollUpdates = useCallback(async () => {
    if (!sessionKeyRef.current) return;
    const sk = sessionKeyRef.current;

    try {
      // Fetch positions, intervals, and laps (staggered)
      const [positions, intervals] = await Promise.all([
        fetchPositions(sk),
        fetchIntervals(sk),
      ]);

      await wait(2000);

      const laps = await fetchLaps(sk);

      // Build latest lap info
      const latestLaps: Record<number, { lastLap: string; bestLap: string }> = {};
      for (const lap of laps ?? []) {
        const dn = lap.driver_number as number;
        const duration = lap.lap_duration as number;
        if (duration) {
          const formatted = formatLapTime(duration);
          latestLaps[dn] = {
            lastLap: formatted,
            bestLap: latestLaps[dn]?.bestLap
              ? (duration < parseLapTime(latestLaps[dn].bestLap) ? formatted : latestLaps[dn].bestLap)
              : formatted,
          };
        }
      }

      // Update timing
      const currentTiming = useF1Store.getState().timing;
      const updated = { ...currentTiming };
      for (const [dnStr, pos] of Object.entries(positions)) {
        const dn = parseInt(dnStr);
        if (updated[dn]) {
          updated[dn] = { ...updated[dn], position: pos };
        }
      }
      for (const [dnStr, iv] of Object.entries(intervals)) {
        const dn = parseInt(dnStr);
        if (updated[dn]) {
          updated[dn] = {
            ...updated[dn],
            gapToLeader: iv.gap ? `+${iv.gap}` : updated[dn].gapToLeader,
            intervalToAhead: iv.interval ? `+${iv.interval}` : updated[dn].intervalToAhead,
          };
        }
      }
      // Merge in lap times
      for (const [dnStr, lapInfo] of Object.entries(latestLaps)) {
        const dn = parseInt(dnStr);
        if (updated[dn]) {
          updated[dn] = {
            ...updated[dn],
            lastLapTime: lapInfo.lastLap || updated[dn].lastLapTime,
            bestLapTime: lapInfo.bestLap || updated[dn].bestLapTime,
          };
        }
      }
      setAllTiming(updated);

      // Weather (separate to avoid rate limit)
      await wait(2000);
      const weather = await fetchWeather(sk);
      if (weather) setWeather(weather);

    } catch {
      // silently handle poll failures
    }
  }, [setWeather, setAllTiming, setAllLocations]);

  useEffect(() => {
    bootstrap();

    // Poll every 15 seconds (staggered requests inside need time)
    pollingRef.current = setInterval(pollUpdates, 15000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [bootstrap, pollUpdates]);
}

// ─── Helpers ──────────────────────────────────────────
function formatLapTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return `${mins}:${secs.toFixed(3).padStart(6, '0')}`;
  }
  return secs.toFixed(3);
}

function parseLapTime(str: string): number {
  const parts = str.split(':');
  if (parts.length === 2) {
    return parseInt(parts[0]) * 60 + parseFloat(parts[1]);
  }
  return parseFloat(str);
}
