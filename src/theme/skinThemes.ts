/**
 * Sky Pulse — Skin Themes
 *
 * Each skin defines a complete visual theme: bird colors, background palette,
 * obstacle colors, and cloud style. The game applies the active skin's theme
 * to Background, Obstacle, and Bird components.
 */

import type {TimeOfDay} from '@/game/engine/GameLoop';

/** Colors used to render the bird shape */
export interface BirdColors {
  body: string;
  bodyOutline: string;   // thin outline for readability on light bgs
  bodyGloss: string;     // specular highlight on upper body
  belly: string;
  wing: string;
  wingTip: string;
  beak: string;
  beakLower: string;     // lower mandible — slightly darker
  eye: string;
  pupil: string;
  tail: string;
  tailAccent: string;    // second tail feather layer
  crest: string;         // head tuft color
  blush: string;         // cheek blush (rendered with opacity)
}

/** Each skin uses a distinct bird silhouette variant */
export type BirdVariant = 'songbird' | 'jay' | 'robin' | 'eagle' | 'cyber' | 'dragon';

export interface SkinTheme {
  /** Bird shape variant — determines unique silhouette */
  variant: BirdVariant;
  /** Bird shape colors */
  bird: BirdColors;
  /** Background palettes per time-of-day */
  backgrounds: Record<TimeOfDay, {sky: string; horizon: string; ground: string}>;
  /** Obstacle (pipe) colors */
  pipe: {body: string; cap: string};
  /** Cloud tint color + opacity */
  cloud: {color: string; opacity: number};
}

/**
 * Default background palettes (original game colors).
 */
const DEFAULT_BACKGROUNDS: SkinTheme['backgrounds'] = {
  dawn: {sky: '#FF8C42', horizon: '#FFD166', ground: '#4E7C59'},
  day: {sky: '#87CEEB', horizon: '#B8E0FF', ground: '#4E7C59'},
  dusk: {sky: '#6B2D8B', horizon: '#FF6B6B', ground: '#2C4A1E'},
  night: {sky: '#0D1B2A', horizon: '#1B3A5C', ground: '#1A3A1A'},
  stormy: {sky: '#2C3E50', horizon: '#4A5568', ground: '#2C4A1E'},
};

