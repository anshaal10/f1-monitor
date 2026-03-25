'use client';

import { useF1Store } from '@/lib/store';
import { useState, useRef, useEffect } from 'react';

const OPENF1_BASE = 'https://api.openf1.org/v1';

interface RadioClip {
  driverNumber: number;
  recordingUrl: string;
  date: string;
}

export default function TeamRadioPlayer() {
  const session = useF1Store((s) => s.session);
  const drivers = useF1Store((s) => s.drivers);
  const [clips, setClips] = useState<RadioClip[]>([]);
  const [playing, setPlaying] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Fetch team radio clips
  useEffect(() => {
    if (!session) return;
    const fetchRadio = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${OPENF1_BASE}/team_radio?session_key=${session.sessionKey}`
        );
        if (!res.ok) { setLoading(false); return; }
        const data = await res.json();
        setClips(
          (data ?? []).slice(-30).map((r: Record<string, unknown>) => ({
            driverNumber: r.driver_number as number,
            recordingUrl: r.recording_url as string,
            date: r.date as string,
          })).reverse()
        );
      } catch {
        // silent
      }
      setLoading(false);
    };
    fetchRadio();
  }, [session]);

  const playClip = (url: string) => {
    if (playing === url) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.play().catch(() => {});
    audio.onended = () => setPlaying(null);
    setPlaying(url);
  };

  const formatTime = (ts: string) => {
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch { return ''; }
  };

  return (
    <div className="glass-card animate-fade-in">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="22" />
        </svg>
        Team Radio
      </h3>

      <div className="max-h-[250px] overflow-y-auto space-y-1 pr-1">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded shimmer" />
            ))}
          </div>
        ) : clips.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] italic text-center py-4">
            No team radio available
          </p>
        ) : (
          clips.map((clip, i) => {
            const driver = drivers[clip.driverNumber];
            const isPlaying = playing === clip.recordingUrl;

            return (
              <button
                key={`${clip.date}-${i}`}
                onClick={() => playClip(clip.recordingUrl)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left
                  ${isPlaying
                    ? 'bg-[var(--f1-red)]/10 border border-[var(--f1-red)]/30'
                    : 'hover:bg-[var(--bg-card-hover)] border border-transparent'
                  }`}
              >
                {/* Play/Pause icon */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors
                  ${isPlaying ? 'bg-[var(--f1-red)]' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'}`}
                >
                  {isPlaying ? (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="var(--text-muted)">
                      <polygon points="5,3 19,12 5,21" />
                    </svg>
                  )}
                </div>

                {/* Driver info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-1 h-3 rounded-full"
                      style={{ backgroundColor: driver?.teamColour ?? '#999' }}
                    />
                    <span className="font-mono text-xs font-bold" style={{ color: driver?.teamColour ?? '#999' }}>
                      {driver?.nameAcronym ?? `#${clip.driverNumber}`}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] truncate">
                      {driver?.broadcastName ?? ''}
                    </span>
                  </div>
                </div>

                {/* Time */}
                <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                  {formatTime(clip.date)}
                </span>

                {/* Playing indicator */}
                {isPlaying && (
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((bar) => (
                      <div
                        key={bar}
                        className="w-0.5 bg-[var(--f1-red)] rounded-full"
                        style={{
                          height: `${8 + bar * 4}px`,
                          animation: `pulse-dot ${0.5 + bar * 0.2}s ease-in-out infinite alternate`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
