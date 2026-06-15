import { create } from "zustand";
import { persist } from "zustand/middleware";

export type JobScoreColor = "green" | "amber" | "red";

export interface Job {
  id: string;
  company: string;
  role: string;
  skills: string[];
  location: string;
  stipend: number; // in INR
  stipendLabel: string;
  score: number;
  description: string;
  matchReasons: string[];
  sourceUrl: string;
}

export type TrackerStatus = "SAVED" | "APPLIED" | "INTERVIEWING" | "OFFER" | "REJECTED";

export interface TrackerCard {
  id: string;
  company: string;
  role: string;
  status: TrackerStatus;
  appliedDate: string; // YYYY-MM-DD
  followUpDate: string;
}

interface StoreState {
  selectedJobIds: string[];
  toggleJob: (id: string) => void;
  clearSelection: () => void;
  tailorQueue: string[];
  setTailorQueue: (ids: string[]) => void;
  tracker: TrackerCard[];
  moveCard: (id: string, status: TrackerStatus) => void;
  addCard: (c: Omit<TrackerCard, "id">) => void;
}

const today = () => new Date().toISOString().slice(0, 10);
const dateOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const SEED_TRACKER: TrackerCard[] = [
  // SAVED (1)
  { id: "t1", company: "Postman", role: "Frontend Intern", status: "SAVED", appliedDate: "—", followUpDate: "—" },
  // APPLIED (7)
  { id: "t2", company: "Razorpay", role: "SWE Intern", status: "APPLIED", appliedDate: dateOffset(-6), followUpDate: dateOffset(1) },
  { id: "t3", company: "Groww", role: "Backend Intern", status: "APPLIED", appliedDate: dateOffset(-4), followUpDate: dateOffset(-1) },
  { id: "t4", company: "Zepto", role: "Data Intern", status: "APPLIED", appliedDate: dateOffset(-8), followUpDate: dateOffset(2) },
  { id: "t5", company: "Swiggy", role: "ML Intern", status: "APPLIED", appliedDate: dateOffset(-3), followUpDate: dateOffset(4) },
  { id: "t6", company: "CRED", role: "Product Intern", status: "APPLIED", appliedDate: dateOffset(-10), followUpDate: dateOffset(-2) },
  { id: "t7", company: "PhonePe", role: "SWE Intern", status: "APPLIED", appliedDate: dateOffset(-5), followUpDate: dateOffset(3) },
  { id: "t8", company: "Meesho", role: "Frontend Intern", status: "APPLIED", appliedDate: dateOffset(-1), followUpDate: dateOffset(6) },
  // INTERVIEWING (2)
  { id: "t9", company: "BrowserStack", role: "SWE Intern", status: "INTERVIEWING", appliedDate: dateOffset(-14), followUpDate: dateOffset(0) },
  { id: "t10", company: "Freshworks", role: "Backend Intern", status: "INTERVIEWING", appliedDate: dateOffset(-12), followUpDate: dateOffset(5) },
  // REJECTED (1)
  { id: "t11", company: "Zoho", role: "DevOps Intern", status: "REJECTED", appliedDate: dateOffset(-20), followUpDate: "—" },
];

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      selectedJobIds: [],
      toggleJob: (id) =>
        set((s) => ({
          selectedJobIds: s.selectedJobIds.includes(id)
            ? s.selectedJobIds.filter((x) => x !== id)
            : [...s.selectedJobIds, id],
        })),
      clearSelection: () => set({ selectedJobIds: [] }),
      tailorQueue: [],
      setTailorQueue: (ids) => set({ tailorQueue: ids }),
      tracker: SEED_TRACKER,
      moveCard: (id, status) =>
        set((s) => ({ tracker: s.tracker.map((c) => (c.id === id ? { ...c, status } : c)) })),
      addCard: (c) =>
        set((s) => ({ tracker: [...s.tracker, { ...c, id: `t${Date.now()}` }] })),
    }),
    { name: "internhunt:store" }
  )
);