export const SKIN_THEMES: Record<string, SkinTheme> = {
  // ── Default — Classic yellow songbird ─────────────────────
  default: {
    variant: 'songbird',
    bird: {
      body: '#FFD700',
      bodyOutline: '#C8A800',
      bodyGloss: '#FFEC80',
      belly: '#FFF3B0',
      wing: '#E6BE00',
      wingTip: '#CC9900',
      beak: '#FF6B35',
      beakLower: '#E05A28',
      eye: '#FFFFFF',
      pupil: '#1A1A2E',
      tail: '#E6BE00',
      tailAccent: '#D4A800',
      crest: '#FFAA00',
      blush: '#FF8080',
    },
    backgrounds: DEFAULT_BACKGROUNDS,
    pipe: {body: '#2ECC71', cap: '#27AE60'},
    cloud: {color: '#FFFFFF', opacity: 0.7},
  },

  // ── Blue Jay — Sleek streamlined jay ──────────────────────
  skin_blue: {
    variant: 'jay',
    bird: {
      body: '#4A90D9',
      bodyOutline: '#3570B0',
      bodyGloss: '#8FBAE8',
      belly: '#B8D4F0',
      wing: '#2E6DB4',
      wingTip: '#1A4F8B',
      beak: '#F0A030',
      beakLower: '#D48C20',
      eye: '#FFFFFF',
      pupil: '#0B1929',
      tail: '#2E6DB4',
      tailAccent: '#1E5A9A',
      crest: '#6AADE6',
      blush: '#C490D9',
    },
    backgrounds: {
      dawn: {sky: '#A8D8EA', horizon: '#C9E4F2', ground: '#6B8F9E'},
      day: {sky: '#D6EAF8', horizon: '#EBF5FB', ground: '#7FB3C8'},
      dusk: {sky: '#5B7FA5', horizon: '#8FB8D4', ground: '#4A6E7A'},
      night: {sky: '#0B1929', horizon: '#1A3650', ground: '#142A3A'},
      stormy: {sky: '#34495E', horizon: '#5D7B93', ground: '#2C4A5E'},
    },
    pipe: {body: '#5DADE2', cap: '#2E86C1'},
    cloud: {color: '#E8F4FD', opacity: 0.85},
  },

  // ── Red Robin — Plump fluffy robin ────────────────────────
  skin_red: {
    variant: 'robin',
    bird: {
      body: '#E74C3C',
      bodyOutline: '#B83228',
      bodyGloss: '#F08070',
      belly: '#F5B7B1',
      wing: '#C0392B',
      wingTip: '#922B21',
      beak: '#F39C12',
      beakLower: '#D4850A',
      eye: '#FFFFFF',
      pupil: '#1A0A00',
      tail: '#C0392B',
      tailAccent: '#A02E22',
      crest: '#FF6655',
      blush: '#FF9999',
    },
    backgrounds: {
      dawn: {sky: '#F39C12', horizon: '#E74C3C', ground: '#7D4E1E'},
      day: {sky: '#F5B041', horizon: '#F8C471', ground: '#8B6914'},
      dusk: {sky: '#C0392B', horizon: '#E74C3C', ground: '#5B2C0E'},
      night: {sky: '#1A0A00', horizon: '#3E1A00', ground: '#2A1507'},
      stormy: {sky: '#4A2C2A', horizon: '#6B3A36', ground: '#3D2016'},
    },
    pipe: {body: '#A0522D', cap: '#8B4513'},
    cloud: {color: '#FDEBD0', opacity: 0.6},
  },

  // ── Golden Eagle — Majestic angular eagle ─────────────────
  skin_gold: {
    variant: 'eagle',
    bird: {
      body: '#DAA520',
      bodyOutline: '#B08818',
      bodyGloss: '#F0CA60',
      belly: '#FFF0B3',
      wing: '#B8860B',
      wingTip: '#8B6914',
      beak: '#CC6600',
      beakLower: '#AA5500',
      eye: '#FFFFFF',
      pupil: '#1A1500',
      tail: '#B8860B',
      tailAccent: '#9A7008',
      crest: '#E8B830',
      blush: '#FFAA80',
    },
    backgrounds: {
      dawn: {sky: '#F9E547', horizon: '#FFD700', ground: '#8B7D3C'},
      day: {sky: '#FFFACD', horizon: '#FFE066', ground: '#9B8F4E'},
      dusk: {sky: '#DAA520', horizon: '#FFB347', ground: '#6B5B1E'},
      night: {sky: '#1A1500', horizon: '#3D3000', ground: '#2A2210'},
      stormy: {sky: '#5C5024', horizon: '#7D6B30', ground: '#3D3418'},
    },
    pipe: {body: '#DAA520', cap: '#B8860B'},
    cloud: {color: '#FFF8DC', opacity: 0.65},
  },

  // ── Neon Bird — Geometric cyberpunk ───────────────────────
  skin_neon: {
    variant: 'cyber',
    bird: {
      body: '#00FFAB',
      bodyOutline: '#00CC88',
      bodyGloss: '#80FFD5',
      belly: '#80FFD5',
      wing: '#00CC88',
      wingTip: '#009966',
      beak: '#FF00FF',
      beakLower: '#CC00CC',
      eye: '#FFFFFF',
      pupil: '#0F0028',
      tail: '#00CC88',
      tailAccent: '#00AA70',
      crest: '#00FFFF',
      blush: '#FF66FF',
    },
    backgrounds: {
      dawn: {sky: '#1A0033', horizon: '#4B0082', ground: '#0D1A0D'},
      day: {sky: '#0F0028', horizon: '#2D006B', ground: '#0A1A12'},
      dusk: {sky: '#2A0050', horizon: '#6A00B8', ground: '#0D1A0D'},
      night: {sky: '#050010', horizon: '#1A003A', ground: '#050A05'},
      stormy: {sky: '#12002A', horizon: '#2E0060', ground: '#0A120A'},
    },
    pipe: {body: '#00FFAB', cap: '#00CC88'},
    cloud: {color: '#00FFAB', opacity: 0.15},
  },

  // ── Dragon Bird — Spiky armored dragon ────────────────────
  skin_dragon: {
    variant: 'dragon',
    bird: {
      body: '#8B0000',
      bodyOutline: '#600000',
      bodyGloss: '#B03020',
      belly: '#D44A00',
      wing: '#5C0000',
      wingTip: '#3A0000',
      beak: '#FF4500',
      beakLower: '#DD3800',
      eye: '#FFD700',
      pupil: '#0A0000',
      tail: '#5C0000',
      tailAccent: '#400000',
      crest: '#FF2200',
      blush: '#FF4400',
    },
    backgrounds: {
      dawn: {sky: '#4A1A0A', horizon: '#8B2500', ground: '#2A1008'},
      day: {sky: '#3A1008', horizon: '#6B1C00', ground: '#1F0C06'},
      dusk: {sky: '#5C1A0A', horizon: '#C0392B', ground: '#2A0F08'},
      night: {sky: '#0A0000', horizon: '#2A0500', ground: '#0F0505'},
      stormy: {sky: '#2A0A0A', horizon: '#4A1A1A', ground: '#1A0808'},
    },
    pipe: {body: '#4A4A4A', cap: '#2D2D2D'},
    cloud: {color: '#FF6B6B', opacity: 0.12},
  },

  // ── Pioneer — Starter Pack exclusive, teal-emerald ──────────
  skin_pioneer: {
    variant: 'songbird',
    bird: {
      body: '#2DD4A8',
      bodyOutline: '#1BA080',
      bodyGloss: '#7EECD0',
      belly: '#B0F5E0',
      wing: '#1BA080',
      wingTip: '#148060',
      beak: '#FFB347',
      beakLower: '#E09830',
      eye: '#FFFFFF',
      pupil: '#0A1A18',
      tail: '#1BA080',
      tailAccent: '#14806A',
      crest: '#50E8C0',
      blush: '#FF9999',
    },
    backgrounds: {
      dawn: {sky: '#F0A858', horizon: '#FFD080', ground: '#3A6B4A'},
      day: {sky: '#78D6CC', horizon: '#A8EAE0', ground: '#3A6B4A'},
      dusk: {sky: '#4A6080', horizon: '#88A8C0', ground: '#2A4A3A'},
      night: {sky: '#0A1818', horizon: '#1A3838', ground: '#0F2A1F'},
      stormy: {sky: '#2A3A3A', horizon: '#4A6060', ground: '#1A2E28'},
    },
    pipe: {body: '#2DD4A8', cap: '#1BA080'},
    cloud: {color: '#DFFFF5', opacity: 0.75},
  },
};

/** Get theme for a skin ID, falling back to default. */
export function getSkinTheme(skinId: string): SkinTheme {
  return SKIN_THEMES[skinId] ?? SKIN_THEMES.default;
}
