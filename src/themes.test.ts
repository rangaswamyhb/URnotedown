import { describe, expect, it } from 'vitest';
import { THEMES, themeById, DEFAULT_DARK, DEFAULT_LIGHT } from './themes';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('themes', () => {
  it('has the requested themes with unique ids', () => {
    expect(THEMES.map((t) => t.name)).toEqual(
      expect.arrayContaining([
        'Light Modern', 'Material Light', 'Material Dark', 'Dark Modern', 'Atom Light',
        'Atom Dark', 'GitHub Light', 'GitHub Dark', 'Catppuccin Latte', 'Catppuccin Mocha',
      ]),
    );
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
    expect(themeById(DEFAULT_LIGHT)?.mode).toBe('light');
    expect(themeById(DEFAULT_DARK)?.mode).toBe('dark');
  });

  it.each(THEMES.map((t) => [t.name, t] as const))('%s uses valid hex colors', (_n, t) => {
    for (const v of Object.values(t.colors)) expect(v).toMatch(/^#[0-9a-f]{6}$/);
  });

  it.each(THEMES.map((t) => [t.name, t] as const))('%s is readable', (_n, t) => {
    const c = t.colors;
    for (const surface of [c.editor, c.list, c.sidebar]) {
      expect(contrast(c.text, surface), `text on ${surface}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.dim, surface), `dim on ${surface}`).toBeGreaterThanOrEqual(3.5);
      expect(contrast(c.accent, surface), `accent on ${surface}`).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(c.text, c.canvas), 'text on canvas').toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.dim, c.canvas), 'dim on canvas').toBeGreaterThanOrEqual(3.5);
    expect(contrast(c.accentFg, c.accent), 'accentFg on accent').toBeGreaterThanOrEqual(4.5);
  });

  it('no two themes look alike', () => {
    const look = (t: (typeof THEMES)[number]) => [t.colors.canvas, t.colors.sidebar, t.colors.editor, t.colors.accent].join();
    expect(new Set(THEMES.map(look)).size).toBe(THEMES.length);
    // Every light theme has its own surface colours, not just its own accent.
    const lights = THEMES.filter((t) => t.mode === 'light');
    expect(new Set(lights.map((t) => `${t.colors.canvas}|${t.colors.editor}`)).size).toBe(lights.length);
  });

  it('offers a good range of light and dark themes', () => {
    expect(THEMES.filter((t) => t.mode === 'light').length).toBeGreaterThanOrEqual(10);
    expect(THEMES.filter((t) => t.mode === 'dark').length).toBeGreaterThanOrEqual(10);
  });

  it('light themes have a light editor and dark themes a dark editor', () => {
    for (const t of THEMES) {
      const lum = luminance(t.colors.editor);
      expect(t.mode === 'light' ? lum > 0.5 : lum < 0.2, t.name).toBe(true);
    }
  });
});
