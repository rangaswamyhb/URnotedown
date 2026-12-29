import { describe, expect, it } from 'vitest';
import { useApp, visibleNotes } from './store';
import type { VaultEntry } from './vault/types';

describe('visibleNotes sorting', () => {
  const entries: VaultEntry[] = [
    { path: 'Banana.md', kind: 'note', modified: 100 },
    { path: 'Apple.md', kind: 'note', modified: 300 },
    { path: 'cherry.md', kind: 'note', modified: 200 },
    { path: 'Work', kind: 'folder', modified: 50 },
    { path: 'Work/Task.md', kind: 'note', modified: 400 },
  ];

  it('sorts by date-desc by default (newest first)', () => {
    const notes = visibleNotes({ entries, contents: {}, selectedFolder: null, query: '', sortBy: 'date-desc' });
    expect(notes.map((n) => n.path)).toEqual(['Work/Task.md', 'Apple.md', 'cherry.md', 'Banana.md']);
  });

  it('sorts by date-asc (oldest first)', () => {
    const notes = visibleNotes({ entries, contents: {}, selectedFolder: null, query: '', sortBy: 'date-asc' });
    expect(notes.map((n) => n.path)).toEqual(['Banana.md', 'cherry.md', 'Apple.md', 'Work/Task.md']);
  });

  it('sorts by title-asc (alphabetical A-Z)', () => {
    const notes = visibleNotes({ entries, contents: {}, selectedFolder: null, query: '', sortBy: 'title-asc' });
    expect(notes.map((n) => n.path)).toEqual(['Apple.md', 'Banana.md', 'cherry.md', 'Work/Task.md']);
  });

  it('sorts by title-desc (alphabetical Z-A)', () => {
    const notes = visibleNotes({ entries, contents: {}, selectedFolder: null, query: '', sortBy: 'title-desc' });
    expect(notes.map((n) => n.path)).toEqual(['Work/Task.md', 'cherry.md', 'Banana.md', 'Apple.md']);
  });

  it('filters by selected folder and sorts results', () => {
    const notes = visibleNotes({ entries, contents: {}, selectedFolder: '', query: '', sortBy: 'title-asc' });
    expect(notes.map((n) => n.path)).toEqual(['Apple.md', 'Banana.md', 'cherry.md']);
  });

  it('manages recents and vault name', () => {
    const state = useApp.getState();
    state.setVaultName('Projects');
    expect(useApp.getState().vaultName).toBe('Projects');

    state.addRecent('Apple.md');
    expect(useApp.getState().recents.length).toBeGreaterThanOrEqual(1);
    expect(useApp.getState().recents[0].title).toBe('Apple');

    state.clearRecents();
    expect(useApp.getState().recents).toEqual([]);
  });
});
