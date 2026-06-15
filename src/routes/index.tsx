import { createFileRoute, Link } from "@tanstack/react-router";
import { LandingNav } from "../components/brut/nav";
import { BlinkUnderscore, CrossPanel, LiveDot, SectionMarker, SquareButton } from "../components/brut/primitives";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "InternHunt — Functional. Automated. Unapologetic." },
      { name: "description", content: "Four agents — Scout, Analyzer, Tailor, Tracker — automate the entire internship hunt. Stop wasting 10–20 hours a week on applications." },
      { property: "og:title", content: "InternHunt — Multi-Agent Internship Automation" },
      { property: "og:description", content: "Four agents handle scouting, scoring, tailoring, and tracking. You just review and ship." },
    ],
  }),
  component: Landing,
});

const AGENTS = [
  { num: "01", glyph: "◈", name: "SCOUT", desc: "Searches Internshala, LinkedIn, AngelList, Wellfound, and company boards in parallel. Deduplicates by domain + role.", io: "IN: user_profile → OUT: scout-output:{sessionId}" },
  { num: "02", glyph: "◉", name: "ANALYZER", desc: "Scores every posting against your skills, stipend floor, location, and historical signal. Returns top matches with reasons.", io: "IN: scout-output:{sessionId} → OUT: analyzer-output:{sessionId}" },
  { num: "03", glyph: "◧", name: "TAILOR", desc: "Generates a resume summary + cover letter per role using Featherless AI. Falls back to Claude if upstream fails.", io: "IN: selected_jobs → OUT: tailor-output:{sessionId}" },
  { num: "04", glyph: "▦", name: "TRACKER", desc: "Pipelines every application into the Kanban. Schedules follow-up reminders and surfaces stale threads.", io: "IN: tailor-output:{sessionId} → OUT: tracker-state" },
];

