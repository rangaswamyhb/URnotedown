import { useEffect, type CSSProperties } from 'react';
import { X } from 'lucide-react';
import { useApp } from './store';
import { ActivityBar } from './components/ActivityBar';
import { Sidebar } from './components/Sidebar';
import { NoteList } from './components/NoteList';
import { Editor } from './components/Editor';
import { Outline } from './components/Outline';
import { Resizer } from './components/Resizer';
import { StatusBar } from './components/StatusBar';

export default function App() {
  const ready = useApp((s) => s.ready);
  const panes = useApp((s) => s.panes);
  const widths = useApp((s) => s.widths);
  const error = useApp((s) => s.error);

  useEffect(() => {
    void useApp.getState().init();
  }, []);

  return (
    <div className="app">
      <div
        className="workbench"
        style={{ '--w-folders': `${widths.folders}px`, '--w-notes': `${widths.notes}px`, '--w-outline': `${widths.outline}px` } as CSSProperties}
      >
        <ActivityBar />
        {ready ? (
          <>
            {panes.folders && (
              <>
                <Sidebar />
                <Resizer pane="folders" grow={1} />
              </>
            )}
            {panes.notes && (
              <>
                <NoteList />
                <Resizer pane="notes" grow={1} />
              </>
            )}
            <Editor />
            {panes.outline && (
              <>
                <Resizer pane="outline" grow={-1} />
                <Outline />
              </>
            )}
          </>
        ) : (
          <div className="loading">Loading…</div>
        )}
      </div>
      <StatusBar />
      {error && (
        <div className="toast" role="alert">
          <span>{error}</span>
          <button aria-label="Dismiss" onClick={() => useApp.getState().clearError()}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
