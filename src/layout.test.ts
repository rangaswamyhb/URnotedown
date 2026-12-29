import { describe, expect, it } from 'vitest';
import { DEFAULT_WIDTHS, MAX_WIDTH, MIN_WIDTH, parseWidths, resolveDrag } from './layout';

describe('resolveDrag', () => {
  it('hides the pane when dragged (almost) fully closed', () => {
    expect(resolveDrag(0).hide).toBe(true);
    expect(resolveDrag(99).hide).toBe(true);
  });
  it('snaps small widths up to the minimum', () => {
    expect(resolveDrag(100)).toEqual({ hide: false, width: MIN_WIDTH });
    expect(resolveDrag(120)).toEqual({ hide: false, width: MIN_WIDTH });
  });
  it('keeps widths in range and caps huge ones', () => {
    expect(resolveDrag(300)).toEqual({ hide: false, width: 300 });
    expect(resolveDrag(5000)).toEqual({ hide: false, width: MAX_WIDTH });
  });
});

describe('parseWidths', () => {
  it('falls back to defaults for missing or corrupt data', () => {
    expect(parseWidths(null)).toEqual(DEFAULT_WIDTHS);
    expect(parseWidths('not json')).toEqual(DEFAULT_WIDTHS);
    expect(parseWidths('{"folders":"wide","notes":null}')).toEqual(DEFAULT_WIDTHS);
  });
  it('reads valid widths and clamps them', () => {
    expect(parseWidths('{"folders":320,"notes":9999,"outline":5}')).toEqual({ folders: 320, notes: MAX_WIDTH, outline: MIN_WIDTH });
  });
});
