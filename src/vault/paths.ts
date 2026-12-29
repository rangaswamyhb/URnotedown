export const NOTE_EXT = '.md';

const INVALID_CHARS = /[\\/:*?"<>|\u0000-\u001f]/g;
const RESERVED_WINDOWS = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
const MAX_NAME_LENGTH = 100;

/** Makes a user-typed name safe as a file or folder name on Windows, macOS and Android. */
export function sanitizeName(name: string): string {
  let clean = name
    .replace(INVALID_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .replace(/\.+$/, '')
    .trim()
    .slice(0, MAX_NAME_LENGTH)
    .trim();
  if (RESERVED_WINDOWS.test(clean)) clean = `${clean}_`;
  return clean;
}

export function joinPath(...parts: string[]): string {
  return parts.filter(Boolean).join('/');
}

export function parentOf(path: string): string {
  const i = path.lastIndexOf('/');
  return i === -1 ? '' : path.slice(0, i);
}

export function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

/** "Work/Meeting notes.md" -> "Meeting notes" */
export function noteTitle(path: string): string {
  return baseName(path).replace(/\.md$/i, '');
}

export function toNoteFileName(title: string): string {
  return `${sanitizeName(title.replace(/\.md$/i, ''))}${NOTE_EXT}`;
}

/** Returns `base`, or `base 2`, `base 3`... so it does not clash (case-insensitive) with `taken`. */
export function uniqueName(base: string, taken: Iterable<string>, ext = ''): string {
  const used = new Set(Array.from(taken, (n) => n.toLowerCase()));
  let candidate = `${base}${ext}`;
  for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = `${base} ${n}${ext}`;
  return candidate;
}
