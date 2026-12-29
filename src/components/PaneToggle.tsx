import type { LucideIcon } from 'lucide-react';
import { useApp, type PaneName } from '../store';

/** Small icon button that hides / shows one pane. */
export function PaneToggle({ pane, label, Icon }: { pane: PaneName; label: string; Icon: LucideIcon }) {
  const visible = useApp((s) => s.panes[pane]);
  const togglePane = useApp((s) => s.togglePane);
  const action = `${visible ? 'Hide' : 'Show'} ${label}`;
  return (
    <button
      className={`icon-btn pane-toggle${visible ? ' on' : ''}`}
      title={action}
      aria-label={action}
      aria-pressed={visible}
      onClick={() => togglePane(pane)}
    >
      <Icon size={16} />
    </button>
  );
}
