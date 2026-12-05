import { DM_Sans, Fraunces, JetBrains_Mono } from "next/font/google";

export const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif-display",
  style: ["normal", "italic"],
  display: "swap",
});

export const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-ui",
  display: "swap",
});
