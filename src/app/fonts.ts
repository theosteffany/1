import { Inter_Tight } from "next/font/google";

// One clean, tight grotesk for everything — headlines, labels and body.
// Hierarchy comes from size, weight and the accent colour, not from mixing typefaces.
export const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
