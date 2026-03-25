import { create } from 'zustand';
import type {
  SessionInfo,
  Driver,
  TimingData,
  TyreData,
  WeatherData,
  RaceControlMessage,
  ConnectionStatus,
  FlagState,
  TelemetrySample,
  LocationData,
  LapHistoryEntry,
} from '@/lib/types';

// ─── Store Shape ──────────────────────────────────────
interface F1Store {
  // session
  session: SessionInfo | null;
  setSession: (s: SessionInfo) => void;
  setFlag: (f: FlagState) => void;

  // drivers
  drivers: Record<number, Driver>;
  setDrivers: (d: Driver[]) => void;

  // timing
  timing: Record<number, TimingData>;
  updateTiming: (driverNumber: number, data: Partial<TimingData>) => void;
  setAllTiming: (data: Record<number, TimingData>) => void;

  // tyre
  tyres: Record<number, TyreData>;
  updateTyre: (driverNumber: number, data: Partial<TyreData>) => void;

  // weather
  weather: WeatherData | null;
  setWeather: (w: WeatherData) => void;

  // race control
  raceControlMessages: RaceControlMessage[];
  addRaceControlMessage: (msg: RaceControlMessage) => void;
  clearRaceControl: () => void;

  // connection
  connectionStatus: ConnectionStatus;
  setConnectionStatus: (s: ConnectionStatus) => void;

  // telemetry (Phase 2)
  selectedDriver: number | null;
  setSelectedDriver: (dn: number | null) => void;
  telemetry: Record<number, TelemetrySample[]>;
  addTelemetrySamples: (driverNumber: number, samples: TelemetrySample[]) => void;
  clearTelemetry: (driverNumber: number) => void;

  // locations (Phase 2)
  locations: Record<number, LocationData>;
  setLocation: (dn: number, loc: LocationData) => void;
  setAllLocations: (locs: Record<number, LocationData>) => void;

  // lap history (Phase 2)
  lapHistory: Record<number, LapHistoryEntry[]>;
  setLapHistory: (dn: number, laps: LapHistoryEntry[]) => void;
}

export const useF1Store = create<F1Store>((set) => ({
  // ── Session ───────────────────
  session: null,
  setSession: (s) => set({ session: s }),
  setFlag: (f) =>
    set((state) => ({
      session: state.session ? { ...state.session, flag: f } : null,
    })),

  // ── Drivers ───────────────────
  drivers: {},
  setDrivers: (driverList) => {
    const map: Record<number, Driver> = {};
    driverList.forEach((d) => {
      map[d.driverNumber] = d;
    });
    set({ drivers: map });
  },

  // ── Timing ────────────────────
  timing: {},
  updateTiming: (driverNumber, data) =>
    set((state) => ({
      timing: {
        ...state.timing,
        [driverNumber]: {
          ...(state.timing[driverNumber] ?? {
            driverNumber,
            position: 0,
            gapToLeader: '',
            intervalToAhead: '',
            lastLapTime: '',
            bestLapTime: '',
            sectors: [
              { value: null, status: 'none' },
              { value: null, status: 'none' },
              { value: null, status: 'none' },
            ],
            inPit: false,
            pitOut: false,
            retired: false,
            knocked_out: false,
          }),
          ...data,
        } as TimingData,
      },
    })),
  setAllTiming: (data) => set({ timing: data }),

  // ── Tyres ─────────────────────
  tyres: {},
  updateTyre: (driverNumber, data) =>
    set((state) => ({
      tyres: {
        ...state.tyres,
        [driverNumber]: {
          ...(state.tyres[driverNumber] ?? {
            driverNumber,
            compound: 'UNKNOWN',
            age: 0,
            isNew: true,
          }),
          ...data,
        } as TyreData,
      },
    })),

  // ── Weather ───────────────────
  weather: null,
  setWeather: (w) => set({ weather: w }),

  // ── Race Control ──────────────
  raceControlMessages: [],
  addRaceControlMessage: (msg) =>
    set((state) => ({
      raceControlMessages: [msg, ...state.raceControlMessages].slice(0, 100),
    })),
  clearRaceControl: () => set({ raceControlMessages: [] }),

  // ── Connection ────────────────
  connectionStatus: 'disconnected',
  setConnectionStatus: (s) => set({ connectionStatus: s }),

  // ── Selected Driver ───────────
  selectedDriver: null,
  setSelectedDriver: (dn) => set({ selectedDriver: dn }),

  // ── Telemetry ─────────────────
  telemetry: {},
  addTelemetrySamples: (driverNumber, samples) =>
    set((state) => {
      const existing = state.telemetry[driverNumber] ?? [];
      const merged = [...existing, ...samples].slice(-300); // keep last ~80s
      return { telemetry: { ...state.telemetry, [driverNumber]: merged } };
    }),
  clearTelemetry: (driverNumber) =>
    set((state) => {
      const updated = { ...state.telemetry };
      delete updated[driverNumber];
      return { telemetry: updated };
    }),

  // ── Locations ─────────────────
  locations: {},
  setLocation: (dn, loc) =>
    set((state) => ({
      locations: { ...state.locations, [dn]: loc },
    })),
  setAllLocations: (locs) => set({ locations: locs }),

  // ── Lap History ───────────────
  lapHistory: {},
  setLapHistory: (dn, laps) =>
    set((state) => ({
      lapHistory: { ...state.lapHistory, [dn]: laps },
    })),
}));
