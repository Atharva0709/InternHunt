import { Link, useRouterState } from "@tanstack/react-router";
import { BlinkUnderscore, LiveClock, SquareButton, ThemeToggle } from "./primitives";

const DASH_LINKS = [
  { to: "/dashboard/hunt", label: "HUNT" },
  { to: "/dashboard/jobs", label: "JOBS" },
  { to: "/dashboard/tailor", label: "TAILOR" },
  { to: "/dashboard/tracker", label: "TRACKER" },
] as const;

export function TopNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <header className="sticky top-0 z-40 flex h-[52px] items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-primary)] px-5">
      <Link to="/" className="font-mono text-[13px] font-medium tracking-wider text-[var(--text-primary)]">
        ◆ <BlinkUnderscore>INTERNHUNT</BlinkUnderscore>
      </Link>
      <nav className="hidden items-center gap-0 md:flex">
        {DASH_LINKS.map((l, i) => {
          const active = pathname === l.to;
          return (
            <div key={l.to} className="flex items-center">
              {i > 0 && <span className="px-2 font-mono text-[11px] text-[var(--text-muted)]">/</span>}
              <Link
                to={l.to}
                className={`relative px-2 py-1 font-sans text-[12px] font-medium uppercase tracking-wider transition-colors duration-150 ${
                  active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {l.label}
                {active && <span className="absolute -bottom-[14px] left-0 right-0 h-[2px] bg-[var(--accent)]" />}
              </Link>
            </div>
          );
        })}
      </nav>
      <div className="flex items-center gap-4">
        <LiveClock />
        <ThemeToggle />
        <Link to="/dashboard/hunt">
          <SquareButton>START HUNT ↗</SquareButton>
        </Link>
      </div>
    </header>
  );
}

const LANDING_LINKS = [
  { label: "WORK" },
  { label: "SERVICES" },
  { label: "ABOUT" },
  { label: "LABS" },
  { label: "CONTACT" },
] as const;

export function LandingNav() {
  return (
    <header className="flex h-[52px] items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-primary)] px-5">
      <Link to="/" className="font-mono text-[13px] font-medium tracking-wider text-[var(--text-primary)]">
        ◆ <BlinkUnderscore>INTERNHUNT</BlinkUnderscore>
      </Link>
      <nav className="hidden items-center gap-0 md:flex">
        {LANDING_LINKS.map((l, i) => (
          <div key={l.label} className="flex items-center">
            {i > 0 && <span className="px-2 font-mono text-[11px] text-[var(--text-muted)]">/</span>}
            <span className="cursor-default px-2 py-1 font-sans text-[12px] font-medium uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150">
              {l.label}
            </span>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-4">
        <LiveClock />
        <ThemeToggle />
        <Link to="/onboard">
          <SquareButton>START A PROJECT ↗</SquareButton>
        </Link>
      </div>
    </header>
  );
}
