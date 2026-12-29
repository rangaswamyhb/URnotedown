import { create } from 'zustand';
import type { Vault, VaultEntry } from './vault/types';
import { MemoryVault } from './vault/memoryVault';
import { seedVault } from './vault/seed';
import { noteTitle, parentOf } from './vault/paths';
import { DEFAULT_DARK, DEFAULT_LIGHT, applyTheme, themeById } from './themes';
import { parseWidths, type PaneWidths } from './layout';

/** Id of one of the themes in themes.ts. */
export type ThemeId = string;
export type SaveState = 'saved' | 'saving' | 'error';

const SAVE_DELAY_MS = 500;
const THEME_KEY = 'urnotedown:theme';
const PANES_KEY = 'urnotedown:panes';
const WIDTHS_KEY = 'urnotedown:widths';
const SORT_KEY = 'urnotedown:sort';
const VAULT_NAME_KEY = 'urnotedown:vaultName';
const RECENTS_KEY = 'urnotedown:recents';

export type SortOption = 'date-desc' | 'date-asc' | 'title-asc' | 'title-desc';

export interface RecentItem {
  path: string;
  title: string;
  time: number;
}

export type PaneName = 'folders' | 'notes' | 'outline';
export type Panes = Record<PaneName, boolean>;

function initialPanes(): Panes {
  const defaults: Panes = { folders: true, notes: true, outline: true };
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(PANES_KEY) : null;
    const saved = JSON.parse(raw ?? '{}') as Partial<Panes>;
    return {
      folders: saved.folders ?? defaults.folders,
      notes: saved.notes ?? defaults.notes,
      outline: saved.outline ?? defaults.outline,
    };
  } catch {
    return defaults;
  }
}

function initialTheme(): ThemeId {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(THEME_KEY) : null;
  // Older versions stored just 'light' or 'dark'.
  if (saved === 'light') return DEFAULT_LIGHT;
  if (saved === 'dark') return DEFAULT_DARK;
  if (saved && themeById(saved)) return saved as ThemeId;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return DEFAULT_DARK;
  return DEFAULT_LIGHT;
}

function initialSort(): SortOption {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(SORT_KEY) : null;
  if (saved === 'date-desc' || saved === 'date-asc' || saved === 'title-asc' || saved === 'title-desc') {
    return saved;
  }
  return 'date-desc';
}

function initialVaultName(): string {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(VAULT_NAME_KEY) : null;
  return saved || 'Main Vault';
}

