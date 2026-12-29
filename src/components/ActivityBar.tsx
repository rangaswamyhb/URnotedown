import { Search } from 'lucide-react';
import { useApp } from '../store';
import { ThemePicker } from './ThemePicker';

/** Thin icon strip on the far left. */
export function ActivityBar() {
  const notesVisible = useApp((s) => s.panes.notes);
  const togglePane = useApp((s) => s.togglePane);

  return (
    <nav className="activity-bar" aria-label="Activity bar">
      <div className="activity-group">
        <button
          className="activity-btn"
          title="Search notes"
          aria-label="Search notes"
          onClick={() => {
            if (!notesVisible) togglePane('notes');
            setTimeout(() => document.getElementById('note-search')?.focus(), 0);
          }}
        >
          <Search size={24} strokeWidth={1.5} />
        </button>
      </div>
      <div className="activity-group">
        <ThemePicker />
      </div>
    </nav>
  );
}
