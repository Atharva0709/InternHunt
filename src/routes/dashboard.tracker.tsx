import { createFileRoute } from "@tanstack/react-router";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import { useMemo, useState } from "react";
import { BlinkUnderscore, SquareButton, SquareInput } from "../components/brut/primitives";
import { useStore, type TrackerCard, type TrackerStatus } from "../lib/store";

export const Route = createFileRoute("/dashboard/tracker")({
  head: () => ({ meta: [{ title: "Tracker — InternHunt" }] }),
  component: Tracker,
});

const COLUMNS: { id: TrackerStatus; label: string; color: string }[] = [
  { id: "SAVED", label: "SAVED", color: "var(--text-muted)" },
  { id: "APPLIED", label: "APPLIED", color: "var(--accent)" },
  { id: "INTERVIEWING", label: "INTERVIEWING", color: "var(--blue)" },
  { id: "OFFER", label: "OFFER", color: "var(--green)" },
  { id: "REJECTED", label: "REJECTED", color: "var(--red)" },
];

function fmtDate(d: string) {
  if (d === "—") return "—";
  const dt = new Date(d);
  return `${String(dt.getDate()).padStart(2, "0")}.${String(dt.getMonth() + 1).padStart(2, "0")}`;
}
function isOverdue(d: string) {
  if (d === "—") return false;
  return new Date(d) < new Date(new Date().toISOString().slice(0, 10));
}