function initialRecents(): RecentItem[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(RECENTS_KEY) : null;
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Replace the `from` path prefix of `path` with `to` (used when a folder or note is renamed). */
function movePath(path: string | null, from: string, to: string): string | null {
  if (path === null) return null;
  if (path === from) return to;
  return path.startsWith(`${from}/`) ? to + path.slice(from.length) : path;
}

interface AppState {
  vault: Vault;
  ready: boolean;
  entries: VaultEntry[];
  /** Markdown of every note, keyed by path. Used for the editor, previews and search. */
  contents: Record<string, string>;
  /** null = "All Notes". */
  selectedFolder: string | null;
  selectedNote: string | null;
  expanded: Record<string, boolean>;
  query: string;
  sortBy: SortOption;
  vaultName: string;
  recents: RecentItem[];
  theme: ThemeId;
  /** Which panes are visible. */
  panes: Panes;
  /** Width in px of each resizable pane (remembered while a pane is hidden). */
  widths: PaneWidths;
  saveState: SaveState;
  error: string | null;

  init: () => Promise<void>;
  togglePane: (pane: PaneName) => void;
  setWidth: (pane: PaneName, width: number) => void;
  selectFolder: (path: string | null) => Promise<void>;
  selectNote: (path: string | null) => Promise<void>;
  toggleExpanded: (path: string) => void;
  setQuery: (q: string) => void;
  setSortBy: (sort: SortOption) => void;
  setTheme: (id: ThemeId) => void;
  updateContent: (path: string, markdown: string) => void;
  createNote: () => Promise<void>;
  createFolder: (parent: string, name: string) => Promise<void>;
  rename: (path: string, newName: string) => Promise<void>;
  remove: (path: string) => Promise<void>;
  setVaultName: (name: string) => void;
  addRecent: (path: string) => void;
  clearRecents: () => void;
  importFiles: (files: FileList | File[]) => Promise<void>;
  exportCurrentNote: () => void;
  exportAllNotes: () => void;
  openLocalDirectory: () => Promise<void>;
  flush: () => Promise<void>;
  clearError: () => void;
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let pending: { path: string; markdown: string } | null = null;

/**
 * The editor reports changes with a small delay. This lets `flush()` ask the live editor
 * for edits that have not been reported yet, so nothing typed is lost on rename/switch/delete.
 * Returns null when the editor has no unreported changes.
 */
let editorSnapshot: (() => { path: string; markdown: string } | null) | null = null;
export function setEditorSnapshot(fn: (() => { path: string; markdown: string } | null) | null): void {
  editorSnapshot = fn;
}

export const useApp = create<AppState>((set, get) => {
  const vault = new MemoryVault(typeof localStorage !== 'undefined' ? localStorage : undefined);
  const theme = initialTheme();
  if (typeof document !== 'undefined') {
    const t = themeById(theme);
    if (t) applyTheme(t);
  }

  async function reload(): Promise<void> {
    const entries = await get().vault.list();
    const notes = entries.filter((e) => e.kind === 'note');
    const texts = await Promise.all(notes.map((n) => get().vault.read(n.path)));
    const contents: Record<string, string> = {};
    notes.forEach((n, i) => (contents[n.path] = texts[i]));
    set({ entries, contents });
  }

  async function run(action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Something went wrong' });
    }
  }

  return {
    vault,
    ready: false,
    entries: [],
    contents: {},
    selectedFolder: null,
    selectedNote: null,
    expanded: {},
    query: '',
    sortBy: initialSort(),
    vaultName: initialVaultName(),
    recents: initialRecents(),
    theme,
    panes: initialPanes(),
    widths: parseWidths(typeof localStorage !== 'undefined' ? localStorage.getItem(WIDTHS_KEY) : null),
    saveState: 'saved',
    error: null,

    togglePane: (pane) => {
      const panes = { ...get().panes, [pane]: !get().panes[pane] };
      localStorage.setItem(PANES_KEY, JSON.stringify(panes));
      set({ panes });
    },

    setWidth: (pane, width) => {
      const widths = { ...get().widths, [pane]: width };
      localStorage.setItem(WIDTHS_KEY, JSON.stringify(widths));
      set({ widths });
    },

    init: () =>
      run(async () => {
        let first: string | null = null;
        if (vault.isEmpty) first = await seedVault(vault);
        await reload();
        set({ ready: true, selectedNote: first });
      }),

    selectFolder: async (path) => {
      await get().flush();
      // Picking a folder means "show me its notes": bring the notes list back if it was hidden.
      if (!get().panes.notes) get().togglePane('notes');
      set({ selectedFolder: path, query: '' });
    },

    selectNote: async (path) => {
      await get().flush();
      set({ selectedNote: path });
      if (path) {
        get().addRecent(path);
      }
    },

    setVaultName: (vaultName) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(VAULT_NAME_KEY, vaultName);
      }
      set({ vaultName });
    },

    addRecent: (path) => {
      const title = noteTitle(path);
      const now = Date.now();
      const current = get().recents.filter((r) => r.path !== path);
      const updated = [{ path, title, time: now }, ...current].slice(0, 15);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(RECENTS_KEY, JSON.stringify(updated));
      }
      set({ recents: updated });
    },

    clearRecents: () => {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(RECENTS_KEY);
      }
      set({ recents: [] });
    },

    importFiles: async (fileList) => {
      await get().flush();
      const { vault, selectedFolder } = get();
      const folder = selectedFolder ?? '';
      let firstImported: string | null = null;
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        const text = await file.text();
        const nameWithoutExt = file.name.replace(/\.(md|markdown|txt)$/i, '');
        const notePath = await vault.createNote(folder, nameWithoutExt || 'Imported Note');
        await vault.write(notePath, text);
        if (!firstImported) firstImported = notePath;
      }
      await reload();
      if (firstImported) {
        set({ selectedNote: firstImported });
        get().addRecent(firstImported);
      }
    },

    exportCurrentNote: () => {
      const { selectedNote, contents } = get();
      if (!selectedNote) return;
      const title = noteTitle(selectedNote);
      const content = contents[selectedNote] ?? '';
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },

    exportAllNotes: () => {
      const { entries, contents, vaultName } = get();
      const notes = entries.filter((e) => e.kind === 'note');
      const backup = {
        vaultName,
        exportedAt: new Date().toISOString(),
        notes: notes.map((n) => ({
          path: n.path,
          modified: n.modified,
          content: contents[n.path] ?? '',
        })),
      };
      const json = JSON.stringify(backup, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${vaultName.replace(/\s+/g, '_')}_backup.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },

    openLocalDirectory: async () => {
      try {
        if (typeof window !== 'undefined' && 'showDirectoryPicker' in window) {
          const dirHandle = await (window as any).showDirectoryPicker();
          await get().flush();
          const dirVaultName = dirHandle.name;
          const { vault } = get();

          async function scanDir(handle: any, parentPath: string) {
            for await (const entry of handle.values()) {
              if (entry.kind === 'file' && /\.(md|markdown|txt)$/i.test(entry.name)) {
                const file = await entry.getFile();
                const text = await file.text();
                const title = entry.name.replace(/\.(md|markdown|txt)$/i, '');
                const notePath = await vault.createNote(parentPath, title);
                await vault.write(notePath, text);
              } else if (entry.kind === 'directory' && !entry.name.startsWith('.')) {
                const folderPath = await vault.createFolder(parentPath, entry.name);
                await scanDir(entry, folderPath);
              }
            }
          }

          await scanDir(dirHandle, '');
          get().setVaultName(dirVaultName);
          await reload();
        } else if (typeof document !== 'undefined') {
          const input = document.createElement('input');
          input.type = 'file';
          (input as any).webkitdirectory = true;
          input.multiple = true;
          input.onchange = async () => {
            if (input.files && input.files.length > 0) {
              const files = input.files;
              const rootDirName = files[0].webkitRelativePath?.split('/')[0] || 'Imported Vault';
              const { vault } = get();
              for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (/\.(md|markdown|txt)$/i.test(file.name)) {
                  const rel = file.webkitRelativePath || file.name;
                  const parts = rel.split('/').filter(Boolean);
                  const folderParts = parts.slice(1, -1);
                  let folder = '';
                  for (const f of folderParts) {
                    folder = folder ? `${folder}/${f}` : f;
                    try { await vault.createFolder(parentOf(folder), f); } catch {}
                  }
                  const title = file.name.replace(/\.(md|markdown|txt)$/i, '');
                  const notePath = await vault.createNote(folder, title);
                  const text = await file.text();
                  await vault.write(notePath, text);
                }
              }
              get().setVaultName(rootDirName);
              await reload();
            }
          };
          input.click();
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          set({ error: err instanceof Error ? err.message : 'Could not open folder' });
        }
      }
    },

    toggleExpanded: (path) => set((s) => ({ expanded: { ...s.expanded, [path]: !s.expanded[path] } })),

    setQuery: (query) => set({ query }),

    setSortBy: (sortBy) => {
      localStorage.setItem(SORT_KEY, sortBy);
      set({ sortBy });
    },

    setTheme: (id) => {
      const def = themeById(id);
      if (!def) return;
      applyTheme(def);
      localStorage.setItem(THEME_KEY, id);
      set({ theme: id });
    },

    updateContent: (path, markdown) => {
      if (get().contents[path] === markdown) return;
      pending = { path, markdown };
      set((s) => ({ contents: { ...s.contents, [path]: markdown }, saveState: 'saving' }));
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => void get().flush(), SAVE_DELAY_MS);
    },

    flush: async () => {
      clearTimeout(saveTimer);
      const live = editorSnapshot?.();
      if (live) {
        pending = live;
        set((s) => ({ contents: { ...s.contents, [live.path]: live.markdown } }));
      }
      const job = pending;
      if (!job) return;
      pending = null;
      try {
        await get().vault.write(job.path, job.markdown);
        const now = Date.now();
        set((s) => ({
          entries: s.entries.map((e) => (e.path === job.path ? { ...e, modified: now } : e)),
          saveState: pending ? 'saving' : 'saved',
        }));
      } catch (e) {
        set({ saveState: 'error', error: e instanceof Error ? e.message : 'Could not save' });
      }
    },

    createNote: () =>
      run(async () => {
        await get().flush();
        const { selectedFolder, vault } = get();
        const folder = selectedFolder ?? '';
        const path = await vault.createNote(folder, 'Untitled');
        await reload();
        set({ selectedNote: path, query: '' });
      }),

    createFolder: (parent, name) =>
      run(async () => {
        const path = await get().vault.createFolder(parent, name);
        await reload();
        set((s) => ({
          expanded: parent ? { ...s.expanded, [parent]: true } : s.expanded,
          selectedFolder: path,
        }));
      }),

    rename: (path, newName) =>
      run(async () => {
        await get().flush();
        const to = await get().vault.rename(path, newName);
        await reload();
        set((s) => ({
          selectedFolder: movePath(s.selectedFolder, path, to),
          selectedNote: movePath(s.selectedNote, path, to),
        }));
      }),

    remove: (path) =>
      run(async () => {
        await get().flush();
        await get().vault.remove(path);
        await reload();
        set((s) => {
          const gone = (p: string | null) => p !== null && (p === path || p.startsWith(`${path}/`));
          return {
            selectedNote: gone(s.selectedNote) ? null : s.selectedNote,
            selectedFolder: gone(s.selectedFolder) ? parentOf(path) || null : s.selectedFolder,
          };
        });
      }),

    clearError: () => set({ error: null }),
  };
});

/** Notes shown in the middle column: search results, or the selected folder's notes. */
export function visibleNotes(s: Pick<AppState, 'entries' | 'contents' | 'selectedFolder' | 'query'> & { sortBy?: SortOption }): VaultEntry[] {
  const q = s.query.trim().toLowerCase();
  const notes = s.entries.filter((e) => {
    if (e.kind !== 'note') return false;
    if (q) return noteTitle(e.path).toLowerCase().includes(q) || (s.contents[e.path] ?? '').toLowerCase().includes(q);
    return s.selectedFolder === null || parentOf(e.path) === s.selectedFolder;
  });

  return notes.sort((a, b) => {
    const sortBy = s.sortBy ?? 'date-desc';
    switch (sortBy) {
      case 'date-asc':
        return a.modified - b.modified;
      case 'title-asc':
        return noteTitle(a.path).localeCompare(noteTitle(b.path), undefined, { sensitivity: 'base', numeric: true });
      case 'title-desc':
        return noteTitle(b.path).localeCompare(noteTitle(a.path), undefined, { sensitivity: 'base', numeric: true });
      case 'date-desc':
      default:
        return b.modified - a.modified;
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => void useApp.getState().flush());
}
