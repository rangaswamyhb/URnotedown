import { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Check, Search, SquarePen, X } from 'lucide-react';
import { useApp, visibleNotes, type SortOption } from '../store';
import { baseName, noteTitle, parentOf } from '../vault/paths';
import { formatDate, previewOf } from '../utils';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'date-desc', label: 'Date Edited (Newest First)' },
  { id: 'date-asc', label: 'Date Edited (Oldest First)' },
  { id: 'title-asc', label: 'Title (A to Z)' },
  { id: 'title-desc', label: 'Title (Z to A)' },
];

/** Middle column, like the Apple Notes note list. */
export function NoteList() {
  const state = useApp();
  const { selectedFolder, selectedNote, query, contents, sortBy } = state;
  const { selectNote, setQuery, createNote, setSortBy } = useApp.getState();
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!sortRef.current?.contains(e.target as Node)) setSortOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [sortOpen]);

  const notes = visibleNotes(state);
  const heading = query.trim() ? 'Search results' : selectedFolder === null ? 'All Notes' : baseName(selectedFolder);
  const showFolder = query.trim() !== '' || selectedFolder === null;

  return (
    <section className="note-list" aria-label="Notes">
      <div className="pane-header">
        <div className="list-heading">
          <h2>{heading}</h2>
          <span>{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
        </div>
        <div className="bar-group">
          <div className="sort-picker" ref={sortRef}>
            <button
              className={`icon-btn${sortOpen ? ' active' : ''}`}
              title="Sort notes"
              aria-label="Sort notes"
              aria-haspopup="menu"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((o) => !o)}
            >
              <ArrowUpDown size={17} />
            </button>
            {sortOpen && (
              <div className="sort-menu" role="menu" aria-label="Sort options">
                <div className="sort-group-title">Sort by</div>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    role="menuitemradio"
                    aria-checked={sortBy === opt.id}
                    className={`sort-item${sortBy === opt.id ? ' active' : ''}`}
                    onClick={() => {
                      setSortBy(opt.id);
                      setSortOpen(false);
                    }}
                  >
                    <span className="sort-name">{opt.label}</span>
                    {sortBy === opt.id && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="icon-btn compose" title="New note" aria-label="New note" onClick={() => void createNote()}>
            <SquarePen size={18} />
          </button>
        </div>
      </div>
      <div className="search-box">
        <Search size={14} />
        <input
          id="note-search"
          type="search"
          placeholder="Search"
          value={query}
          maxLength={200}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button className="clear" aria-label="Clear search" onClick={() => setQuery('')}>
            <X size={14} />
          </button>
        )}
      </div>
      <ul className="notes" role="listbox">
        {notes.map((n, i) => {
          const folder = parentOf(n.path);
          return (
            <li
              key={n.path}
              role="option"
              aria-selected={selectedNote === n.path}
              className={`note-item${selectedNote === n.path ? ' selected' : ''}`}
              style={{ '--i': Math.min(i, 10) } as React.CSSProperties}
              onClick={() => void selectNote(n.path)}
            >
              <div className="note-title">{noteTitle(n.path)}</div>
              <div className="note-meta">
                <span className="note-date">{formatDate(n.modified)}</span>
                <span className="note-preview">{previewOf(contents[n.path] ?? '')}</span>
              </div>
              {showFolder && <div className="note-folder">{folder || 'Notes'}</div>}
            </li>
          );
        })}
        {notes.length === 0 && <li className="empty-list">{query ? 'No results' : 'No notes'}</li>}
      </ul>
    </section>
  );
}
