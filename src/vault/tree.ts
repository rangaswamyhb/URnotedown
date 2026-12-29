import type { VaultEntry } from './types';
import { baseName, parentOf } from './paths';

export interface FolderNode {
  path: string;
  name: string;
  children: FolderNode[];
}

/** Builds the folder hierarchy (folders only) sorted by name. */
export function buildFolderTree(entries: VaultEntry[]): FolderNode[] {
  const nodes = new Map<string, FolderNode>();
  for (const e of entries) {
    if (e.kind === 'folder') nodes.set(e.path, { path: e.path, name: baseName(e.path), children: [] });
  }
  const roots: FolderNode[] = [];
  for (const node of nodes.values()) {
    const parent = nodes.get(parentOf(node.path));
    (parent ? parent.children : roots).push(node);
  }
  const sort = (list: FolderNode[]) => {
    list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    list.forEach((n) => sort(n.children));
  };
  sort(roots);
  return roots;
}

/** Number of notes directly inside `folder`, or in the whole vault when `folder` is null. */
export function countNotes(entries: VaultEntry[], folder: string | null): number {
  return entries.filter(
    (e) => e.kind === 'note' && (folder === null || parentOf(e.path) === folder),
  ).length;
}
