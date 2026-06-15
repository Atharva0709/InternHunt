import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BlinkUnderscore, SquareButton, SquareTextarea, StatusBadge } from "../components/brut/primitives";
import { SEED_JOBS, useStore } from "../lib/store";

export const Route = createFileRoute("/dashboard/tailor")({
  head: () => ({ meta: [{ title: "Tailor — InternHunt" }] }),
  component: Tailor,
});

type ItemState = "QUEUED" | "PROCESSING" | "GENERATED";
interface Item {
  jobId: string;
  state: ItemState;
  resume: string;
  cover: string;
  source: "FEATHERLESS_AI" | "CLAUDE";
}

const stockResume = (company: string, role: string) =>
  `Final-year CS undergrad with 2 internships shipping production React + Node stacks. Strong fit for ${company}'s ${role}: shipped a payments-adjacent side project (8k MAU), comfortable in TypeScript-first codebases, and have led one open-source effort with 400+ stars. Looking for a role with weekly ship cadence and direct ownership.`;

const stockCover = (company: string, role: string) =>
  `Dear ${company} team,\n\nI'm applying for the ${role} role because your engineering culture optimizes for ship speed without sacrificing rigor — exactly the environment I've been searching for. Over the past 18 months I've built and shipped two products on a React/Node stack, both of which forced me to learn observability, on-call hygiene, and how to write code that other engineers won't dread modifying.\n\nWhat I'd bring: a high bias for action, comfort with ambiguity, and a habit of writing things down. What I'd hope to learn: how a team at your scale balances velocity against the long tail of edge cases.\n\nWould love to talk.\n\n— Aarav`;

function Tailor() {
  const { tailorQueue } = useStore();
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!tailorQueue.length) { setItems([]); return; }
    const initial: Item[] = tailorQueue.map((id) => {
      const job = SEED_JOBS.find((j) => j.id === id)!;
      return { jobId: id, state: "PROCESSING", resume: stockResume(job.company, job.role), cover: stockCover(job.company, job.role), source: "FEATHERLESS_AI" };
    });
    setItems(initial);
    if (initial[0]) setOpen(initial[0].jobId);
    // Simulate generation completing item by item
    initial.forEach((it, i) => {
      setTimeout(() => {
        setItems((xs) => xs.map((x) => x.jobId === it.jobId ? { ...x, state: "GENERATED" } : x));
      }, 1500 + i * 900);
    });
  }, [tailorQueue]);

  if (tailorQueue.length === 0) {
    return (
      <div className="flex min-h-[calc(100vh-52px)] flex-col items-center justify-center px-6 text-center">
        <div className="font-mono text-[14px] text-[var(--text-muted)]">&gt; NO JOBS QUEUED<span className="blink-cursor">_</span></div>
        <p className="mt-4 max-w-[420px] font-sans text-[13px] text-[var(--text-secondary)]">
          Pick at least one job from the Jobs page to deploy the Tailor agent. It'll generate a resume summary and cover letter per role using Featherless AI.
        </p>
        <Link to="/dashboard/jobs" className="mt-6"><SquareButton>GO TO JOBS ↗</SquareButton></Link>
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-default)] pb-4">
        <div>
          <div className="font-display text-[24px] uppercase tracking-[-0.03em]"><BlinkUnderscore>TAILOR</BlinkUnderscore></div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
            MODEL: FEATHERLESS_AI / FALLBACK: CLAUDE / STATUS:{" "}
            <StatusBadge kind="READY" />
          </div>
        </div>
        <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          SESSION sess_a3f2 / QUEUE {String(items.length).padStart(2, "0")}
        </div>
      </div>

      <div className="mt-6 border border-[var(--border-default)] bg-[var(--bg-card)]">
        {items.map((it, i) => {
          const job = SEED_JOBS.find((j) => j.id === it.jobId)!;
          const expanded = open === it.jobId;
          return (
            <div key={it.jobId} className="border-b border-[var(--border-default)] last:border-b-0">
              <button
                onClick={() => setOpen(expanded ? null : it.jobId)}
                className="grid w-full grid-cols-[40px_140px_1fr_auto_28px] items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-[var(--bg-secondary)]/60"
              >
                <span className="font-mono text-[12px] text-[var(--text-muted)]">[{String(i + 1).padStart(2, "0")}]</span>
                <span className="truncate font-sans text-[14px] font-semibold">{job.company}</span>
                <span className="truncate font-sans text-[13px] text-[var(--text-secondary)]">{job.role}</span>
                <StatusBadge kind={it.state} label={it.state === "GENERATED" ? "GENERATED ✓" : it.state === "PROCESSING" ? "PROCESSING..." : "QUEUED"} />
                <span className="font-mono text-[12px] text-[var(--text-muted)]">{expanded ? "▾" : "▸"}</span>
              </button>
              {expanded && (
                <div className="relative border-t border-[var(--border-default)] p-4">
                  {it.state === "PROCESSING" && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--bg-card)]/70">
                      <div className="pulse-text font-mono text-[12px] uppercase tracking-wider text-[var(--amber)]">&gt; TAILOR_AGENT PROCESSING...</div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <Panel
                      title="RESUME_SUMMARY /"
                      processing={it.state === "PROCESSING"}
                      value={it.resume}
                      height="160px"
                      onChange={(v) => setItems((xs) => xs.map((x) => x.jobId === it.jobId ? { ...x, resume: v } : x))}
                    />
                    <Panel
                      title="COVER_LETTER /"
                      processing={it.state === "PROCESSING"}
                      value={it.cover}
                      height="240px"
                      onChange={(v) => setItems((xs) => xs.map((x) => x.jobId === it.jobId ? { ...x, cover: v } : x))}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-default)] pt-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      GENERATED BY {it.source}{it.source === "CLAUDE" ? " (FALLBACK)" : ""}
                    </div>
                    <SquareButton variant="outline">DOWNLOAD_PDF ↗</SquareButton>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Panel({ title, value, onChange, height, processing }: { title: string; value: string; onChange: (v: string) => void; height: string; processing: boolean }) {
  return (
    <div className="border border-[var(--border-default)] p-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">{title}</div>
        <span className="rounded-[3px] border border-[var(--border-default)] px-1.5 py-[1px] font-mono text-[9px] uppercase text-[var(--text-muted)]">EDITABLE</span>
      </div>
      {processing ? (
        <div className="space-y-2" style={{ height }}>
          <div className="shimmer h-3 w-full" />
          <div className="shimmer h-3 w-[92%]" />
          <div className="shimmer h-3 w-[78%]" />
          <div className="shimmer h-3 w-[88%]" />
          <div className="shimmer h-3 w-[60%]" />
        </div>
      ) : (
        <>
          <SquareTextarea value={value} onChange={(e) => onChange(e.target.value)} style={{ height }} />
          <div className="mt-1 text-right font-mono text-[10px] text-[var(--text-muted)]">{value.length} CHARS</div>
        </>
      )}
    </div>
  );
}
