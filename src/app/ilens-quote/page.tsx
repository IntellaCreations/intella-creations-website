import type { Metadata } from "next";
import { IlensQuote } from "@/components/IlensQuote";

export const metadata: Metadata = {
  title: "iLens Quote",
  description: "Get a photography quote from iLens, the photography arm of Intella Creations.",
};

export default function QuotePage() {
  return <IlensQuote />;
}
