import type { PointerEvent as ReactPointerEvent } from 'react';
import { useApp, type PaneName } from '../store';
import { MAX_WIDTH, resolveDrag } from '../layout';

/**
 * Drag handle between two panes. `grow` is +1 when dragging right makes the pane
 * before the handle wider, and -1 when dragging left makes the pane after the
 * handle wider. Dragging a pane (almost) fully closed hides it.
 *
 * While dragging we only touch a CSS variable, so React does not re-render on every move.
 */
export function Resizer({ pane, grow }: { pane: PaneName; grow: 1 | -1 }) {
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const handle = e.currentTarget;
    const bench = handle.parentElement;
    const paneEl = (grow === 1 ? handle.previousElementSibling : handle.nextElementSibling) as HTMLElement | null;
    if (!bench || !paneEl) return;

    const cssVar = `--w-${pane}`;
    const startX = e.clientX;
    const startWidth = paneEl.offsetWidth; // not getBoundingClientRect: the slide-in animation scales it
    let raw = startWidth;
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add('resizing');
    handle.classList.add('active');

    const move = (ev: PointerEvent) => {
      raw = Math.min(MAX_WIDTH, Math.max(0, startWidth + grow * (ev.clientX - startX)));
      bench.style.setProperty(cssVar, `${raw}px`);
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      document.body.classList.remove('resizing');
      handle.classList.remove('active');

      const { hide, width } = resolveDrag(raw);
      const state = useApp.getState();
      // Keep the CSS variable equal to what the store holds, so a hidden pane comes back at its old width.
      bench.style.setProperty(cssVar, `${hide ? state.widths[pane] : width}px`);
      if (hide) state.togglePane(pane);
      else state.setWidth(pane, width);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  };

  return <div className="resizer" role="separator" aria-orientation="vertical" aria-label={`Resize ${pane}`} onPointerDown={onPointerDown} />;
}
