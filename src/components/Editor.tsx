import { useEffect, useRef, useState } from 'react';
import { Crepe } from '@milkdown/crepe';
import { oneDark } from '@codemirror/theme-one-dark';
import { ChevronRight, Download, Eye, FileCode, PanelLeft, PanelRight, Trash2 } from 'lucide-react';
import '@milkdown/crepe/theme/common/style.css';
import '@milkdown/crepe/theme/frame.css';
import '@milkdown/crepe/theme/frame-dark.css';
import { setEditorSnapshot, useApp } from '../store';
import { themeById, type ThemeMode } from '../themes';
import { PaneToggle } from './PaneToggle';
import { noteTitle, parentOf } from '../vault/paths';
import { emojiOnLoad, emojiOnType } from '../emoji';

const crepeTheme = (mode: ThemeMode) => (mode === 'dark' ? 'frame-dark' : 'frame');
const useThemeMode = (): ThemeMode => useApp((s) => themeById(s.theme)?.mode ?? 'light');

/** WYSIWYG markdown editor: users only ever see the rendered result, never raw markdown. */
function MarkdownEditor({ path }: { path: string }) {
  const host = useRef<HTMLDivElement>(null);
  const crepeRef = useRef<Crepe | null>(null);
  const mode = useThemeMode();

  useEffect(() => {
    let disposed = false;
    const state = useApp.getState();
    const crepe = new Crepe({
      root: host.current,
      defaultValue: state.contents[path] ?? '',
      theme: crepeTheme(themeById(state.theme)?.mode ?? 'light'),
      features: { [Crepe.Feature.Latex]: false },
      featureConfigs: {
        [Crepe.Feature.Placeholder]: { text: 'Start writing…' },
        // Code blocks follow the light/dark mode of the app theme.
        [Crepe.Feature.CodeMirror]: { theme: (name?: string) => (name?.endsWith('dark') ? oneDark : []) },
      },
    });
    crepe.editor.use(emojiOnLoad).use(emojiOnType);
    // Markdown the store already knows about; anything different is an unreported edit.
    let reported: string | null = null;
    const snapshot = () => {
      if (reported === null) return null;
      const markdown = crepe.getMarkdown();
      if (markdown === reported) return null;
      reported = markdown;
      return { path, markdown };
    };
    crepe.on((l) =>
      l.markdownUpdated((_ctx, markdown) => {
        reported = markdown;
        useApp.getState().updateContent(path, markdown);
      }),
    );
    void crepe.create().then(() => {
      if (disposed) {
        void crepe.destroy();
        return;
      }
      crepeRef.current = crepe;
      reported = crepe.getMarkdown();
      setEditorSnapshot(snapshot);
    });
    return () => {
      disposed = true;
      setEditorSnapshot(null);
      if (crepeRef.current === crepe) crepeRef.current = null;
      void crepe.destroy().catch(() => undefined);
    };
  }, [path]);

  useEffect(() => {
    crepeRef.current?.setTheme(crepeTheme(mode));
  }, [mode]);

  return <div className="editor-host" ref={host} />;
}

/** The note's Markdown source as plain text. Edits go through the same autosave as the preview. */
function RawEditor({ path }: { path: string }) {
  const markdown = useApp((s) => s.contents[path] ?? '');
  return (
    <textarea
      className="raw-editor"
      aria-label="Raw Markdown"
      spellCheck={false}
      value={markdown}
      onChange={(e) => useApp.getState().updateContent(path, e.target.value)}
    />
  );
}

function TitleInput({ path }: { path: string }) {
  const rename = useApp((s) => s.rename);
  const title = noteTitle(path);
  const [draft, setDraft] = useState(title);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => setDraft(title), [title]);
  // A long title wraps onto more lines instead of being cut off: grow with the text.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [draft]);

  const commit = () => {
    const next = draft.trim();
    if (next && next !== title) void rename(path, next);
    else setDraft(title);
  };

  return (
    <textarea
      ref={box}
      rows={1}
      className="title-input"
      aria-label="Note title"
      value={draft}
      maxLength={100}
      spellCheck={false}
      onChange={(e) => setDraft(e.target.value.replace(/\n/g, ' '))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === 'Escape') {
          setDraft(title);
          e.currentTarget.blur();
        }
      }}
    />
  );
}

export function Editor() {
  const selectedNote = useApp((s) => s.selectedNote);
  const remove = useApp((s) => s.remove);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => setConfirming(false), [selectedNote]);
  // Every note opens in the rendered preview; raw Markdown is opt-in and not remembered.
  const [raw, setRaw] = useState(false);
  useEffect(() => setRaw(false), [selectedNote]);
  const toggleRaw = async () => {
    await useApp.getState().flush(); // pick up what is still being typed in the preview
    setRaw((r) => !r);
  };

  const crumbs = selectedNote ? parentOf(selectedNote).split('/').filter(Boolean) : [];

  return (
    <main className="editor">
      <div className="editor-bar">
        <div className="bar-group">
          <PaneToggle pane="folders" label="folders" Icon={PanelLeft} />
          {selectedNote && (
            <div className="breadcrumb">
              {crumbs.map((c, i) => (
                <span key={`${c}-${i}`}>
                  {c} <ChevronRight size={12} />
                </span>
              ))}
              <strong>{noteTitle(selectedNote)}.md</strong>
            </div>
          )}
        </div>
        <div className="bar-group">
          {selectedNote && (
            <button
              className={`icon-btn${raw ? ' raw-on' : ''}`}
              title={raw ? 'Back to preview' : 'Show raw Markdown'}
              aria-label={raw ? 'Show preview' : 'Show raw Markdown'}
              aria-pressed={raw}
              onClick={() => void toggleRaw()}
            >
              {raw ? <Eye size={16} /> : <FileCode size={16} />}
            </button>
          )}
          {selectedNote && (
            <button
              className="icon-btn"
              title="Export note (.md)"
              aria-label="Export note"
              onClick={() => useApp.getState().exportCurrentNote()}
            >
              <Download size={16} />
            </button>
          )}
          {selectedNote && (
            <button
              className={`icon-btn${confirming ? ' danger' : ''}`}
              title={confirming ? 'Click again to delete this note' : 'Delete note'}
              aria-label="Delete note"
              onMouseLeave={() => setConfirming(false)}
              onClick={() => {
                if (confirming) void remove(selectedNote);
                else setConfirming(true);
              }}
            >
              <Trash2 size={16} />
              {confirming && <span>Delete?</span>}
            </button>
          )}
          <PaneToggle pane="outline" label="outline" Icon={PanelRight} />
        </div>
      </div>
      {selectedNote ? (
        <div className="editor-scroll">
          <div className={`editor-page${raw ? ' raw' : ''}`} key={selectedNote}>
            <TitleInput path={selectedNote} />
            {raw ? <RawEditor path={selectedNote} /> : <MarkdownEditor key={selectedNote} path={selectedNote} />}
          </div>
        </div>
      ) : (
        <div className="editor-empty">
          <img className="brand-mark" src="/icon-192.png" alt="URnotedown" width={96} height={96} />
          <p>Select a note or create a new one</p>
        </div>
      )}
    </main>
  );
}
