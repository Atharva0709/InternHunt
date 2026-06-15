import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BlinkUnderscore, Chip, SquareButton, SquareCheckbox } from "../components/brut/primitives";
import { SEED_JOBS, scoreColor, useStore, type Job } from "../lib/store";

export const Route = createFileRoute("/dashboard/jobs")({
  head: () => ({ meta: [{ title: "Jobs — InternHunt" }] }),
  component: Jobs,
});

type Sort = "score" | "stipend" | "company";
type Filter = "ALL" | "REMOTE" | "20K";

function Jobs() {
  const navigate = useNavigate();
  const { selectedJobIds, toggleJob, setTailorQueue, clearSelection } = useStore();
  const [sort, setSort] = useState<Sort>("score");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [drawerJob, setDrawerJob] = useState<Job | null>(null);

  const jobs = useMemo(() => {
    let arr = [...SEED_JOBS];
    if (filter === "REMOTE") arr = arr.filter((j) => j.location === "Remote");
    if (filter === "20K") arr = arr.filter((j) => j.stipend >= 20000);
    arr.sort((a, b) => {
      if (sort === "score") return b.score - a.score;
      if (sort === "stipend") return b.stipend - a.stipend;
      return a.company.localeCompare(b.company);
    });
    return arr;
  }, [sort, filter]);

  const goTailor = () => {
    setTailorQueue(selectedJobIds);
    navigate({ to: "/dashboard/tailor" });
  };

  return (
    <div className="px-6 py-6 pb-24">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-default)] pb-4">
        <div>
          <div className="font-display text-[24px] uppercase tracking-[-0.03em]"><BlinkUnderscore>JOBS</BlinkUnderscore></div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">FOUND: {SEED_JOBS.length} JOBS / SESSION: sess_a3f2 / ANALYZED: 14:32:19</div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          {(["score", "stipend", "company"] as Sort[]).map((s) => (
            <button key={s} onClick={() => setSort(s)} className={`px-2 py-1 ${sort === s ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}>
              {sort === s ? `[${s.toUpperCase()} ▾]` : s.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Chip selected={filter === "ALL"} onClick={() => setFilter("ALL")}>ALL</Chip>
        <Chip selected={filter === "REMOTE"} onClick={() => setFilter("REMOTE")}>REMOTE</Chip>
        <Chip selected={filter === "20K"} onClick={() => setFilter("20K")}>&gt;₹20K</Chip>
      </div>

      {/* List */}
      <div className="mt-6 border border-[var(--border-default)] bg-[var(--bg-card)]">
        {jobs.map((j) => {
          const sel = selectedJobIds.includes(j.id);
          const col = scoreColor(j.score);
          const scoreVar = col === "green" ? "var(--green)" : col === "amber" ? "var(--amber)" : "var(--red)";
          return (
            <div
              key={j.id}
              className={`relative grid h-[56px] grid-cols-[28px_140px_1fr_auto_auto_auto_28px] items-center gap-3 border-b border-[var(--border-default)] px-4 transition-colors duration-150 ${
                sel ? "bg-[var(--bg-secondary)]" : "hover:bg-[var(--bg-secondary)]/60"
              }`}
            >
              {sel && <span className="absolute inset-y-0 left-0 w-[2px] bg-[var(--accent)]" />}
              <SquareCheckbox checked={sel} onChange={() => toggleJob(j.id)} />
              <div className="truncate font-sans text-[14px] font-semibold text-[var(--text-primary)]">{j.company}</div>
              <div className="flex items-center gap-2 min-w-0">
                <div className="truncate font-sans text-[13px] text-[var(--text-secondary)]">{j.role}</div>
                <div className="hidden lg:flex flex-shrink-0 gap-1">
                  {j.skills.slice(0, 3).map((s) => <Chip key={s} size="sm">{s}</Chip>)}
                </div>
              </div>
              <Chip size="sm">{j.location}</Chip>
              <div className="font-mono text-[12px] text-[var(--text-primary)] w-[80px] text-right">{j.stipendLabel}</div>
              <div
                className="border px-1.5 py-[2px] font-mono text-[11px] w-[42px] text-center"
                style={{ borderColor: scoreVar, color: scoreVar }}
              >
                [{j.score}]
              </div>
              <button onClick={() => setDrawerJob(j)} className="font-mono text-[14px] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors">↗</button>
            </div>
          );
        })}
        {jobs.length === 0 && (
          <div className="px-4 py-12 text-center font-mono text-[12px] text-[var(--text-muted)]">&gt; NO JOBS MATCH FILTER</div>
        )}
      </div>

      {/* Drawer */}
      {drawerJob && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setDrawerJob(null)} />
          <aside className="fixed right-0 top-0 z-50 flex h-screen w-full max-w-[400px] flex-col border-l border-[var(--border-default)] bg-[var(--bg-card)]">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] px-5 py-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">JOB_DETAIL</div>
              <button onClick={() => setDrawerJob(null)} className="font-mono text-[16px] text-[var(--text-secondary)]">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="font-display text-[22px] uppercase tracking-[-0.03em]">{drawerJob.company}</div>
              <div className="mt-1 font-sans text-[14px] text-[var(--text-secondary)]">{drawerJob.role}</div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[var(--border-default)] py-4 font-mono text-[12px]">
                <div><div className="text-[var(--text-muted)] text-[10px] uppercase">STIPEND</div><div>{drawerJob.stipendLabel}</div></div>
                <div><div className="text-[var(--text-muted)] text-[10px] uppercase">LOCATION</div><div>{drawerJob.location}</div></div>
                <div><div className="text-[var(--text-muted)] text-[10px] uppercase">MATCH</div><div style={{ color: `var(--${scoreColor(drawerJob.score)})` }}>[{drawerJob.score}]</div></div>
                <div><div className="text-[var(--text-muted)] text-[10px] uppercase">SOURCE</div><a href={drawerJob.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--accent)] underline">VIEW ↗</a></div>
              </div>
              <div className="mt-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">/MATCH_REASONS</div>
                <ul className="mt-2 space-y-1 font-sans text-[13px] text-[var(--text-secondary)]">
                  {drawerJob.matchReasons.map((r, i) => <li key={i}>→ {r}</li>)}
                </ul>
              </div>
              <div className="mt-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">/DESCRIPTION</div>
                <p className="mt-2 font-sans text-[13px] leading-relaxed text-[var(--text-secondary)]">{drawerJob.description}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-1">
                {drawerJob.skills.map((s) => <Chip key={s} size="sm">{s}</Chip>)}
              </div>
            </div>
            <div className="border-t border-[var(--border-default)] p-4">
              <SquareButton className="w-full" onClick={() => { if (!selectedJobIds.includes(drawerJob.id)) toggleJob(drawerJob.id); setDrawerJob(null); }}>
                ADD TO TAILOR ↗
              </SquareButton>
            </div>
          </aside>
        </>
      )}

      {/* Sticky select bar */}
      {selectedJobIds.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-[var(--border-default)] bg-[var(--bg-card)] px-6 py-3">
          <div className="font-mono text-[12px] uppercase tracking-wider text-[var(--text-primary)]">
            {String(selectedJobIds.length).padStart(2, "0")} JOBS SELECTED
          </div>
          <div className="flex gap-2">
            <SquareButton variant="outline" onClick={clearSelection}>CLEAR</SquareButton>
            <SquareButton onClick={goTailor}>TAILOR SELECTED ↗</SquareButton>
          </div>
        </div>
      )}
    </div>
  );
}
