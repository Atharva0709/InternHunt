import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BlinkUnderscore, Chip, CrossPanel, LiveDot, SquareButton, SquareInput, StatusBadge } from "../components/brut/primitives";

export const Route = createFileRoute("/dashboard/hunt")({
  head: () => ({ meta: [{ title: "Hunt Control — InternHunt" }] }),
  component: Hunt,
});

type AgentState = "IDLE" | "RUNNING" | "DONE";
interface Agent {
  key: string;
  num: string;
  name: string;
  state: AgentState;
  progress: number; // 0-100
  desc: string;
  output: string | null;
}

const INITIAL_AGENTS: Agent[] = [
  { key: "scout", num: "01", name: "SCOUT", state: "IDLE", progress: 0, desc: "Waiting for hunt trigger.", output: null },
  { key: "analyzer", num: "02", name: "ANALYZER", state: "IDLE", progress: 0, desc: "Waiting for scout output.", output: null },
  { key: "tailor", num: "03", name: "TAILOR", state: "IDLE", progress: 0, desc: "Waiting for selected jobs.", output: null },
  { key: "tracker", num: "04", name: "TRACKER", state: "IDLE", progress: 0, desc: "Waiting for tailored applications.", output: null },
];

interface LogLine {
  id: number;
  time: string;
  agent: string;
  arrow: string;
  destination: string;
  event: string;
  color: "green" | "amber" | "red" | "muted";
}

const SEED_LOGS: LogLine[] = [
  { id: 1, time: "14:32:01", agent: "scout", arrow: "→", destination: "scout-output:sess_a3f2", event: "INITIALIZING", color: "amber" },
  { id: 2, time: "14:32:07", agent: "scout", arrow: "→", destination: "scout-output:sess_a3f2", event: "15 JOBS POSTED", color: "green" },
  { id: 3, time: "14:32:08", agent: "analyzer", arrow: "←", destination: "scout-output:sess_a3f2", event: "RECEIVED", color: "muted" },
  { id: 4, time: "14:32:09", agent: "analyzer", arrow: "→", destination: "scoring", event: "JOB_001 82/100", color: "green" },
  { id: 5, time: "14:32:19", agent: "analyzer", arrow: "→", destination: "analyzer-output:sess_a3f2", event: "15/15 COMPLETE", color: "green" },
];

