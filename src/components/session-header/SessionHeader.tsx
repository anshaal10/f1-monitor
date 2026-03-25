'use client';

import { useF1Store } from '@/lib/store';

export default function SessionHeader() {
  const session = useF1Store((s) => s.session);
  const connectionStatus = useF1Store((s) => s.connectionStatus);

  const flagClass = (() => {
    if (!session) return '';
    switch (session.flag) {
      case 'green': return 'flag-green';
      case 'yellow':
      case 'double-yellow': return 'flag-yellow';
      case 'red': return 'flag-red';
      case 'safety-car':
      case 'vsc': return 'flag-sc';
      default: return '';
    }
  })();

  const flagLabel = (() => {
    if (!session) return '';
    switch (session.flag) {
      case 'green': return 'GREEN FLAG';
      case 'yellow': return 'YELLOW FLAG';
      case 'double-yellow': return 'DOUBLE YELLOW';
      case 'red': return 'RED FLAG';
      case 'safety-car': return 'SAFETY CAR';
      case 'vsc': return 'VSC';
      case 'chequered': return 'CHEQUERED';
      default: return '';
    }
  })();

  const statusColor = {
    connected: 'bg-[var(--status-connected)]',
    connecting: 'bg-[var(--status-connecting)]',
    reconnecting: 'bg-[var(--status-connecting)]',
    disconnected: 'bg-[var(--status-disconnected)]',
  }[connectionStatus];

  const statusLabel = {
    connected: 'LIVE',
    connecting: 'CONNECTING',
    reconnecting: 'RECONNECTING',
    disconnected: 'OFFLINE',
  }[connectionStatus];

  return (
    <header className="glass-card px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
      {/* Left: Branding + Session Info */}
      <div className="flex items-center gap-4">
        {/* Logo / Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--f1-red)] flex items-center justify-center glow-red">
            <span className="font-mono font-bold text-white text-xs tracking-wider">F1</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-[var(--text-primary)]">
              F1 MONITOR
            </h1>
            <p className="text-[10px] text-[var(--text-muted)] tracking-widest uppercase">
              Live Telemetry
            </p>
          </div>
        </div>

        {/* Separator */}
        <div className="w-px h-8 bg-[var(--border-subtle)]" />

        {/* Session Details */}
        {session ? (
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider">
                {session.countryName}
              </p>
              <p className="text-sm font-semibold">
                {session.circuitShortName}
              </p>
            </div>
            <div className="px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <span className="text-xs font-mono font-medium text-[var(--text-secondary)]">
                {session.sessionName}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="h-4 w-24 rounded shimmer" />
            <div className="h-4 w-16 rounded shimmer" />
          </div>
        )}
      </div>

      {/* Center: Flag State */}
      {session && session.flag !== 'none' && (
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${flagClass}`} />
          <span className="text-xs font-mono font-semibold tracking-wider">
            {flagLabel}
          </span>
        </div>
      )}

      {/* Right: Lap Counter + Connection */}
      <div className="flex items-center gap-4">
        {session?.currentLap && session?.totalLaps && (
          <div className="text-right">
            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Lap</p>
            <p className="font-mono font-bold text-sm">
              {session.currentLap}
              <span className="text-[var(--text-muted)]"> / {session.totalLaps}</span>
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <div className={`status-dot ${statusColor}`} />
          <span className="text-[10px] font-mono font-medium tracking-wider text-[var(--text-secondary)]">
            {statusLabel}
          </span>
        </div>
      </div>
    </header>
  );
}
