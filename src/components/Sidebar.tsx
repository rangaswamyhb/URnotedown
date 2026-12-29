import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Folder, FolderOpen, FolderPlus, List, NotebookText, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../store';
import { buildFolderTree, countNotes, type FolderNode } from '../vault/tree';
import { PaneToggle } from './PaneToggle';
import { FileMenu } from './FileMenu';

function InlineInput({
  initial = '',
  placeholder,
  onSubmit,
  onCancel,
}: {
  initial?: string;
  placeholder?: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  const finish = (submit: boolean) => {
    if (done.current) return;
    done.current = true;
    const value = ref.current?.value.trim() ?? '';
    if (submit && value && value !== initial) onSubmit(value);
    else onCancel();
  };

  return (
    <input
      ref={ref}
      className="inline-input"
      defaultValue={initial}
      placeholder={placeholder}
      maxLength={100}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
      }}
      onBlur={() => finish(true)}
    />
  );
}

interface TreeProps {
  node: FolderNode;
  depth: number;
  creatingIn: string | null;
  setCreatingIn: (p: string | null) => void;
  renaming: string | null;
  setRenaming: (p: string | null) => void;
}

function FolderRow({ node, depth, creatingIn, setCreatingIn, renaming, setRenaming }: TreeProps) {
  const { selectedFolder, expanded, entries } = useApp();
  const { selectFolder, toggleExpanded, rename, remove, createFolder } = useApp.getState();
  const [confirming, setConfirming] = useState(false);
  const isOpen = !!expanded[node.path] || creatingIn === node.path;
  const hasChildren = node.children.length > 0;
  const selected = selectedFolder === node.path;
  const indent = { paddingLeft: 8 + depth * 14 };

  return (
    <>
      <div
        className={`tree-row${selected ? ' selected' : ''}`}
        style={indent}
        role="treeitem"
        aria-selected={selected}
        aria-expanded={hasChildren ? isOpen : undefined}
        onClick={() => {
          void selectFolder(node.path);
          if (hasChildren && !isOpen) toggleExpanded(node.path);
        }}
        onDoubleClick={() => setRenaming(node.path)}
        onMouseLeave={() => setConfirming(false)}
      >
        <button
          className="chevron"
          aria-label={isOpen ? 'Collapse' : 'Expand'}
          style={{ visibility: hasChildren ? 'visible' : 'hidden' }}
          onClick={(e) => {
            e.stopPropagation();
            toggleExpanded(node.path);
          }}
        >
          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        {isOpen && hasChildren ? <FolderOpen size={16} className="folder-icon" /> : <Folder size={16} className="folder-icon" />}
        {renaming === node.path ? (
          <InlineInput
            initial={node.name}
            onSubmit={(v) => {
              setRenaming(null);
              void rename(node.path, v);
            }}
            onCancel={() => setRenaming(null)}
          />
        ) : (
          <span className="tree-label">{node.name}</span>
        )}
        <span className="tree-actions">
          <button title="New subfolder" aria-label="New subfolder" onClick={(e) => { e.stopPropagation(); setCreatingIn(node.path); }}>
            <FolderPlus size={14} />
          </button>
          <button title="Rename" aria-label="Rename folder" onClick={(e) => { e.stopPropagation(); setRenaming(node.path); }}>
            <Pencil size={14} />
          </button>
          <button
            title={confirming ? 'Click again to delete folder and its notes' : 'Delete folder'}
            aria-label="Delete folder"
            className={confirming ? 'danger' : ''}
            onClick={(e) => {
              e.stopPropagation();
              if (confirming) void remove(node.path);
              else setConfirming(true);
            }}
          >
            <Trash2 size={14} />
          </button>
        </span>
        <span className="count">{countNotes(entries, node.path)}</span>
      </div>
      {isOpen && (
        <>
          {node.children.map((c) => (
            <FolderRow key={c.path} node={c} depth={depth + 1} creatingIn={creatingIn} setCreatingIn={setCreatingIn} renaming={renaming} setRenaming={setRenaming} />
          ))}
          {creatingIn === node.path && (
            <div className="tree-row" style={{ paddingLeft: 8 + (depth + 1) * 14 }}>
              <span className="chevron" />
              <Folder size={16} className="folder-icon" />
              <InlineInput
                placeholder="Folder name"
                onSubmit={(v) => { setCreatingIn(null); void createFolder(node.path, v); }}
                onCancel={() => setCreatingIn(null)}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}

/** Folder explorer, like VS Code's Explorer panel. "" = root. */
export function Sidebar() {
  const { entries, selectedFolder } = useApp();
  const { selectFolder, createFolder } = useApp.getState();
  const [creatingIn, setCreatingIn] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const tree = buildFolderTree(entries);

  return (
    <aside className="sidebar" aria-label="Folders">
      <div className="pane-header">
        <span className="pane-title">Folders</span>
        <div className="bar-group">
          <PaneToggle pane="notes" label="notes list" Icon={List} />
          <button className="icon-btn" title="New folder" aria-label="New folder" onClick={() => setCreatingIn('')}>
            <FolderPlus size={16} />
          </button>
          <FileMenu />
        </div>
      </div>
      <div className="tree" role="tree">
        <div
          className={`tree-row${selectedFolder === null ? ' selected' : ''}`}
          style={{ paddingLeft: 8 }}
          role="treeitem"
          aria-selected={selectedFolder === null}
          onClick={() => void selectFolder(null)}
        >
          <span className="chevron" />
          <NotebookText size={16} className="folder-icon" />
          <span className="tree-label">All Notes</span>
          <span className="count">{countNotes(entries, null)}</span>
        </div>
        {tree.map((n) => (
          <FolderRow key={n.path} node={n} depth={0} creatingIn={creatingIn} setCreatingIn={setCreatingIn} renaming={renaming} setRenaming={setRenaming} />
        ))}
        {creatingIn === '' && (
          <div className="tree-row" style={{ paddingLeft: 8 }}>
            <span className="chevron" />
            <Folder size={16} className="folder-icon" />
            <InlineInput
              placeholder="Folder name"
              onSubmit={(v) => { setCreatingIn(null); void createFolder('', v); }}
              onCancel={() => setCreatingIn(null)}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