function Landing() {
  return (
    <div className="min-h-screen">
      <LandingNav />

      {/* HERO */}
      <section className="grid min-h-[88vh] grid-cols-1 lg:grid-cols-[56fr_44fr]">
        <div className="flex flex-col justify-center border-b border-[var(--border-default)] px-6 py-12 lg:border-b-0 lg:border-r lg:px-12">
          <SectionMarker>/00 INIT_SEQUENCE</SectionMarker>
          <h1 className="mt-8 font-display text-[56px] leading-[0.95] tracking-[-0.03em] text-[var(--text-primary)] uppercase md:text-[72px]">
            <div>INTERN</div>
            <div><BlinkUnderscore>HUNT</BlinkUnderscore></div>
          </h1>
          <div className="mt-6 font-mono text-[12px] uppercase tracking-wider text-[var(--accent)]">
            FUNCTIONAL. AUTOMATED. UNAPOLOGETIC.
          </div>
          <p className="mt-6 max-w-[520px] font-sans text-[15px] leading-relaxed text-[var(--text-secondary)]">
            Students waste 10–20 hours a week scrolling job boards, rewriting resumes, and chasing follow-ups. InternHunt deploys four agents — Scout, Analyzer, Tailor, Tracker — that handle the entire pipeline. You review, you ship.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/onboard"><SquareButton>START HUNTING ↗</SquareButton></Link>
            <SquareButton variant="outline">VIEW ARCHITECTURE ↗</SquareButton>
          </div>
          <div className="mt-10 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            &gt; POWERED BY BAND SDK + FEATHERLESS AI + CLAUDE
          </div>
        </div>

        {/* AGENT_STATUS panel */}
        <div className="flex items-center justify-center p-6 lg:p-12">
          <CrossPanel className="w-full max-w-[440px] p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">AGENT_STATUS</span>
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase text-[var(--green)]">
                <LiveDot /> LIVE
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {AGENTS.map((a) => (
                <div key={a.name} className="flex items-center justify-between font-mono text-[12px]">
                  <span className="text-[var(--accent)]">
                    [<BlinkUnderscore>{a.name}</BlinkUnderscore>]
                  </span>
                  <span className="flex-1 mx-3 border-t border-dashed border-[var(--border-default)]" />
                  <span className="text-[var(--text-muted)]">STANDBY</span>
                </div>
              ))}
            </div>
            <div className="mt-6 border-t border-[var(--border-default)] pt-3 font-mono text-[11px] uppercase text-[var(--text-secondary)]">
              &gt; AWAITING HUNT TRIGGER<span className="blink-cursor">_</span>
            </div>
          </CrossPanel>
        </div>
      </section>

      {/* /01 FOUR AGENTS */}
      <section className="border-t border-[var(--border-default)] px-6 py-16 lg:px-12">
        <SectionMarker>/01 FOUR AGENTS. ONE MISSION.</SectionMarker>
        <h2 className="mt-4 font-display text-[32px] uppercase tracking-[-0.03em] text-[var(--text-primary)]">
          ONE PIPELINE. END TO END.
        </h2>
        <div className="mt-10 grid grid-cols-1 border border-[var(--border-default)] md:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((a, i) => (
            <div key={a.name} className={`relative bg-[var(--bg-card)] p-6 ${i < 3 ? "md:border-r border-[var(--border-default)]" : ""} ${i < 2 ? "md:border-b lg:border-b-0" : ""} ${i < AGENTS.length - 1 ? "border-b lg:border-b-0" : ""}`}>
              <div className="absolute right-4 top-4 font-mono text-[48px] leading-none text-[var(--text-muted)] opacity-20 select-none">{a.num}</div>
              <div className="font-mono text-[28px] text-[var(--accent)]">{a.glyph}</div>
              <div className="mt-4 font-mono text-[13px] uppercase tracking-wider text-[var(--accent)]">
                <BlinkUnderscore>{a.name}</BlinkUnderscore>
              </div>
              <p className="mt-3 font-sans text-[13px] leading-relaxed text-[var(--text-secondary)]">{a.desc}</p>
              <div className="mt-6 border-t border-[var(--border-default)] pt-3 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] break-words">
                {a.io}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* /02 STATS STRIP */}
      <section className="bg-[var(--text-primary)] text-[var(--bg-primary)]">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {[
            { v: "10-20 HRS", c: "WEEKLY SAVED PER USER" },
            { v: "4 AGENTS", c: "WORKING IN PARALLEL" },
            { v: "100%", c: "TRANSPARENT EVENT LOG" },
          ].map((s, i) => (
            <div key={s.v} className={`px-8 py-12 ${i < 2 ? "md:border-r border-[var(--bg-primary)]/20" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}>
              <div className="font-display text-[40px] leading-none uppercase tracking-[-0.03em]">{s.v}</div>
              <div className="mt-3 font-mono text-[11px] uppercase tracking-wider opacity-60">{s.c}</div>
            </div>
          ))}
        </div>
      </section>

      {/* /03 HOW IT WORKS */}
      <section className="border-t border-[var(--border-default)] px-6 py-16 lg:px-12">
        <SectionMarker>/03 HOW IT WORKS.</SectionMarker>
        <h2 className="mt-4 font-display text-[32px] uppercase tracking-[-0.03em] text-[var(--text-primary)]">FOUR STEPS. ZERO BUSYWORK.</h2>
        <div className="mt-12 relative grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="absolute top-[14px] left-[5%] right-[5%] hidden h-px bg-[var(--border-default)] md:block" />
          {[
            { n: "01", t: "DEFINE PROFILE", d: "Skills, roles, location, stipend floor." },
            { n: "02", t: "START HUNT", d: "Agents fan out across job boards." },
            { n: "03", t: "REVIEW & TAILOR", d: "Pick winners. Auto-generate resume + cover." },
            { n: "04", t: "TRACK & FOLLOW UP", d: "Kanban + follow-up reminders." },
          ].map((s, i) => (
            <div key={s.n} className="relative bg-[var(--bg-primary)] pt-0">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-card)] font-mono text-[11px]">{s.n}</span>
                {i < 3 && <span className="font-mono text-[14px] text-[var(--text-muted)]">→</span>}
              </div>
              <div className="font-mono text-[13px] uppercase tracking-wider text-[var(--text-primary)]">{s.t}</div>
              <p className="mt-2 font-sans text-[13px] text-[var(--text-secondary)]">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[var(--border-default)] px-6 py-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
            <span>◆ <BlinkUnderscore>INTERNHUNT</BlinkUnderscore></span>
            <span className="text-[var(--text-muted)]">/ HACKATHON BUILD 2026</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="text-[var(--text-secondary)]">SYS.STATUS: OPERATIONAL</span>
            <span className="inline-block h-2 w-2 rounded-full pulse-dot" style={{ background: "var(--signal)" }} />
          </div>
        </div>
      </footer>
      <div className="bg-[var(--text-primary)] px-6 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--bg-primary)] lg:px-12">
        &gt; ACCESS GRANTED<span className="blink-cursor">_</span> &nbsp;/&nbsp; NODE: INTERNHUNT_01 &nbsp;/&nbsp; SCN: 0007 &nbsp;/&nbsp; UTC+0
      </div>
    </div>
  );
}
