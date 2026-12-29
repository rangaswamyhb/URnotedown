export type EntryKind = 'folder' | 'note';

/** One item in the vault. `path` is relative to the vault root and always uses "/". */
export interface VaultEntry {
  path: string;
  kind: EntryKind;
  /** Last modified time (ms since epoch). */
  modified: number;
}

/**
 * Storage contract. A note is a `.md` file and a folder is a real directory,
 * so every implementation maps 1:1 to a directory structure.
 * Implementations: MemoryVault (browser demo); a Tauri file-system vault comes next.
 */
export interface Vault {
  /** Every folder and note, recursively, in no particular order. */
  list(): Promise<VaultEntry[]>;
  read(path: string): Promise<string>;
  write(path: string, content: string): Promise<void>;
  /** Creates an empty note in `folder` ('' = root). Returns its path. */
  createNote(folder: string, title?: string): Promise<string>;
  /** Creates a folder inside `parent` ('' = root). Returns its path. */
  createFolder(parent: string, name: string): Promise<string>;
  /** Renames a note or folder in place. Returns the new path. */
  rename(path: string, newName: string): Promise<string>;
  /** Deletes a note, or a folder with everything inside it. */
  remove(path: string): Promise<void>;
}
