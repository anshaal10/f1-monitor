'use client';

import { useF1Store } from '@/lib/store';

export default function RaceControlFeed() {
  const messages = useF1Store((s) => s.raceControlMessages);

  const categoryIcon = (cat: string) => {
    switch (cat) {
      case 'Flag':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
            <line x1="4" y1="22" x2="4" y2="15" />
          </svg>
        );
      case 'SafetyCar':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        );
      case 'Drs':
        return <span className="font-mono text-[10px] font-bold text-emerald-400">DRS</span>;
      default:
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        );
    }
  };

  const categoryColor = (cat: string, flag?: string) => {
    if (flag === 'RED') return 'border-l-red-500 bg-red-500/5';
    if (flag === 'YELLOW' || flag === 'DOUBLE YELLOW') return 'border-l-yellow-400 bg-yellow-400/5';
    if (cat === 'SafetyCar') return 'border-l-amber-500 bg-amber-500/5';
    if (cat === 'Drs') return 'border-l-emerald-400 bg-emerald-400/5';
    return 'border-l-[var(--border-medium)] bg-transparent';
  };

  const formatTime = (timestamp: string) => {
    try {
      const d = new Date(timestamp);
      return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="glass-card animate-fade-in flex flex-col">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
        Race Control
      </h3>

      <div
        className="flex-1 overflow-y-auto space-y-1.5 max-h-[300px] pr-1"
        role="log"
        aria-live="polite"
        aria-label="Race control messages"
      >
        {messages.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] italic py-4 text-center">
            No race control messages
          </p>
        ) : (
          messages.map((msg, i) => (
            <div
              key={`${msg.timestamp}-${i}`}
              className={`animate-slide-in border-l-2 rounded-r-md px-3 py-2 ${categoryColor(msg.category, msg.flag)}`}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 text-[var(--text-muted)] shrink-0">
                  {categoryIcon(msg.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed break-words">
                    {msg.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {formatTime(msg.timestamp)}
                    </span>
                    {msg.lapNumber && (
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        Lap {msg.lapNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
