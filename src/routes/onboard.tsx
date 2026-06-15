import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import { BlinkUnderscore, Chip, SquareButton, SquareInput } from "../components/brut/primitives";

export const Route = createFileRoute("/onboard")({
  head: () => ({ meta: [{ title: "Onboard — InternHunt" }, { name: "description", content: "Set up your profile and deploy the agents." }] }),
  component: Onboard,
});

const SKILLS = ["React", "Node.js", "Python", "TypeScript", "Machine Learning", "UI/UX", "Data Science", "Product", "Java", "C++", "SQL", "Marketing", "Figma", "Flutter", "DevOps"];
const ROLES = ["SWE Intern", "ML Intern", "Product Intern", "Design Intern", "Data Intern", "DevOps Intern"];
const LOCATIONS = ["Remote", "Mumbai", "Bangalore", "Delhi", "Pune", "Hyderabad", "Indore", "Anywhere"];
const STEPS = ["IDENTITY", "PROFILE", "RESUME"];

function Onboard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [role, setRole] = useState("SWE Intern");
  const [loc, setLoc] = useState("Bangalore");
  const [stipend, setStipend] = useState(15000);
  const [file, setFile] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  };

  return (
    <div className="min-h-screen">
      <header className="flex h-[52px] items-center border-b border-[var(--border-default)] px-5">
        <Link to="/" className="font-mono text-[13px] font-medium tracking-wider">
          ◆ <BlinkUnderscore>INTERNHUNT</BlinkUnderscore>
        </Link>
      </header>

      <main className="mx-auto max-w-[600px] px-6 py-12">
        {/* Step indicator: square nodes */}
        <div className="mb-12 flex items-center">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div className={`flex h-7 w-7 items-center justify-center border font-mono text-[11px] transition-colors duration-150 ${
                  i <= step ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "bg-transparent border-[var(--border-default)] text-[var(--text-muted)]"
                }`}>{String(i + 1).padStart(2, "0")}</div>
                <div className={`mt-2 font-mono text-[10px] uppercase tracking-wider ${i <= step ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}>{s}</div>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`mx-2 mb-5 h-px flex-1 ${i < step ? "bg-[var(--accent)]" : "bg-[var(--border-default)]"}`} />
              )}
            </div>
          ))}
        </div>

        {step === 0 && (
          <section>
            <h2 className="font-display text-[26px] uppercase tracking-[-0.03em]">
              <BlinkUnderscore>CREATE ACCOUNT</BlinkUnderscore>
            </h2>
            <div className="mt-8 space-y-5">
              <Field label="NAME_"><SquareInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" /></Field>
              <Field label="EMAIL_"><SquareInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
              <Field label="PASSWORD_"><SquareInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></Field>
            </div>
            <SquareButton className="mt-8 w-full" onClick={() => setStep(1)}>CONTINUE →</SquareButton>
          </section>
        )}

        {step === 1 && (
          <section>
            <h2 className="font-display text-[26px] uppercase tracking-[-0.03em]"><BlinkUnderscore>YOUR PROFILE</BlinkUnderscore></h2>
            <div className="mt-8 space-y-6">
              <div>
                <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">SKILLS_</div>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map((s) => (
                    <Chip key={s} selected={skills.includes(s)} onClick={() => setSkills((x) => x.includes(s) ? x.filter((y) => y !== s) : [...x, s])}>{s}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">ROLE_</div>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => <Chip key={r} selected={role === r} onClick={() => setRole(r)}>{r}</Chip>)}
                </div>
              </div>
              <Field label="LOCATION_">
                <select value={loc} onChange={(e) => setLoc(e.target.value)} className="w-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-2 font-sans text-[14px] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]">
                  {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </Field>
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">MIN_STIPEND_</span>
                  <span className="font-mono text-[14px] text-[var(--accent)]">₹{stipend.toLocaleString("en-IN")}</span>
                </div>
                <input
                  type="range" min={5000} max={100000} step={1000} value={stipend} onChange={(e) => setStipend(Number(e.target.value))}
                  className="brut-range w-full"
                />
                <style>{`
                  .brut-range { appearance: none; height: 4px; background: var(--border-default); outline: none; }
                  .brut-range::-webkit-slider-thumb { appearance: none; width: 16px; height: 16px; background: var(--accent); border: 1px solid var(--border-strong); border-radius: 0; cursor: pointer; }
                  .brut-range::-moz-range-thumb { width: 16px; height: 16px; background: var(--accent); border: 1px solid var(--border-strong); border-radius: 0; cursor: pointer; }
                `}</style>
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <SquareButton variant="outline" onClick={() => setStep(0)}>← BACK</SquareButton>
              <SquareButton className="flex-1" onClick={() => setStep(2)}>CONTINUE →</SquareButton>
            </div>
          </section>
        )}

        {step === 2 && (
          <section>
            <h2 className="font-display text-[26px] uppercase tracking-[-0.03em]"><BlinkUnderscore>UPLOAD RESUME</BlinkUnderscore></h2>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileInput.current?.click()}
              className={`mt-8 flex cursor-pointer flex-col items-center justify-center border border-dashed p-12 transition-colors duration-150 ${
                dragOver ? "border-[var(--accent)] bg-[var(--bg-secondary)]" : "border-[var(--border-default)] hover:border-[var(--text-primary)]"
              }`}
            >
              {file ? (
                <>
                  <div className="font-mono text-[14px] text-[var(--green)]">✓ RESUME_LOADED</div>
                  <div className="mt-2 font-mono text-[12px] text-[var(--text-secondary)]">{file.name}</div>
                  <div className="mt-3 font-mono text-[10px] text-[var(--text-muted)]">CLICK TO REPLACE</div>
                </>
              ) : (
                <>
                  <div className="font-mono text-[14px] text-[var(--text-primary)]">DROP_RESUME.PDF</div>
                  <div className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">OR CLICK TO BROWSE</div>
                </>
              )}
              <input ref={fileInput} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} />
            </div>
            <div className="mt-8 flex gap-3">
              <SquareButton variant="outline" onClick={() => setStep(1)}>← BACK</SquareButton>
              <SquareButton className="flex-1" onClick={() => navigate({ to: "/dashboard/hunt" })}>DEPLOY AGENTS ↗</SquareButton>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">{label}</div>
      {children}
    </label>
  );
}
