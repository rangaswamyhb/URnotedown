import type { Vault, VaultEntry } from './types';
import {
  baseName,
  joinPath,
  noteTitle,
  parentOf,
  sanitizeName,
  toNoteFileName,
  uniqueName,
} from './paths';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface Stored {
  kind: 'folder' | 'note';
  content: string;
  modified: number;
}

/** In-memory vault, optionally persisted to a key-value store (localStorage in the browser). */
export class MemoryVault implements Vault {
  private items = new Map<string, Stored>();

  constructor(
    private storage?: KeyValueStorage,
    private storageKey = 'urnotedown:vault:v1',
  ) {
    const raw = storage?.getItem(storageKey);
    if (raw) {
      try {
        const data = JSON.parse(raw) as Record<string, Stored>;
        this.items = new Map(Object.entries(data));
      } catch {
        this.items = new Map();
      }
    }
  }

  get isEmpty(): boolean {
    return this.items.size === 0;
  }

  async list(): Promise<VaultEntry[]> {
    return Array.from(this.items, ([path, s]) => ({ path, kind: s.kind, modified: s.modified }));
  }

  async read(path: string): Promise<string> {
    return this.getNote(path).content;
  }

  async write(path: string, content: string): Promise<void> {
    const note = this.getNote(path);
    note.content = content;
    note.modified = Date.now();
    this.persist();
  }

  async createNote(folder: string, title = 'Untitled'): Promise<string> {
    this.assertFolder(folder);
    const file = uniqueName(
      sanitizeName(title) || 'Untitled',
      this.childNames(folder),
      '.md',
    );
    const path = joinPath(folder, file);
    this.items.set(path, { kind: 'note', content: '', modified: Date.now() });
    this.persist();
    return path;
  }

  async createFolder(parent: string, name: string): Promise<string> {
    this.assertFolder(parent);
    const clean = sanitizeName(name);
    if (!clean) throw new Error('Folder name is empty');
    const path = joinPath(parent, uniqueName(clean, this.childNames(parent)));
    this.items.set(path, { kind: 'folder', content: '', modified: Date.now() });
    this.persist();
    return path;
  }

  async rename(path: string, newName: string): Promise<string> {
    const item = this.items.get(path);
    if (!item) throw new Error(`Not found: ${path}`);
    const fileName = item.kind === 'note' ? toNoteFileName(newName) : sanitizeName(newName);
    if (!fileName || fileName === '.md') throw new Error('Name is empty');

    const parent = parentOf(path);
    const target = joinPath(parent, fileName);
    if (target === path) return path;
    const sameNameDifferentCase = target.toLowerCase() === path.toLowerCase();
    if (!sameNameDifferentCase && this.hasCaseInsensitive(target)) {
      throw new Error(`"${noteTitle(fileName)}" already exists`);
    }

    // Move the item and, for folders, everything below it.
    const prefix = `${path}/`;
    const moves: [string, string][] = [[path, target]];
    for (const key of this.items.keys()) {
      if (key.startsWith(prefix)) moves.push([key, target + key.slice(path.length)]);
    }
    const moved = moves.map(([from, to]) => [to, this.items.get(from)!] as const);
    for (const [from] of moves) this.items.delete(from);
    for (const [to, value] of moved) this.items.set(to, value);
    this.persist();
    return target;
  }

  async remove(path: string): Promise<void> {
    if (!this.items.has(path)) throw new Error(`Not found: ${path}`);
    const prefix = `${path}/`;
    for (const key of Array.from(this.items.keys())) {
      if (key === path || key.startsWith(prefix)) this.items.delete(key);
    }
    this.persist();
  }

  private getNote(path: string): Stored {
    const item = this.items.get(path);
    if (!item || item.kind !== 'note') throw new Error(`Note not found: ${path}`);
    return item;
  }

  private assertFolder(path: string): void {
    if (path !== '' && this.items.get(path)?.kind !== 'folder') {
      throw new Error(`Folder not found: ${path}`);
    }
  }

  private childNames(folder: string): string[] {
    const names: string[] = [];
    for (const key of this.items.keys()) {
      if (parentOf(key) === folder) names.push(baseName(key));
    }
    return names;
  }

  private hasCaseInsensitive(path: string): boolean {
    const lower = path.toLowerCase();
    for (const key of this.items.keys()) if (key.toLowerCase() === lower) return true;
    return false;
  }

  private persist(): void {
    this.storage?.setItem(this.storageKey, JSON.stringify(Object.fromEntries(this.items)));
  }
}
