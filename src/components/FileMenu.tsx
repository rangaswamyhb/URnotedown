import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Download,
  FileDown,
  FileText,
  FolderOpen,
  MoreVertical,
  Upload,
} from 'lucide-react';
import { useApp } from '../store';
import { formatDate } from '../utils';

export function FileMenu() {
  const [open, setOpen] = useState(false);
  const [showRecents, setShowRecents] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    vaultName,
    recents,
    selectedNote,
    openLocalDirectory,
    importFiles,
    exportCurrentNote,
    exportAllNotes,
    selectNote,
    clearRecents,
  } = useApp();

  useEffect(() => {
    if (!open && !showRecents) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setShowRecents(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setShowRecents(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, showRecents]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void importFiles(e.target.files);
      e.target.value = '';
    }
    setOpen(false);
  };

  return (
    <div className="file-menu-container" ref={ref}>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".md,.markdown,.txt"
        style={{ display: 'none' }}
        onChange={handleFileInput}
      />
      <button
        className={`icon-btn${open || showRecents ? ' active' : ''}`}
        title="Vault & File options"
        aria-label="Vault and file options"
        aria-haspopup="menu"
        aria-expanded={open || showRecents}
        onClick={() => {
          setShowRecents(false);
          setOpen((o) => !o);
        }}
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div className="file-menu dropdown-menu" role="menu">
          <div className="menu-header">
            <span className="menu-vault-label">Vault: {vaultName}</span>
          </div>

          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void openLocalDirectory();
            }}
          >
            <FolderOpen size={15} />
            <span>Open Folder...</span>
          </button>

          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setShowRecents(true);
            }}
          >
            <Clock size={15} />
            <span>Recent Notes ({recents.length})</span>
          </button>

          <div className="menu-divider" />

          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              fileInputRef.current?.click();
            }}
          >
            <Upload size={15} />
            <span>Import Markdown...</span>
          </button>

          <button
            className={`menu-item${!selectedNote ? ' disabled' : ''}`}
            role="menuitem"
            disabled={!selectedNote}
            onClick={() => {
              setOpen(false);
              exportCurrentNote();
            }}
          >
            <Download size={15} />
            <span>Export Note (.md)</span>
          </button>

          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              exportAllNotes();
            }}
          >
            <FileDown size={15} />
            <span>Export All Notes (Backup)</span>
          </button>
        </div>
      )}

      {showRecents && (
        <div className="recents-menu dropdown-menu" role="menu">
          <div className="menu-header between">
            <span className="menu-group-title">Recent Notes</span>
            {recents.length > 0 && (
              <button
                className="clear-recents-btn"
                title="Clear recents"
                onClick={() => clearRecents()}
              >
                Clear
              </button>
            )}
          </div>
          {recents.length === 0 ? (
            <div className="empty-recents">No recent notes</div>
          ) : (
            <div className="recents-list">
              {recents.map((item) => (
                <button
                  key={item.path}
                  className={`menu-item recent-item${selectedNote === item.path ? ' active' : ''}`}
                  role="menuitem"
                  onClick={() => {
                    setShowRecents(false);
                    void selectNote(item.path);
                  }}
                >
                  <FileText size={14} className="recent-icon" />
                  <div className="recent-meta">
                    <span className="recent-title">{item.title}</span>
                    <span className="recent-time">{formatDate(item.time)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
