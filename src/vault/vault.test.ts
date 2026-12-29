import { describe, expect, it } from 'vitest';
import { MemoryVault, type KeyValueStorage } from './memoryVault';
import { buildFolderTree, countNotes } from './tree';
import { noteTitle, parentOf, sanitizeName, toNoteFileName, uniqueName } from './paths';

class FakeStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

describe('paths', () => {
  it('sanitizes names that are unsafe on Windows/macOS/Android', () => {
    expect(sanitizeName('  a/b:c*?"<>|  ')).toBe('a b c');
    expect(sanitizeName('...hidden..')).toBe('hidden');
    expect(sanitizeName('CON')).toBe('CON_');
    expect(sanitizeName('x'.repeat(300))).toHaveLength(100);
    expect(sanitizeName('தமிழ் 笔记 😀')).toBe('தமிழ் 笔记 😀');
  });

  it('builds note file names and titles', () => {
    expect(toNoteFileName('Plan.md')).toBe('Plan.md');
    expect(toNoteFileName('Plan')).toBe('Plan.md');
    expect(noteTitle('Work/Plan.md')).toBe('Plan');
    expect(parentOf('Work/Plan.md')).toBe('Work');
    expect(parentOf('Plan.md')).toBe('');
  });

  it('makes names unique, ignoring case', () => {
    expect(uniqueName('Untitled', ['untitled.md'], '.md')).toBe('Untitled 2.md');
    expect(uniqueName('Untitled', [], '.md')).toBe('Untitled.md');
  });
});

describe('MemoryVault', () => {
  it('creates, writes and reads notes (markdown round-trip is lossless)', async () => {
    const v = new MemoryVault();
    const path = await v.createNote('', 'Hello');
    expect(path).toBe('Hello.md');
    const md = '# Title\n\n- [x] done\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```ts\nconst x = 1;\n```\n';
    await v.write(path, md);
    expect(await v.read(path)).toBe(md);
  });

  it('keeps folder structure equal to path structure', async () => {
    const v = new MemoryVault();
    const f = await v.createFolder('', 'Work');
    const sub = await v.createFolder(f, 'Q1');
    const note = await v.createNote(sub, 'Plan');
    expect(note).toBe('Work/Q1/Plan.md');
    const entries = await v.list();
    expect(entries.map((e) => e.path).sort()).toEqual(['Work', 'Work/Q1', 'Work/Q1/Plan.md']);
  });

  it('gives unique names to duplicates', async () => {
    const v = new MemoryVault();
    expect(await v.createNote('', 'Untitled')).toBe('Untitled.md');
    expect(await v.createNote('', 'Untitled')).toBe('Untitled 2.md');
    expect(await v.createFolder('', 'A')).toBe('A');
    expect(await v.createFolder('', 'a')).toBe('a 2');
  });

  it('renames folders and moves their children', async () => {
    const v = new MemoryVault();
    const f = await v.createFolder('', 'Old');
    const n = await v.createNote(f, 'Note');
    await v.write(n, 'body');
    const renamed = await v.rename(f, 'New');
    expect(renamed).toBe('New');
    expect(await v.read('New/Note.md')).toBe('body');
    await expect(v.read('Old/Note.md')).rejects.toThrow();
  });

  it('refuses to rename onto an existing name, but allows a case-only change', async () => {
    const v = new MemoryVault();
    await v.createNote('', 'A');
    const b = await v.createNote('', 'B');
    await expect(v.rename(b, 'a')).rejects.toThrow(/already exists/);
    expect(await v.rename(b, 'b')).toBe('b.md');
  });

  it('removes a folder with everything inside', async () => {
    const v = new MemoryVault();
    const f = await v.createFolder('', 'Gone');
    await v.createNote(f, 'x');
    await v.createNote('', 'keep');
    await v.remove(f);
    expect((await v.list()).map((e) => e.path)).toEqual(['keep.md']);
  });

  it('rejects notes in missing folders and empty names', async () => {
    const v = new MemoryVault();
    await expect(v.createNote('Nope', 'x')).rejects.toThrow();
    await expect(v.createFolder('', '   ')).rejects.toThrow();
  });

  it('persists to storage and reloads', async () => {
    const storage = new FakeStorage();
    const a = new MemoryVault(storage);
    const p = await a.createNote('', 'Saved');
    await a.write(p, 'persist me');
    const b = new MemoryVault(storage);
    expect(await b.read('Saved.md')).toBe('persist me');
  });

  it('survives corrupted storage', () => {
    const storage = new FakeStorage();
    storage.setItem('urnotedown:vault:v1', '{not json');
    expect(new MemoryVault(storage).isEmpty).toBe(true);
  });
});

describe('tree', () => {
  it('builds a sorted folder tree and counts notes', async () => {
    const v = new MemoryVault();
    await v.createFolder('', 'b');
    const a = await v.createFolder('', 'A');
    await v.createFolder(a, 'child');
    await v.createNote(a, 'n1');
    await v.createNote('', 'root');
    const entries = await v.list();
    const tree = buildFolderTree(entries);
    expect(tree.map((n) => n.name)).toEqual(['A', 'b']);
    expect(tree[0].children.map((n) => n.name)).toEqual(['child']);
    expect(countNotes(entries, null)).toBe(2);
    expect(countNotes(entries, 'A')).toBe(1);
  });
});
