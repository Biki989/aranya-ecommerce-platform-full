import type { Metadata } from "next";
import { getSettings } from "@/lib/content";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Store configuration</p>
        <h1 className="mt-1 font-display text-[32px]">Settings</h1>
      </div>
      <SettingsForm initial={getSettings()} />
    </div>
  );
}
