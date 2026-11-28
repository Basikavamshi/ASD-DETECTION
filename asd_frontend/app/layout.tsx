import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "NeuroLens | fMRI Research", description: "Functional connectivity research workspace for preprocessed resting-state fMRI." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
