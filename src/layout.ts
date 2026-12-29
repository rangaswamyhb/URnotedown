export type ResizablePane = 'folders' | 'notes' | 'outline';
export type PaneWidths = Record<ResizablePane, number>;

export const DEFAULT_WIDTHS: PaneWidths = { folders: 240, notes: 300, outline: 240 };
export const MIN_WIDTH = 160;
export const MAX_WIDTH = 560;
/** Dragging a pane narrower than this hides it when the mouse is released. */
export const HIDE_BELOW = 100;

/** Turn the width a drag ended on into "hide it" or a width within the allowed range. */
export function resolveDrag(raw: number): { hide: boolean; width: number } {
  if (raw < HIDE_BELOW) return { hide: true, width: 0 };
  return { hide: false, width: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(raw))) };
}

/** Parse saved widths, ignoring anything that is not a sane number. */
export function parseWidths(json: string | null): PaneWidths {
  const widths = { ...DEFAULT_WIDTHS };
  try {
    const saved = JSON.parse(json ?? '{}') as Partial<Record<ResizablePane, unknown>>;
    for (const pane of Object.keys(widths) as ResizablePane[]) {
      const w = saved[pane];
      if (typeof w === 'number' && Number.isFinite(w)) widths[pane] = resolveDrag(Math.max(w, HIDE_BELOW)).width;
    }
  } catch {
    /* corrupt value: use the defaults */
  }
  return widths;
}
