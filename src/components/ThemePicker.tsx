import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { useApp } from '../store';
import { THEMES, type ThemeDef } from '../themes';

function Swatch({ t }: { t: ThemeDef }) {
  return (
    <span
      className="swatch"
      style={{
        background: `linear-gradient(90deg, ${t.colors.canvas} 0 22%, ${t.colors.sidebar} 22% 48%, ${t.colors.editor} 48%)`,
        borderColor: t.colors.border,
      }}
      aria-hidden="true"
    >
      <i style={{ background: t.colors.accent }} />
      <i style={{ background: t.colors.text }} />
    </span>
  );
}

/** Palette button in the activity bar that opens the theme menu. */
export function ThemePicker() {
  const theme = useApp((s) => s.theme);
  const setTheme = useApp((s) => s.setTheme);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const group = (title: string, mode: ThemeDef['mode']) => (
    <div role="group" aria-label={title}>
      <div className="theme-group-title">{title}</div>
      {THEMES.filter((t) => t.mode === mode).map((t) => (
        <button
          key={t.id}
          role="menuitemradio"
          aria-checked={t.id === theme}
          className={`theme-item${t.id === theme ? ' active' : ''}`}
          onClick={() => setTheme(t.id)}
        >
          <Swatch t={t} />
          <span className="theme-name">{t.name}</span>
          {t.id === theme && <Check size={14} />}
        </button>
      ))}
    </div>
  );

  return (
    <div className="theme-picker" ref={ref}>
      <button
        className="activity-btn"
        title="Change theme"
        aria-label="Change theme"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Palette size={22} strokeWidth={1.5} />
      </button>
      {open && (
        <div className="theme-menu" role="menu" aria-label="Themes">
          {group('Light', 'light')}
          {group('Dark', 'dark')}
        </div>
      )}
    </div>
  );
}