function Tracker() {
  const { tracker, moveCard, addCard } = useStore();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ company: "", role: "", status: "SAVED" as TrackerStatus });

  const byCol = useMemo(() => {
    const map = Object.fromEntries(COLUMNS.map((c) => [c.id, [] as TrackerCard[]])) as Record<TrackerStatus, TrackerCard[]>;
    tracker.forEach((c) => map[c.status].push(c));
    return map;
  }, [tracker]);

  const counts = {
    applied: byCol.APPLIED.length,
    interviewing: byCol.INTERVIEWING.length,
    offers: byCol.OFFER.length,
    rejected: byCol.REJECTED.length,
    followUpsDue: tracker.filter((c) => c.followUpDate !== "—" && isOverdue(c.followUpDate)).length,
  };

  const onDragEnd = (r: DropResult) => {
    if (!r.destination) return;
    moveCard(r.draggableId, r.destination.droppableId as TrackerStatus);
  };

  return (
    <div className="px-6 py-6">
      {/* Digest */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-l-[3px] border-l-[var(--accent)] border-y border-r border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 font-mono text-[11px] uppercase tracking-wider">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <Stat label="APPLIED" value={String(counts.applied).padStart(2, "0")} />
          <Stat label="INTERVIEWING" value={String(counts.interviewing).padStart(2, "0")} />
          <Stat label="OFFERS" value={String(counts.offers).padStart(2, "0")} />
          <Stat label="REJECTED" value={String(counts.rejected).padStart(2, "0")} />
          <Stat label="FOLLOW-UPS DUE" value={String(counts.followUpsDue).padStart(2, "0")} accent />
        </div>
        <div className="text-[var(--text-muted)]">LAST UPDATED 14:32</div>
      </div>

      {/* Header */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-default)] pb-4">
        <div>
          <div className="font-display text-[24px] uppercase tracking-[-0.03em]"><BlinkUnderscore>TRACKER</BlinkUnderscore></div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">SESSION sess_a3f2 / {tracker.length} APPLICATIONS</div>
        </div>
      </div>

      {/* Kanban */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="mt-6 grid grid-cols-1 border border-[var(--border-default)] md:grid-cols-5">
          {COLUMNS.map((col, i) => (
            <Droppable key={col.id} droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex min-h-[60vh] flex-col ${i < 4 ? "md:border-r border-[var(--border-default)]" : ""} ${snapshot.isDraggingOver ? "bg-[var(--accent)]/8" : ""}`}
                  style={snapshot.isDraggingOver ? { background: "color-mix(in oklab, var(--accent) 10%, transparent)" } : undefined}
                >
                  <div className="border-b border-[var(--border-default)] px-3 pb-2 pt-2" style={{ borderTop: `2px solid ${col.color}` }}>
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                      <span className="text-[var(--text-primary)]">{col.label}</span>
                      <span className="text-[var(--text-muted)]">[{String(byCol[col.id].length).padStart(2, "0")}]</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2 p-2">
                    {byCol[col.id].map((card, idx) => (
                      <Draggable key={card.id} draggableId={card.id} index={idx}>
                        {(p, s) => {
                          const overdue = isOverdue(card.followUpDate);
                          return (
                            <div
                              ref={p.innerRef}
                              {...p.draggableProps}
                              {...p.dragHandleProps}
                              className={`bg-[var(--bg-card)] border border-[var(--border-default)] transition-colors duration-150 ${
                                s.isDragging ? "border-dashed border-[var(--accent)]" : ""
                              } ${col.id === "OFFER" ? "border-l-2 border-l-[var(--green)]" : ""} ${col.id === "REJECTED" ? "opacity-60" : ""}`}
                            >
                              <div className="px-3 pt-2">
                                <div className="font-mono text-[12px] uppercase tracking-wider text-[var(--text-primary)]">
                                  <BlinkUnderscore>{card.company.toUpperCase()}</BlinkUnderscore>
                                </div>
                                <div className="mt-1 font-sans text-[13px] text-[var(--text-secondary)]">{card.role}</div>
                              </div>
                              <div className="mt-2 grid grid-cols-2 border-t border-[var(--border-default)] font-mono text-[10px] uppercase tracking-wider">
                                <div className="border-r border-[var(--border-default)] px-3 py-1.5">
                                  <div className="text-[var(--text-muted)] text-[9px]">APPLIED</div>
                                  <div className="text-[var(--text-primary)]">{fmtDate(card.appliedDate)}</div>
                                </div>
                                <div className={`px-3 py-1.5 ${overdue ? "bg-[var(--amber)]/15" : ""}`} style={overdue ? { background: "color-mix(in oklab, var(--amber) 18%, transparent)", color: "var(--amber)" } : undefined}>
                                  <div className="text-[9px] opacity-70">FOLLOW-UP {overdue && <span className="ml-1">[!]</span>}</div>
                                  <div>{fmtDate(card.followUpDate)}</div>
                                </div>
                              </div>
                            </div>
                          );
                        }}
                      </Draggable>
                    ))}
                    {byCol[col.id].length === 0 && (
                      <div className="flex h-full min-h-[120px] items-center justify-center font-mono text-[10px] uppercase text-[var(--text-muted)]">&gt; NO APPLICATIONS</div>
                    )}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* Add button */}
      <button
        onClick={() => setAdding(true)}
        className="fixed bottom-6 right-6 z-30 border border-[var(--border-strong)] bg-[var(--text-primary)] px-4 py-2.5 font-mono text-[12px] uppercase tracking-wider text-[var(--bg-primary)] transition-colors duration-150 hover:bg-[var(--accent)] hover:border-[var(--accent)]"
      >
        + ADD APPLICATION
      </button>

      {adding && (
        <div className="fixed bottom-6 right-6 z-40 w-[340px] border border-[var(--border-strong)] bg-[var(--bg-card)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="font-mono text-[12px] uppercase tracking-wider text-[var(--accent)]">/NEW_APPLICATION</div>
            <button onClick={() => setAdding(false)} className="font-mono text-[14px] text-[var(--text-muted)]">×</button>
          </div>
          <div className="space-y-3">
            <SquareInput placeholder="COMPANY" value={draft.company} onChange={(e) => setDraft({ ...draft, company: e.target.value })} />
            <SquareInput placeholder="ROLE" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
            <select
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value as TrackerStatus })}
              className="w-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-2 font-mono text-[12px] uppercase outline-none focus:border-[var(--accent)]"
            >
              {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <div className="flex gap-2">
              <SquareButton variant="outline" onClick={() => setAdding(false)}>CANCEL</SquareButton>
              <SquareButton
                className="flex-1"
                onClick={() => {
                  if (!draft.company || !draft.role) return;
                  const today = new Date().toISOString().slice(0, 10);
                  addCard({ company: draft.company, role: draft.role, status: draft.status, appliedDate: draft.status === "SAVED" ? "—" : today, followUpDate: "—" });
                  setDraft({ company: "", role: "", status: "SAVED" });
                  setAdding(false);
                }}
              >SAVE ↗</SquareButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-[var(--text-muted)]">{label}:</span>
      <span className={accent ? "text-[var(--amber)]" : "text-[var(--text-primary)]"}>{value}</span>
    </div>
  );
}
