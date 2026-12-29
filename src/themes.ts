export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  /** Outer frame behind the floating panels: activity bar, status bar, gaps. */
  canvas: string;
  sidebar: string;
  list: string;
  editor: string;
  border: string;
  text: string;
  /** Secondary text. */
  dim: string;
  /** Highlights: selection, folder icons, focus. */
  accent: string;
  /** Text drawn on top of `accent`. */
  accentFg: string;
  danger: string;
}

export interface ThemeDef {
  id: string;
  name: string;
  mode: ThemeMode;
  colors: ThemeColors;
}

/**
 * Palettes follow the published color themes people know from VS Code. Light Modern, Dark Modern,
 * Solarized, Quiet Light, Abyss, Tomorrow Night Blue and Kimbie Dark come from VS Code's own
 * built-in themes (MIT); the others follow the official palettes of their projects (all MIT).
 * Accent and text colors are nudged where needed so every theme stays readable (see themes.test.ts).
 */
export const THEMES: ThemeDef[] = [
  {
    id: 'light-modern', name: 'Light Modern', mode: 'light',
    colors: { canvas: '#f3f3f3', sidebar: '#f8f8f8', list: '#ffffff', editor: '#ffffff', border: '#e5e5e5', text: '#3b3b3b', dim: '#616161', accent: '#005fb8', accentFg: '#ffffff', danger: '#cd3131' },
  },
  {
    id: 'material-light', name: 'Material Light', mode: 'light',
    colors: { canvas: '#e6ecef', sidebar: '#f1f4f5', list: '#fafafa', editor: '#fafafa', border: '#dde3e6', text: '#37474f', dim: '#607d8b', accent: '#00838f', accentFg: '#ffffff', danger: '#e53935' },
  },
  {
    id: 'atom-light', name: 'Atom Light', mode: 'light',
    colors: { canvas: '#e5e5e6', sidebar: '#f0f0f1', list: '#fafafa', editor: '#fafafa', border: '#dbdbdc', text: '#383a42', dim: '#696c77', accent: '#3b6fe0', accentFg: '#ffffff', danger: '#e45649' },
  },
  {
    id: 'github-light', name: 'GitHub Light', mode: 'light',
    colors: { canvas: '#eaeef2', sidebar: '#f6f8fa', list: '#ffffff', editor: '#ffffff', border: '#d0d7de', text: '#1f2328', dim: '#59636e', accent: '#0969da', accentFg: '#ffffff', danger: '#cf222e' },
  },
  {
    id: 'catppuccin-latte', name: 'Catppuccin Latte', mode: 'light',
    colors: { canvas: '#dce0e8', sidebar: '#e6e9ef', list: '#eff1f5', editor: '#eff1f5', border: '#ccd0da', text: '#4c4f69', dim: '#6c6f85', accent: '#8839ef', accentFg: '#eff1f5', danger: '#d20f39' },
  },
  {
    id: 'solarized-light', name: 'Solarized Light', mode: 'light',
    colors: { canvas: '#e6dfca', sidebar: '#eee8d5', list: '#fdf6e3', editor: '#fdf6e3', border: '#d6cfb8', text: '#4d6168', dim: '#5a7078', accent: '#2176b7', accentFg: '#ffffff', danger: '#dc322f' },
  },
  {
    id: 'quiet-light', name: 'Quiet Light', mode: 'light',
    colors: { canvas: '#e2dcee', sidebar: '#f2f2f2', list: '#f5f5f5', editor: '#f5f5f5', border: '#d6d0e3', text: '#333333', dim: '#666666', accent: '#705697', accentFg: '#ffffff', danger: '#c4331d' },
  },
  {
    id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', mode: 'light',
    colors: { canvas: '#f2e9e1', sidebar: '#fffaf3', list: '#faf4ed', editor: '#faf4ed', border: '#e2d9d0', text: '#575279', dim: '#797593', accent: '#286983', accentFg: '#faf4ed', danger: '#b4637a' },
  },
  {
    id: 'gruvbox-light', name: 'Gruvbox Light', mode: 'light',
    colors: { canvas: '#ebdbb2', sidebar: '#f2e5bc', list: '#fbf1c7', editor: '#fbf1c7', border: '#d5c4a1', text: '#3c3836', dim: '#665c54', accent: '#076678', accentFg: '#fbf1c7', danger: '#9d0006' },
  },
  {
    id: 'tokyo-night-day', name: 'Tokyo Night Day', mode: 'light',
    colors: { canvas: '#d0d5e3', sidebar: '#d8dbe8', list: '#e1e2e7', editor: '#e1e2e7', border: '#c4c8da', text: '#343b58', dim: '#4f5b8a', accent: '#2959aa', accentFg: '#ffffff', danger: '#c4264f' },
  },
  {
    id: 'night-owl-light', name: 'Night Owl Light', mode: 'light',
    colors: { canvas: '#e6e8f0', sidebar: '#f0f0f0', list: '#fbfbfb', editor: '#fbfbfb', border: '#d9d9d9', text: '#403f53', dim: '#5f5e72', accent: '#3f69c4', accentFg: '#ffffff', danger: '#de3d3b' },
  },
  {
    id: 'dark-modern', name: 'Dark Modern', mode: 'dark',
    colors: { canvas: '#141414', sidebar: '#181818', list: '#1f1f1f', editor: '#1f1f1f', border: '#2b2b2b', text: '#cccccc', dim: '#9d9d9d', accent: '#3794ff', accentFg: '#0a0a0a', danger: '#f85149' },
  },
  {
    id: 'material-dark', name: 'Material Dark', mode: 'dark',
    colors: { canvas: '#1b2327', sidebar: '#232e33', list: '#263238', editor: '#263238', border: '#34444c', text: '#cfd8dc', dim: '#90a4ae', accent: '#80cbc4', accentFg: '#10201f', danger: '#ff5370' },
  },
  {
    id: 'atom-dark', name: 'Atom Dark', mode: 'dark',
    colors: { canvas: '#181a1f', sidebar: '#21252b', list: '#282c34', editor: '#282c34', border: '#3a3f4b', text: '#abb2bf', dim: '#8b93a1', accent: '#61afef', accentFg: '#10151c', danger: '#e06c75' },
  },
  {
    id: 'github-dark', name: 'GitHub Dark', mode: 'dark',
    colors: { canvas: '#010409', sidebar: '#161b22', list: '#0d1117', editor: '#0d1117', border: '#30363d', text: '#e6edf3', dim: '#8b949e', accent: '#4493f8', accentFg: '#0d1117', danger: '#f85149' },
  },
  {
    id: 'catppuccin-mocha', name: 'Catppuccin Mocha', mode: 'dark',
    colors: { canvas: '#11111b', sidebar: '#181825', list: '#1e1e2e', editor: '#1e1e2e', border: '#313244', text: '#cdd6f4', dim: '#a6adc8', accent: '#cba6f7', accentFg: '#1e1e2e', danger: '#f38ba8' },
  },
  {
    id: 'solarized-dark', name: 'Solarized Dark', mode: 'dark',
    colors: { canvas: '#001a22', sidebar: '#00212b', list: '#002b36', editor: '#002b36', border: '#0f4452', text: '#93a1a1', dim: '#839496', accent: '#2aa198', accentFg: '#00212b', danger: '#dc322f' },
  },
  {
    id: 'monokai', name: 'Monokai', mode: 'dark',
    colors: { canvas: '#1a1a17', sidebar: '#1e1f1c', list: '#272822', editor: '#272822', border: '#3e3d32', text: '#f8f8f2', dim: '#a6a79e', accent: '#a6e22e', accentFg: '#272822', danger: '#f92672' },
  },
  {
    id: 'abyss', name: 'Abyss', mode: 'dark',
    colors: { canvas: '#02081a', sidebar: '#060621', list: '#000c18', editor: '#000c18', border: '#2b2b4a', text: '#7f9fe0', dim: '#6684c0', accent: '#4d8bd6', accentFg: '#000c18', danger: '#f0626a' },
  },
  {
    id: 'tomorrow-night-blue', name: 'Tomorrow Night Blue', mode: 'dark',
    colors: { canvas: '#001126', sidebar: '#001c40', list: '#002451', editor: '#002451', border: '#26457a', text: '#e6eefc', dim: '#8fa3d0', accent: '#bbdaff', accentFg: '#002451', danger: '#ff9da4' },
  },
  {
    id: 'kimbie-dark', name: 'Kimbie Dark', mode: 'dark',
    colors: { canvas: '#150f08', sidebar: '#2b1f0e', list: '#221a0f', editor: '#221a0f', border: '#423523', text: '#d3af86', dim: '#a98c68', accent: '#dc9656', accentFg: '#221a0f', danger: '#dc3958' },
  },
  {
    id: 'dracula', name: 'Dracula', mode: 'dark',
    colors: { canvas: '#191a21', sidebar: '#21222c', list: '#282a36', editor: '#282a36', border: '#44475a', text: '#f8f8f2', dim: '#a0a7d0', accent: '#bd93f9', accentFg: '#282a36', danger: '#ff5555' },
  },
  {
    id: 'nord', name: 'Nord', mode: 'dark',
    colors: { canvas: '#232831', sidebar: '#292e39', list: '#2e3440', editor: '#2e3440', border: '#3b4252', text: '#d8dee9', dim: '#9aa5b8', accent: '#88c0d0', accentFg: '#2e3440', danger: '#bf616a' },
  },
  {
    id: 'tokyo-night', name: 'Tokyo Night', mode: 'dark',
    colors: { canvas: '#101014', sidebar: '#16161e', list: '#1a1b26', editor: '#1a1b26', border: '#292e42', text: '#c0caf5', dim: '#828bb8', accent: '#7aa2f7', accentFg: '#1a1b26', danger: '#f7768e' },
  },
  {
    id: 'gruvbox-dark', name: 'Gruvbox Dark', mode: 'dark',
    colors: { canvas: '#141617', sidebar: '#1d2021', list: '#282828', editor: '#282828', border: '#3c3836', text: '#ebdbb2', dim: '#a89984', accent: '#fabd2f', accentFg: '#282828', danger: '#fb4934' },
  },
];

export const DEFAULT_LIGHT = 'light-modern';
export const DEFAULT_DARK = 'dark-modern';

export function themeById(id: string | null | undefined): ThemeDef | undefined {
  return THEMES.find((t) => t.id === id);
}

/** Applies a theme by setting CSS custom properties on <html>. */
export function applyTheme(theme: ThemeDef): void {
  const root = document.documentElement;
  const c = theme.colors;
  const vars: Record<string, string> = {
    '--canvas': c.canvas,
    '--bg-sidebar': c.sidebar,
    '--bg-list': c.list,
    '--bg-editor': c.editor,
    '--border': c.border,
    '--text': c.text,
    '--text-dim': c.dim,
    '--accent': c.accent,
    '--accent-fg': c.accentFg,
    '--danger': c.danger,
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.dataset.theme = theme.id;
  root.dataset.mode = theme.mode;
  root.style.colorScheme = theme.mode;
}
