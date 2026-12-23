import type { Metadata, Viewport } from "next";
import { JobsApp } from "@/components/jobs/JobsApp";

export const metadata: Metadata = {
  title: "Intella Jobs",
  description: "Job tracking and payslips for the Intella Creations team.",
  robots: { index: false, follow: false },
  manifest: "/jobs.webmanifest",
  icons: { apple: "/assets/jobs-icon-192.png" },
  appleWebApp: { capable: true, title: "Intella Jobs" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1b22" },
  ],
};

export default function JobsPage() {
  return <JobsApp />;
}
