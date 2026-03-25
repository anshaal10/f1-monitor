// ─── Session ──────────────────────────────────────────
export type SessionType = 'Practice 1' | 'Practice 2' | 'Practice 3' | 'Qualifying' | 'Sprint' | 'Race';
export type SessionStatus = 'Inactive' | 'Started' | 'Finished' | 'Finalised' | 'Aborted';
export type FlagState = 'green' | 'yellow' | 'double-yellow' | 'red' | 'safety-car' | 'vsc' | 'chequered' | 'none';

export interface SessionInfo {
  sessionKey: number;
  sessionName: string;
  sessionType: SessionType;
  circuitShortName: string;
  circuitKey: number;
  countryName: string;
  startDate: string;
  endDate: string;
  gmtOffset: string;
  status: SessionStatus;
  flag: FlagState;
  totalLaps?: number;
  currentLap?: number;
}

// ─── Driver ───────────────────────────────────────────
export interface Driver {
  driverNumber: number;
  broadcastName: string;
  fullName: string;
  nameAcronym: string;
  teamName: string;
  teamColour: string;
  countryCode: string;
  headshotUrl?: string;
}

// ─── Timing ───────────────────────────────────────────
export type SectorStatus = 'purple' | 'green' | 'yellow' | 'none';

export interface SectorTime {
  value: number | null;     // seconds
  status: SectorStatus;
}

export interface TimingData {
  driverNumber: number;
  position: number;
  gapToLeader: string;      // "+1.234" or "LAP" or ""
  intervalToAhead: string;   // "+0.456" or ""
  lastLapTime: string;       // "1:23.456" or ""
  bestLapTime: string;
  sectors: [SectorTime, SectorTime, SectorTime];
  inPit: boolean;
  pitOut: boolean;
  retired: boolean;
  knocked_out: boolean;      // qualifying elimination
}

// ─── Tyre ─────────────────────────────────────────────
export type TyreCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTERMEDIATE' | 'WET' | 'UNKNOWN';

export interface TyreData {
  driverNumber: number;
  compound: TyreCompound;
  age: number;              // laps on current set
  isNew: boolean;
}

// ─── Pit Stop ─────────────────────────────────────────
export interface PitStop {
  driverNumber: number;
  lapNumber: number;
  pitDuration: number;      // seconds
  timestamp: string;
}

// ─── Weather ──────────────────────────────────────────
export interface WeatherData {
  airTemperature: number;
  trackTemperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  rainfall: boolean;
  pressure: number;
  timestamp: string;
}

// ─── Race Control ─────────────────────────────────────
export type RCMessageCategory = 'Flag' | 'SafetyCar' | 'Drs' | 'Other' | 'CarEvent';

export interface RaceControlMessage {
  category: RCMessageCategory;
  message: string;
  flag?: string;
  scope?: string;
  driverNumber?: number;
  lapNumber?: number;
  timestamp: string;
}

// ─── Leaderboard Row (combined) ───────────────────────
export interface LeaderboardEntry {
  driver: Driver;
  timing: TimingData;
  tyre: TyreData;
}

// ─── Connection Status ────────────────────────────────
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting';

// ─── Telemetry (Phase 2) ──────────────────────────────
export interface TelemetrySample {
  timestamp: string;
  speed: number;           // km/h
  throttle: number;        // 0–100
  brake: number;           // 0–100
  rpm: number;
  gear: number;            // 0–8
  drs: number;             // 0–14 (various DRS states)
}

// ─── Location (Phase 2) ──────────────────────────────
export interface LocationData {
  driverNumber: number;
  x: number;
  y: number;
  z: number;
  timestamp: string;
}

// ─── Lap History (Phase 2) ────────────────────────────
export interface LapHistoryEntry {
  lapNumber: number;
  lapDuration: number;     // seconds
  sector1: number | null;
  sector2: number | null;
  sector3: number | null;
  compound: TyreCompound;
  isPit: boolean;
}