function Hunt() {
  const [configOpen, setConfigOpen] = useState(true);
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [logs, setLogs] = useState<LogLine[]>(SEED_LOGS);
  const [hunting, setHunting] = useState(false);
  const [sessionId] = useState("sess_a3f2");
  const [lastRun] = useState("14:32:19");
  const logBoxRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  useEffect(() => {
    if (logBoxRef.current) logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
  }, [logs]);

  const pushLog = (l: Omit<LogLine, "id">) =>
    setLogs((xs) => [...xs, { ...l, id: xs.length ? xs[xs.length - 1].id + 1 : 1 }]);

  const nowStr = () => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };

  const startHunt = () => {
    if (hunting) return;
    setHunting(true);
    setAgents(INITIAL_AGENTS);
    const setAgent = (key: string, patch: Partial<Agent>) =>
      setAgents((xs) => xs.map((a) => (a.key === key ? { ...a, ...patch } : a)));

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timers.current.push(id);
    };

    // Scout
    schedule(200, () => {
      setAgent("scout", { state: "RUNNING", progress: 20, desc: "Crawling job boards in parallel." });
      pushLog({ time: nowStr(), agent: "scout", arrow: "→", destination: `scout-output:${sessionId}`, event: "INITIALIZING", color: "amber" });
    });
    schedule(1400, () => setAgent("scout", { progress: 60, desc: "Deduplicating postings." }));
    schedule(2400, () => {
      setAgent("scout", { state: "DONE", progress: 100, desc: "Scouting complete.", output: "→ 15 JOBS FOUND" });
      pushLog({ time: nowStr(), agent: "scout", arrow: "→", destination: `scout-output:${sessionId}`, event: "15 JOBS POSTED", color: "green" });
    });

    // Analyzer
    schedule(2700, () => {
      setAgent("analyzer", { state: "RUNNING", progress: 25, desc: "Scoring postings against profile." });
      pushLog({ time: nowStr(), agent: "analyzer", arrow: "←", destination: `scout-output:${sessionId}`, event: "RECEIVED", color: "muted" });
    });
    schedule(3500, () => pushLog({ time: nowStr(), agent: "analyzer", arrow: "→", destination: "scoring", event: "JOB_004 88/100", color: "green" }));
    schedule(4200, () => setAgent("analyzer", { progress: 70 }));
    schedule(5000, () => {
      setAgent("analyzer", { state: "DONE", progress: 100, desc: "Scoring complete.", output: "→ 15/15 ANALYZED" });
      pushLog({ time: nowStr(), agent: "analyzer", arrow: "→", destination: `analyzer-output:${sessionId}`, event: "15/15 COMPLETE", color: "green" });
    });

    // Tailor (will queue but waits for user selection — show as READY)
    schedule(5300, () => {
      setAgent("tailor", { state: "RUNNING", progress: 50, desc: "Awaiting job selection." });
      pushLog({ time: nowStr(), agent: "tailor", arrow: "→", destination: "queue", event: "READY FOR SELECTION", color: "amber" });
    });
    schedule(6300, () => {
      setAgent("tailor", { state: "DONE", progress: 100, desc: "Ready when you pick jobs.", output: "→ STANDING BY" });
    });

    // Tracker
    schedule(6500, () => setAgent("tracker", { state: "RUNNING", progress: 40, desc: "Syncing tracker state." }));
    schedule(7500, () => {
      setAgent("tracker", { state: "DONE", progress: 100, desc: "Tracker synced.", output: "→ KANBAN UPDATED" });
      pushLog({ time: nowStr(), agent: "tracker", arrow: "→", destination: "tracker-state", event: "SYNCED", color: "green" });
      setHunting(false);
    });
  };

  return (
    <div className="grid h-[calc(100vh-52px)] grid-cols-1 lg:grid-cols-[60fr_40fr]">
      {/* LEFT */}
      <div className="overflow-y-auto border-r border-[var(--border-default)] p-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-default)] pb-4">
          <div>
            <div className="font-display text-[24px] uppercase tracking-[-0.03em]">
              <BlinkUnderscore>HUNT_CONTROL</BlinkUnderscore>
            </div>
            <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">SESSION: {sessionId} / LAST_RUN: {lastRun}</div>
          </div>
          <StatusBadge kind={hunting ? "RUNNING" : "READY"} label={hunting ? "RUNNING" : "READY"} dot={hunting} />
        </div>

        {/* Configure */}
        <div className="mt-6 border border-[var(--border-default)]">
          <button onClick={() => setConfigOpen((x) => !x)} className="flex w-full items-center justify-between bg-[var(--bg-card)] px-4 py-3 text-left font-mono text-[12px] uppercase tracking-wider">
            <span>{configOpen ? "▾" : "▸"} CONFIGURE HUNT</span>
            <span className="text-[var(--text-muted)]">{configOpen ? "[OPEN]" : "[CLOSED]"}</span>
          </button>
          {configOpen && (
            <div className="space-y-4 border-t border-[var(--border-default)] p-4">
              <div>
                <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">ROLE_</div>
                <div className="flex flex-wrap gap-2">
                  {["SWE", "ML", "PRODUCT", "DESIGN", "DATA"].map((r, i) => <Chip key={r} selected={i < 2}>{r}</Chip>)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">LOCATION_</div>
                  <select className="w-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-2 font-sans text-[13px] outline-none focus:border-[var(--accent)]">
                    <option>Bangalore</option><option>Mumbai</option><option>Remote</option><option>Anywhere</option>
                  </select>
                </div>
                <div>
                  <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">MIN_STIPEND_</div>
                  <SquareInput defaultValue="15000" />
                </div>
              </div>
              <SquareButton onClick={startHunt} disabled={hunting} className="w-full">
                {hunting ? "HUNT IN PROGRESS..." : "INITIATE HUNT ↗"}
              </SquareButton>
            </div>
          )}
        </div>

        {/* Pipeline */}
        <div className="mt-8">
          <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">/AGENT_PIPELINE</div>
          <div className="relative">
            <div className="absolute left-[14px] top-4 bottom-4 w-[2px] bg-[var(--border-default)]" />
            <div
              className="absolute left-[14px] top-4 w-[2px] bg-[var(--accent)] transition-all duration-500"
              style={{ height: `${(agents.filter((a) => a.state === "DONE").length / agents.length) * 100}%` }}
            />
            <div className="space-y-4">
              {agents.map((a) => (
                <div key={a.key} className="relative pl-10">
                  <div className={`absolute left-[7px] top-4 h-4 w-4 border-2 ${a.state === "DONE" ? "bg-[var(--accent)] border-[var(--accent)]" : a.state === "RUNNING" ? "border-[var(--accent)] bg-[var(--bg-primary)]" : "border-[var(--border-default)] bg-[var(--bg-primary)]"}`} />
                  <CrossPanel className="relative overflow-hidden p-4">
                    <div className="flex items-center justify-between">
                      <div className="font-mono text-[12px] tracking-wider">
                        <span className="text-[var(--text-muted)]">{a.num}</span>{" "}
                        <span className="text-[var(--accent)]"><BlinkUnderscore>{a.name}</BlinkUnderscore></span>
                      </div>
                      <StatusBadge kind={a.state === "RUNNING" ? "RUNNING" : a.state === "DONE" ? "DONE" : "IDLE"} dot={a.state === "RUNNING"} />
                    </div>
                    <div className="mt-2 font-sans text-[13px] text-[var(--text-secondary)]">{a.desc}</div>
                    {a.output && (
                      <div className="mt-3 font-mono text-[11px] uppercase tracking-wider text-[var(--green)]">{a.output}</div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--border-default)]">
                      <div className="h-full bg-[var(--accent)] transition-all duration-500" style={{ width: `${a.progress}%` }} />
                    </div>
                  </CrossPanel>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — BAND_LOG (always dark) */}
      <div className="flex flex-col" style={{ background: "var(--bg-terminal)", color: "#F0EEE8" }}>
        <div className="flex items-center justify-between border-b border-[#1E2A3A] border-l-2 border-l-[var(--accent)] px-4 py-3">
          <div className="font-mono text-[12px] tracking-wider">
            <span className="text-[#9CA3AF]">BAND_LOG / </span>
            <span className="text-[#F0EEE8]"><BlinkUnderscore>LIVE_STREAM</BlinkUnderscore></span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-[var(--green)]">
            <LiveDot color="var(--green)" /> LIVE
          </div>
        </div>
        <div ref={logBoxRef} className="flex-1 overflow-y-auto border-l-2 border-l-[var(--accent)] p-4 font-mono text-[12px] leading-relaxed">
          {logs.map((l) => (
            <div key={l.id} className="slide-up-fade flex gap-2">
              <span className="text-[#4B5563]">{l.time}</span>
              <span className="text-[var(--accent)]">[{l.agent}]</span>
              <span className="text-[#4B5563]">{l.arrow} {l.destination}</span>
              <span className={
                l.color === "green" ? "text-[var(--green)]" :
                l.color === "amber" ? "text-[var(--amber)]" :
                l.color === "red" ? "text-[var(--red)]" : "text-[#9CA3AF]"
              }>{l.event}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-[#1E2A3A] border-l-2 border-l-[var(--accent)] px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
          &gt; AWAITING_NEXT_EVENT<span className="blink-cursor">_</span>
        </div>
      </div>
    </div>
  );
}