export const SEED_JOBS: Job[] = [
  {
    id: "j1", company: "Razorpay", role: "SWE Intern", skills: ["React", "Node.js", "TypeScript"], location: "Bangalore", stipend: 60000, stipendLabel: "₹60,000",
    score: 92, description: "Build payment infrastructure used by 8M+ businesses. Work across React/Node stack with weekly ship cadence.",
    matchReasons: ["React + TypeScript match", "Stipend exceeds floor", "Located in preferred city"],
    sourceUrl: "https://razorpay.com/jobs",
  },
  {
    id: "j2", company: "Groww", role: "Backend Intern", skills: ["Java", "SQL"], location: "Bangalore", stipend: 50000, stipendLabel: "₹50,000",
    score: 84, description: "Distributed systems for trading infra. Sub-millisecond response time SLAs.",
    matchReasons: ["Backend role match", "SQL skill match", "Strong stipend"],
    sourceUrl: "https://groww.in/careers",
  },
  {
    id: "j3", company: "Zepto", role: "Data Intern", skills: ["Python", "SQL", "Machine Learning"], location: "Mumbai", stipend: 45000, stipendLabel: "₹45,000",
    score: 78, description: "Forecasting models for hyperlocal demand across dark stores.",
    matchReasons: ["ML + Python match", "Data role match", "Mumbai location"],
    sourceUrl: "https://zeptonow.com/careers",
  },
  {
    id: "j4", company: "Swiggy", role: "ML Intern", skills: ["Python", "Machine Learning"], location: "Bangalore", stipend: 55000, stipendLabel: "₹55,000",
    score: 88, description: "ML platform for ranking & personalization. PyTorch + Spark stack.",
    matchReasons: ["ML role match", "Python match", "Strong comp"],
    sourceUrl: "https://swiggy.com/careers",
  },
  {
    id: "j5", company: "CRED", role: "Product Intern", skills: ["Product", "Figma"], location: "Bangalore", stipend: 70000, stipendLabel: "₹70,000",
    score: 71, description: "Own a 0→1 product surface end to end. Weekly user research.",
    matchReasons: ["Product role match", "Figma skill match", "Top-tier stipend"],
    sourceUrl: "https://cred.club/careers",
  },
  {
    id: "j6", company: "PhonePe", role: "SWE Intern", skills: ["Java", "React"], location: "Bangalore", stipend: 50000, stipendLabel: "₹50,000",
    score: 81, description: "Wallet & UPI infra. High-throughput Java services.",
    matchReasons: ["Java + React match", "SWE role", "Bangalore location"],
    sourceUrl: "https://phonepe.com/careers",
  },
  {
    id: "j7", company: "Meesho", role: "Frontend Intern", skills: ["React", "TypeScript", "UI/UX"], location: "Bangalore", stipend: 40000, stipendLabel: "₹40,000",
    score: 74, description: "Buyer-side React Native + web experiences for Tier 2/3 users.",
    matchReasons: ["Frontend match", "React/TS skills", "Above floor"],
    sourceUrl: "https://meesho.com/careers",
  },
  {
    id: "j8", company: "BrowserStack", role: "SWE Intern", skills: ["Ruby", "React", "DevOps"], location: "Mumbai", stipend: 55000, stipendLabel: "₹55,000",
    score: 76, description: "Cross-browser testing grid at scale. Real-device cloud.",
    matchReasons: ["SWE role", "React skill", "Mumbai location"],
    sourceUrl: "https://browserstack.com/careers",
  },
  {
    id: "j9", company: "Postman", role: "Frontend Intern", skills: ["React", "TypeScript"], location: "Remote", stipend: 65000, stipendLabel: "₹65,000",
    score: 90, description: "Developer-tooling UI surfaces. Heavy keyboard-driven UX.",
    matchReasons: ["React + TS match", "Remote ok", "High stipend"],
    sourceUrl: "https://postman.com/company/careers",
  },
  {
    id: "j10", company: "Freshworks", role: "Backend Intern", skills: ["Java", "SQL"], location: "Hyderabad", stipend: 35000, stipendLabel: "₹35,000",
    score: 63, description: "CRM platform services. Multi-tenant Java backend.",
    matchReasons: ["Backend match", "Java match", "Below preferred city"],
    sourceUrl: "https://freshworks.com/careers",
  },
  {
    id: "j11", company: "Zoho", role: "DevOps Intern", skills: ["DevOps", "Python"], location: "Hyderabad", stipend: 30000, stipendLabel: "₹30,000",
    score: 52, description: "Internal cloud + CI/CD infra across product suite.",
    matchReasons: ["DevOps match", "Python match", "Lower stipend"],
    sourceUrl: "https://zoho.com/careers",
  },
  {
    id: "j12", company: "Chargebee", role: "SWE Intern", skills: ["Node.js", "TypeScript"], location: "Remote", stipend: 50000, stipendLabel: "₹50,000",
    score: 80, description: "Subscription billing platform. Event-driven Node services.",
    matchReasons: ["Node + TS match", "Remote", "Good stipend"],
    sourceUrl: "https://chargebee.com/careers",
  },
  {
    id: "j13", company: "Razorpay", role: "Design Intern", skills: ["Figma", "UI/UX"], location: "Remote", stipend: 45000, stipendLabel: "₹45,000",
    score: 58, description: "Design systems for dashboards used by SMB operators.",
    matchReasons: ["Figma + UI/UX match", "Remote", "Design role secondary"],
    sourceUrl: "https://razorpay.com/jobs",
  },
  {
    id: "j14", company: "Groww", role: "Frontend Intern", skills: ["React", "TypeScript"], location: "Bangalore", stipend: 48000, stipendLabel: "₹48,000",
    score: 86, description: "Trading flows + onboarding UX.",
    matchReasons: ["React + TS match", "Frontend match", "Bangalore"],
    sourceUrl: "https://groww.in/careers",
  },
  {
    id: "j15", company: "CRED", role: "ML Intern", skills: ["Machine Learning", "Python"], location: "Bangalore", stipend: 65000, stipendLabel: "₹65,000",
    score: 38, description: "Credit risk modeling pipeline.",
    matchReasons: ["ML match", "Python match", "Specialized domain"],
    sourceUrl: "https://cred.club/careers",
  },
];

export function scoreColor(s: number): JobScoreColor {
  if (s >= 70) return "green";
  if (s >= 40) return "amber";
  return "red";
}
