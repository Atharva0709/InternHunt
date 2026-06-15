import { type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes, useEffect, useState } from "react";

export function BlinkUnderscore({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={className}>
      {children}
      <span className="blink-cursor">_</span>
    </span>
  );
}

export function SectionMarker({ children }: { children: ReactNode }) {
  return (
    <div className="font-mono text-[11px] tracking-wider text-[var(--accent)] uppercase">
      {children}
    </div>
  );
}

export function CrossPanel({
  children,
  className = "",
  showCrosses = true,
}: {
  children: ReactNode;
  className?: string;
  showCrosses?: boolean;
}) {
  return (
    <div className={`relative border border-[var(--border-default)] bg-[var(--bg-card)] ${className}`}>
      {showCrosses && (
        <>
          <span aria-hidden className="pointer-events-none absolute -top-[7px] -left-[7px] font-mono text-[14px] leading-none text-[var(--text-primary)] select-none">+</span>
          <span aria-hidden className="pointer-events-none absolute -top-[7px] -right-[7px] font-mono text-[14px] leading-none text-[var(--text-primary)] select-none">+</span>
          <span aria-hidden className="pointer-events-none absolute -bottom-[7px] -left-[7px] font-mono text-[14px] leading-none text-[var(--text-primary)] select-none">+</span>
          <span aria-hidden className="pointer-events-none absolute -bottom-[7px] -right-[7px] font-mono text-[14px] leading-none text-[var(--text-primary)] select-none">+</span>
        </>
      )}
      {children}
    </div>
  );
}

type StatusKind = "RUNNING" | "DONE" | "IDLE" | "ERROR" | "PROCESSING" | "READY" | "QUEUED" | "GENERATED" | "STANDBY" | "LIVE";

const STATUS_COLORS: Record<StatusKind, string> = {
  RUNNING: "var(--accent)",
  DONE: "var(--green)",
  IDLE: "var(--text-muted)",
  STANDBY: "var(--text-muted)",
  ERROR: "var(--red)",
  PROCESSING: "var(--amber)",
  READY: "var(--green)",
  QUEUED: "var(--text-muted)",
  GENERATED: "var(--green)",
  LIVE: "var(--green)",
};

export function StatusBadge({ kind, label, dot = false }: { kind: StatusKind; label?: string; dot?: boolean }) {
  const color = STATUS_COLORS[kind];
  return (
    <span
      className="inline-flex items-center gap-1.5 border px-1.5 py-[2px] font-mono text-[11px] uppercase tracking-wider"
      style={{ borderColor: color, color }}
    >
      [{label ?? kind}
      {dot && <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full" style={{ background: color }} />}
      ]
    </span>
  );
}

export function LiveDot({ color = "var(--green)", className = "" }: { color?: string; className?: string }) {
  return <span className={`pulse-dot inline-block h-2 w-2 rounded-full ${className}`} style={{ background: color }} />;
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "filled" | "outline" | "ghost";
}
export function SquareButton({ variant = "filled", className = "", children, ...p }: BtnProps) {
  const base = "inline-flex items-center justify-center gap-2 border px-4 py-2 font-mono text-[12px] uppercase tracking-wider transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed";
  const styles =
    variant === "filled"
      ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)] hover:bg-[var(--accent)] hover:border-[var(--accent)]"
      : variant === "outline"
      ? "bg-transparent text-[var(--text-primary)] border-[var(--border-strong)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)]"
      : "bg-transparent text-[var(--text-primary)] border-transparent hover:border-[var(--border-default)]";
  return (
    <button className={`${base} ${styles} ${className}`} {...p}>
      {children}
    </button>
  );
}

export function SquareInput({ className = "", ...p }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-2 font-sans text-[14px] text-[var(--text-primary)] outline-none transition-colors duration-150 focus:border-[var(--accent)] placeholder:text-[var(--text-muted)] ${className}`}
      {...p}
    />
  );
}

export function SquareTextarea({ className = "", ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full resize-none border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-2 font-sans text-[13px] leading-relaxed text-[var(--text-primary)] outline-none transition-colors duration-150 focus:border-[var(--accent)] ${className}`}
      {...p}
    />
  );
}

export function Chip({
  children,
  selected = false,
  onClick,
  className = "",
  size = "md",
}: {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const pad = size === "sm" ? "px-1.5 py-[1px] text-[10px]" : "px-2 py-1 text-[11px]";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[3px] border font-mono uppercase tracking-wider transition-colors duration-150 ${pad} ${
        selected
          ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
          : "bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function SquareCheckbox({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex h-4 w-4 items-center justify-center border transition-colors duration-150 ${
        checked ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "bg-transparent border-[var(--border-strong)]"
      }`}
      aria-checked={checked}
      role="checkbox"
    >
      {checked && <span className="font-mono text-[10px] leading-none">✓</span>}
    </button>
  );
}

export function LiveClock({ className = "" }: { className?: string }) {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    setT(fmt(new Date()));
    const id = setInterval(() => setT(fmt(new Date())), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className={`font-mono text-[11px] text-[var(--text-secondary)] uppercase tracking-wider ${className}`} suppressHydrationWarning>SYS.TIME {t ?? "--:--:--"}</span>;
}
function fmt(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    try { localStorage.setItem("internhunt:theme", next ? "dark" : "light"); } catch {}
  };
  return (
    <button
      onClick={toggle}
      className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
    >
      ◐ {dark ? "DARK" : "LIGHT"}
    </button>
  );
}
