import type {
  Driver,
  WeatherData,
  RaceControlMessage,
  SessionInfo,
  TyreCompound,
  RCMessageCategory,
  TelemetrySample,
  LocationData,
} from '@/lib/types';

const OPENF1_BASE = 'https://api.openf1.org/v1';

// ─── Shared fetch helper (silences 429 rate-limit noise) ──
async function safeFetch(url: string): Promise<Record<string, unknown>[] | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;  // 429, 5xx, etc. — silent
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;               // network error — silent
  }
}

// ─── REST helpers ─────────────────────────────────────

export async function fetchSession(sessionKey?: number): Promise<SessionInfo | null> {
  const url = sessionKey
    ? `${OPENF1_BASE}/sessions?session_key=${sessionKey}`
    : `${OPENF1_BASE}/sessions?session_key=latest`;
  const data = await safeFetch(url);
  if (!data || data.length === 0) return null;
  const s = data[data.length - 1];
  return {
    sessionKey: s.session_key as number,
    sessionName: s.session_name as string,
    sessionType: s.session_type as SessionInfo['sessionType'],
    circuitShortName: s.circuit_short_name as string,
    circuitKey: s.circuit_key as number,
    countryName: s.country_name as string,
    startDate: s.date_start as string,
    endDate: s.date_end as string,
    gmtOffset: s.gmt_offset as string,
    status: (s.status as SessionInfo['status']) ?? 'Inactive',
    flag: 'none',
    totalLaps: s.total_laps as number | undefined,
  };
}

export async function fetchDrivers(sessionKey: number): Promise<Driver[]> {
  const data = await safeFetch(`${OPENF1_BASE}/drivers?session_key=${sessionKey}`);
  if (!data) return [];
  return data.map((d) => ({
    driverNumber: d.driver_number as number,
    broadcastName: (d.broadcast_name as string) ?? '',
    fullName: (d.full_name as string) ?? '',
    nameAcronym: (d.name_acronym as string) ?? '',
    teamName: (d.team_name as string) ?? '',
    teamColour: d.team_colour ? `#${d.team_colour}` : '#999999',
    countryCode: (d.country_code as string) ?? '',
    headshotUrl: (d.headshot_url as string) ?? undefined,
  }));
}

export async function fetchWeather(sessionKey: number): Promise<WeatherData | null> {
  const data = await safeFetch(`${OPENF1_BASE}/weather?session_key=${sessionKey}`);
  if (!data || data.length === 0) return null;
  const w = data[data.length - 1];
  return {
    airTemperature: w.air_temperature as number,
    trackTemperature: w.track_temperature as number,
    humidity: w.humidity as number,
    windSpeed: w.wind_speed as number,
    windDirection: w.wind_direction as number,
    rainfall: w.rainfall === 1 || w.rainfall === true,
    pressure: w.pressure as number,
    timestamp: w.date as string,
  };
}

export async function fetchRaceControlMessages(sessionKey: number): Promise<RaceControlMessage[]> {
  const data = await safeFetch(`${OPENF1_BASE}/race_control?session_key=${sessionKey}`);
  if (!data) return [];
  return data.map((r) => ({
    category: (r.category as RCMessageCategory) ?? 'Other',
    message: (r.message as string) ?? '',
    flag: (r.flag as string) ?? undefined,
    scope: (r.scope as string) ?? undefined,
    driverNumber: (r.driver_number as number) ?? undefined,
    lapNumber: (r.lap_number as number) ?? undefined,
    timestamp: (r.date as string) ?? '',
  }));
}

export async function fetchPositions(sessionKey: number) {
  const data = await safeFetch(`${OPENF1_BASE}/position?session_key=${sessionKey}`);
  if (!data) return {};
  const latest: Record<number, number> = {};
  for (const p of data) {
    latest[p.driver_number as number] = p.position as number;
  }
  return latest;
}

export async function fetchLaps(sessionKey: number, driverNumber?: number) {
  let url = `${OPENF1_BASE}/laps?session_key=${sessionKey}`;
  if (driverNumber) url += `&driver_number=${driverNumber}`;
  const data = await safeFetch(url);
  return data ?? [];
}

export async function fetchStints(sessionKey: number) {
  const data = await safeFetch(`${OPENF1_BASE}/stints?session_key=${sessionKey}`);
  if (!data) return {};
  const latest: Record<number, { compound: TyreCompound; age: number; isNew: boolean }> = {};
  for (const s of data) {
    latest[s.driver_number as number] = {
      compound: ((s.compound as string) ?? 'UNKNOWN').toUpperCase() as TyreCompound,
      age: (s.tyre_age_at_start as number) ?? 0,
      isNew: (s.fresh_tyre as boolean) ?? true,
    };
  }
  return latest;
}

export async function fetchIntervals(sessionKey: number) {
  const data = await safeFetch(`${OPENF1_BASE}/intervals?session_key=${sessionKey}`);
  if (!data) return {};
  const latest: Record<number, { gap: string; interval: string }> = {};
  for (const i of data) {
    latest[i.driver_number as number] = {
      gap: i.gap_to_leader != null ? `${i.gap_to_leader}` : '',
      interval: i.interval != null ? `${i.interval}` : '',
    };
  }
  return latest;
}

export async function fetchLocations(
  sessionKey: number,
  driverNumbers: number[],
  sessionEndDate?: string
): Promise<Record<number, LocationData>> {
  const latest: Record<number, LocationData> = {};

  // Build a time window: for finished sessions use end of session, for live use now
  const anchor = sessionEndDate ? new Date(sessionEndDate) : new Date();
  const windowStart = new Date(anchor.getTime() - 5000).toISOString(); // 5s window

  // Batch drivers in groups of 5 to avoid rate limits
  const batchSize = 5;
  for (let i = 0; i < driverNumbers.length; i += batchSize) {
    const batch = driverNumbers.slice(i, i + batchSize);
    const fetches = batch.map(async (dn) => {
      const data = await safeFetch(
        `${OPENF1_BASE}/location?session_key=${sessionKey}&driver_number=${dn}&date>=${windowStart}`
      );
      if (data && data.length > 0) {
        const loc = data[data.length - 1];
        if (loc.x != null && loc.y != null) {
          latest[dn] = {
            driverNumber: dn,
            x: loc.x as number,
            y: loc.y as number,
            z: (loc.z as number) ?? 0,
            timestamp: loc.date as string,
          };
        }
      }
    });
    await Promise.allSettled(fetches);
  }

  return latest;
}

export async function fetchCarData(
  sessionKey: number,
  driverNumber: number
): Promise<TelemetrySample[]> {
  const data = await safeFetch(
    `${OPENF1_BASE}/car_data?session_key=${sessionKey}&driver_number=${driverNumber}`
  );
  if (!data) return [];
  return data.slice(-300).map((c) => ({
    timestamp: (c.date as string) ?? '',
    speed: (c.speed as number) ?? 0,
    throttle: (c.throttle as number) ?? 0,
    brake: (c.brake as number) ?? 0,
    rpm: (c.rpm as number) ?? 0,
    gear: (c.n_gear as number) ?? 0,
    drs: (c.drs as number) ?? 0,
  }));
}
