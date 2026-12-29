import { useMemo } from 'react';
import { PanelRightClose } from 'lucide-react';
import { useApp } from '../store';
import { parseHeadings } from '../utils';

/** Right panel: the headings of the open note. Click one to jump to it. */
export function Outline() {
  const selectedNote = useApp((s) => s.selectedNote);
  const markdown = useApp((s) => (s.selectedNote ? s.contents[s.selectedNote] ?? '' : ''));
  const togglePane = useApp((s) => s.togglePane);
  const headings = useMemo(() => parseHeadings(markdown), [markdown]);
  const minLevel = Math.min(...headings.map((h) => h.level));

  const jumpTo = (index: number) => {
    const targets = document.querySelectorAll('.editor-host .ProseMirror :is(h1, h2, h3, h4, h5, h6)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targets[index]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <aside className="outline" aria-label="Outline">
      <div className="pane-header">
        <span className="pane-title">Outline</span>
        <button className="icon-btn" title="Hide outline" aria-label="Hide outline" onClick={() => togglePane('outline')}>
          <PanelRightClose size={16} />
        </button>
      </div>
      <ul className="outline-list">
        {headings.map((h, i) => (
          <li key={`${i}-${h.text}`}>
            <button
              className={`outline-item depth-${Math.min(h.level - minLevel, 3)}`}
              style={{ paddingLeft: 12 + (h.level - minLevel) * 14 }}
              title={h.text}
              onClick={() => jumpTo(i)}
            >
              {h.text}
            </button>
          </li>
        ))}
        {headings.length === 0 && (
          <li className="outline-empty">{selectedNote ? 'No headings in this note' : 'No note selected'}</li>
        )}
      </ul>
    </aside>
  );
}
