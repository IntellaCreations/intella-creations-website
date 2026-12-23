import type { Priority, Status } from "@/lib/jobs/types";
import styles from "./jobs.module.css";

export const LOGO = "/assets/intella-logo.webp";

/** Class names from jobs.module.css: c("card row") */
export const c = (names: string) => names.split(" ").map((n) => styles[n]).filter(Boolean).join(" ");

export const rs = (n: number | null) => `Rs ${(n ?? 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const day = (d: string | null) =>
  d ? new Date(`${d}T00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";
export const monthName = (m: string) => new Date(`${m}-01T00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

const STATUS: Record<Status, string> = {
  open: "Open",
  in_progress: "In progress",
  close_requested: "Awaiting approval",
  closed: "Closed",
  cancelled: "Cancelled",
};
export const StatusPill = ({ status }: { status: Status }) => <span className={c(`pill st-${status}`)}>{STATUS[status]}</span>;
export const PriorityPill = ({ priority }: { priority: Priority }) => <span className={c(`pill pr-${priority}`)}>{priority}</span>;
export const RolePill = ({ admin }: { admin: boolean }) => (
  <span className={c(`pill st-${admin ? "close_requested" : "open"}`)}>{admin ? "Admin" : "Employee"}</span>
);

export function Due({ due, overdue }: { due: string | null; overdue: boolean }) {
  return <span className={c(overdue ? "overdue" : "")}>{day(due)}{overdue && " · overdue"}</span>;
}

export const formData = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};
