// @ts-check

// WebGL materials cannot read CSS variables, so the scene keeps its own small
// palette and picks one from the document theme.

export type ThemeMode = 'dark' | 'light';

export interface ScenePalette {
  floor: string;
  lane: string;
  laneAlt: string;
  grid: string;
  text: string;
  shelf: string;
  pad: string;
  accent: string;
}

export const SCENE_PALETTES: Record<ThemeMode, ScenePalette> = {
  dark: {
    floor: '#101722',
    lane: '#1b2635',
    laneAlt: '#223044',
    grid: '#2c3b50',
    text: '#e8eef8',
    shelf: '#1c2938',
    pad: '#2b3a4f',
    accent: '#f4d35e',
  },
  light: {
    floor: '#dbe3ee',
    lane: '#c6d1e0',
    laneAlt: '#d4ddeb',
    grid: '#a7b5c8',
    text: '#172233',
    shelf: '#c2cede',
    pad: '#b3c1d4',
    accent: '#b07d00',
  },
};

export function scenePaletteFor(mode: ThemeMode): ScenePalette {
  return SCENE_PALETTES[mode] ?? SCENE_PALETTES.dark;
}
