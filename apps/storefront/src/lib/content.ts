import { all, one, getDb } from "./db";

export function getSetting(key: string, fallback = ""): string {
  const row = one<{ value: string }>("SELECT value FROM settings WHERE key = ?", key);
  return row?.value ?? fallback;
}

export function getSettings(): Record<string, string> {
  return Object.fromEntries(
    all<{ key: string; value: string }>("SELECT key, value FROM settings").map((r) => [r.key, r.value])
  );
}

export function getContent<T>(key: string): T | null {
  const row = one<{ value: string }>("SELECT value FROM content WHERE key = ?", key);
  if (!row) return null;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return null;
  }
}

export function setContent(key: string, value: unknown) {
  getDb()
    .prepare(
      `INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    )
    .run(key, JSON.stringify(value), new Date().toISOString());
}

export type HeroContent = {
  eyebrow: string;
  titleTop: string;
  titleItalic: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  stats: { value: string; label: string }[];
};

export type StoryContent = {
  eyebrow: string;
  title: string;
  body: string[];
  steps: { n: string; title: string; text: string }[];
  image: string;
  aside: string;
};

export type IngredientsContent = {
  eyebrow: string;
  title: string;
  intro: string;
  disclaimer: string;
  tabs: { id: string; label: string; image: string; title: string; facts: string[]; text: string }[];
};

export type Faq = { q: string; a: string };

export type FooterContent = {
  blurb: string;
  columns: { title: string; links: { label: string; href: string }[] }[];
  legal: { label: string; href: string }[];
  note: string;
};

export function getAnnouncement(): string {
  return getSetting("announcement", "");
}
