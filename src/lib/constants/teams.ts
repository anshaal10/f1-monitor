export interface TeamInfo {
  name: string;
  colour: string;
}

// 2024/2025 season team colours
export const TEAMS: Record<string, TeamInfo> = {
  'Red Bull Racing':     { name: 'Red Bull Racing',     colour: '#3671C6' },
  'Ferrari':             { name: 'Ferrari',             colour: '#E8002D' },
  'McLaren':             { name: 'McLaren',             colour: '#FF8000' },
  'Mercedes':            { name: 'Mercedes',            colour: '#27F4D2' },
  'Aston Martin':        { name: 'Aston Martin',        colour: '#229971' },
  'Alpine':              { name: 'Alpine',              colour: '#FF87BC' },
  'Williams':            { name: 'Williams',            colour: '#64C4FF' },
  'RB':                  { name: 'RB',                  colour: '#6692FF' },
  'Kick Sauber':         { name: 'Kick Sauber',         colour: '#52E252' },
  'Haas F1 Team':        { name: 'Haas F1 Team',        colour: '#B6BABD' },
};

export const TYRE_COLORS: Record<string, string> = {
  SOFT:         '#FF3333',
  MEDIUM:       '#FFD700',
  HARD:         '#CCCCCC',
  INTERMEDIATE: '#43B02A',
  WET:          '#0067FF',
  UNKNOWN:      '#999999',
};

export const TYRE_LABELS: Record<string, string> = {
  SOFT:         'S',
  MEDIUM:       'M',
  HARD:         'H',
  INTERMEDIATE: 'I',
  WET:          'W',
  UNKNOWN:      '?',
};

export const FLAG_COLORS: Record<string, string> = {
  green:          '#00FF00',
  yellow:         '#FFD700',
  'double-yellow': '#FFD700',
  red:            '#FF0000',
  'safety-car':   '#FFD700',
  vsc:            '#FFD700',
  chequered:      '#FFFFFF',
  none:           '#666666',
};
