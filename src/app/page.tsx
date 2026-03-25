'use client';

import { useF1DataLoader } from '@/lib/hooks/useF1DataLoader';
import SessionHeader from '@/components/session-header/SessionHeader';
import Leaderboard from '@/components/leaderboard/Leaderboard';
import WeatherWidget from '@/components/weather/WeatherWidget';
import RaceControlFeed from '@/components/race-control/RaceControlFeed';
import TrackMap from '@/components/track-map/TrackMap';
import TelemetryPanel from '@/components/telemetry/TelemetryPanel';
import LapChart from '@/components/lap-chart/LapChart';
import BroadcastDelay from '@/components/broadcast-delay/BroadcastDelay';
import DriverComparison from '@/components/driver-comparison/DriverComparison';
import TeamRadioPlayer from '@/components/team-radio/TeamRadioPlayer';
import OvertakeLog from '@/components/overtake-log/OvertakeLog';

export default function Dashboard() {
  useF1DataLoader();

  return (
    <div className="min-h-screen flex flex-col p-5 gap-4 lg:p-6 lg:gap-5">
      {/* Session Header */}
      <SessionHeader />

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 lg:gap-5">
        {/* Left: Leaderboard + Panels */}
        <div className="min-w-0 flex flex-col gap-4 lg:gap-5">
          <Leaderboard />

          {/* Telemetry + Lap Chart */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-5">
            <TelemetryPanel />
            <LapChart />
          </div>

          {/* Driver Comparison */}
          <DriverComparison />
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-4 lg:gap-5">
          {/* Track Map */}
          <TrackMap />

          {/* Broadcast Delay */}
          <BroadcastDelay />

          {/* Weather */}
          <WeatherWidget />

          {/* Team Radio */}
          <TeamRadioPlayer />

          {/* Race Control */}
          <RaceControlFeed />

          {/* Overtake Log */}
          <OvertakeLog />
        </div>
      </div>

      {/* Footer / Legal Disclaimer */}
      <footer className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
        <p className="text-[10px] text-[var(--text-muted)] leading-relaxed text-center max-w-3xl mx-auto">
          This project is unofficial and is not associated in any way with the Formula 1 companies.
          F1, FORMULA ONE, FORMULA 1, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks
          are trademarks of Formula One Licensing B.V.
          Data provided by{' '}
          <a href="https://openf1.org" target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors underline underline-offset-2">
            OpenF1
          </a>.
        </p>
      </footer>
    </div>
  );
}
