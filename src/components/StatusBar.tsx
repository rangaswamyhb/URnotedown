import { Check, CircleAlert, LoaderCircle, NotebookPen } from 'lucide-react';
import { useApp } from '../store';
import { wordCount } from '../utils';
import { themeById } from '../themes';

/** Status bar; takes its colors from the active theme. */
export function StatusBar() {
  const saveState = useApp((s) => s.saveState);
  const selectedNote = useApp((s) => s.selectedNote);
  const content = useApp((s) => (s.selectedNote ? s.contents[s.selectedNote] ?? '' : ''));
  const noteCount = useApp((s) => s.entries.filter((e) => e.kind === 'note').length);
  const themeName = useApp((s) => themeById(s.theme)?.name ?? '');
  const vaultName = useApp((s) => s.vaultName);

  return (
    <footer className="status-bar">
      <div className="status-left">
        <span className="status-remote" title={`Active vault: ${vaultName}`}>
          <NotebookPen size={13} /> URnotedown · {vaultName}
        </span>
        <span>{noteCount} notes</span>
      </div>
      <div className="status-right">
        {selectedNote && <span>{wordCount(content)} words</span>}
        <span>Markdown</span>
        <span>{themeName}</span>
        <span className="status-save" role="status">
          {saveState === 'saving' && <><LoaderCircle size={13} className="spin" /> Saving…</>}
          {saveState === 'saved' && <><Check size={13} /> Saved</>}
          {saveState === 'error' && <><CircleAlert size={13} /> Save failed</>}
        </span>
      </div>
    </footer>
  );
}
