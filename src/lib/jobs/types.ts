export type Role = "admin" | "employee";
export type Status = "open" | "in_progress" | "close_requested" | "closed" | "cancelled";
export const PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export type Priority = (typeof PRIORITIES)[number];
export const MIN_PASSWORD = 8;

/** Employees only receive id, name, role and active for other people. */
export type Member = { id: number; name: string; role: Role; active: boolean; username?: string; email?: string; designation?: string; phone?: string };
export type Job = {
  id: number;
  title: string;
  client: string;
  project: string;
  priority: Priority;
  assignedTo: number;
  status: Status;
  start: string | null;
  due: string | null;
  rate: number | null; // only filled in while the job is closed
  approved: string | null;
  description: string;
  links: string;
  note: string;
};
export type Comment = { id: number; jobId: number; author: number; body: string; at: number };
export type Adjustment = { id: number; userId: number; month: string; kind: "bonus" | "deduction"; label: string; amount: number };
export type Note = { id: number; title: string; body: string; jobId: number | null; read: boolean; at: number };

export type State = {
  me: number;
  role: Role;
  today: string; // the date in Sri Lanka
  team: Member[];
  jobs: Job[];
  comments: Comment[];
  adjustments: Adjustment[];
  notes: Note[];
  pushKey: string | null;
};
