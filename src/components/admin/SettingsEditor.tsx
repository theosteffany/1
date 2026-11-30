"use client";

import { useEffect, useState } from "react";
import { mergeSettings } from "@/lib/settings";
import { getBrowserClient } from "@/lib/supabase/browser";
import type { SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FieldInput, type FieldDef } from "./fields";
import { revalidateSite } from "./revalidate";
import { Button, Card } from "./ui";

type Group = { key: keyof SiteSettings; title: string; description?: string; fields: FieldDef[] };

const accentHelp = "Wrap words in *asterisks* to show them in the accent colour.";

export const settingsGroups: Group[] = [
  {
    key: "layout",
    title: "Page layout",
    description:
      "Choose the order of the sections on your site and switch any of them off. Brands, Gallery and My Work also hide themselves automatically while they're empty.",
    fields: [{ key: "sections", label: "Sections, top to bottom", type: "sections", wide: true }],
  },
  {
    key: "palette",
    title: "Colours",
    description:
      "Your site palette: a dark page, light text and one bright accent. Pick with the swatch or type a hex code, then Save. Night Court defaults: #07090C · #12161C · #F2F3EE · #8D96A0 · #D4FF3A · #1C3350.",
    fields: [
      { key: "ink", label: "Page background", type: "color", help: "Keep this very dark — everything sits on it." },
      { key: "mist", label: "Cards & panels", type: "color", help: "Slightly lighter than the background: tiles, the contact form, brand strip." },
      { key: "bone", label: "Main text", type: "color", help: "Keep this very light." },
      { key: "sand", label: "Muted text", type: "color", help: "Secondary text and small labels. Must still be readable on the background." },
      { key: "olive", label: "Accent", type: "color", help: "Buttons, badges and *accent* words in headings. A bright, punchy colour works best." },
      { key: "ember", label: "Glow", type: "color", help: "The soft coloured haze in the corner of some sections. A deep, dark tone." },
    ],
  },
  {
    key: "hero",
    title: "Hero",
    description: "The full-screen video or photo at the top. Use a short (10–20s), silent, compressed MP4 for fast loading.",
    fields: [
      { key: "name", label: "Name", type: "text" },
      { key: "tagline", label: "Tagline", type: "text", help: "Shown under the headline and in the scrolling strip." },
      { key: "headline", label: "Headline", type: "text", help: "Three short words work best, spread across the screen — e.g. Hook. *Story.* Result. " + accentHelp },
      { key: "stats", label: "Stats card (optional)", type: "textarea", help: "Up to 3 lines like: 120+ | Videos delivered. Leave blank to hide the card." },
      { key: "videoUrl", label: "Hero video (desktop / default)", type: "video", folder: "hero", wide: true },
      { key: "videoMobileUrl", label: "Hero video (mobile, optional)", type: "video", folder: "hero", help: "A vertical 9:16 cut for phones.", wide: true },
      { key: "posterUrl", label: "Poster image", type: "image", folder: "hero", help: "Shown while the video loads, and as a fallback.", wide: true },
    ],
  },
  {
    key: "about",
    title: "About",
    fields: [
      { key: "eyebrow", label: "Small label", type: "text" },
      { key: "heading", label: "Heading", type: "text", help: accentHelp },
      { key: "bio", label: "Biography", type: "textarea", help: "Separate paragraphs with a blank line. The first paragraph is shown larger." },
      { key: "photoUrl", label: "Main photo", type: "image", folder: "about" },
      { key: "photoAlt", label: "Main photo description (alt text)", type: "text" },
      { key: "secondaryPhotoUrl", label: "Small inset photo (desktop)", type: "image", folder: "about" },
    ],
  },
  {
    key: "brands",
    title: "Brands section",
    fields: [
      { key: "heading", label: "Heading", type: "text", help: accentHelp },
      { key: "subheading", label: "Subheading", type: "text" },
    ],
  },
  {
    key: "gallery",
    title: "Gallery section",
    fields: [
      { key: "heading", label: "Heading", type: "text", help: accentHelp },
      { key: "subheading", label: "Subheading", type: "text" },
    ],
  },
  {
    key: "work",
    title: "My Work section",
    fields: [
      { key: "heading", label: "Small label", type: "text" },
      { key: "subheading", label: "Headline", type: "text", help: accentHelp },
    ],
  },
  {
    key: "contact",
    title: "Contact & socials",
    fields: [
      { key: "heading", label: "Heading", type: "text", help: accentHelp },
      { key: "intro", label: "Intro text", type: "textarea" },
      { key: "email", label: "Email", type: "email" },
      { key: "phone", label: "Phone (optional)", type: "text", help: "Leave blank to hide." },
      { key: "instagram", label: "Instagram", type: "text", help: "Full URL or @handle." },
      { key: "tiktok", label: "TikTok", type: "text", help: "Full URL or @handle." },
      { key: "location", label: "Location", type: "text" },
      { key: "imageUrl", label: "Background photo", type: "image", folder: "contact", help: "Wide photo behind the Contact heading (about 2400×1000). Leave blank for a plain panel.", wide: true },
    ],
  },
  {
    key: "seo",
    title: "SEO & sharing",
    fields: [
      { key: "title", label: "Page title", type: "text", wide: true },
      { key: "description", label: "Meta description", type: "textarea", help: "~150 characters, shown in Google results." },
      { key: "faviconUrl", label: "Favicon", type: "image", folder: "seo", help: "Square PNG or SVG, at least 256×256." },
      { key: "ogImageUrl", label: "Social preview image", type: "image", folder: "seo", help: "1200×630 JPG/PNG, shown when the link is shared." },
    ],
  },
];

export function SettingsEditor({ group }: { group: Group }) {
  const db = getBrowserClient();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "saved" | "error"; msg?: string }>({ kind: "idle" });

  useEffect(() => {
    db.from("site_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setStatus({ kind: "error", msg: error.message });
        setSettings(mergeSettings(data?.data));
      });
  }, [db, group.key]);

  async function save() {
    if (!settings) return;
    setStatus({ kind: "saving" });
    // Re-read so saving one tab never overwrites edits made in another.
    const { data: latest } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
    const merged = { ...mergeSettings(latest?.data), [group.key]: settings[group.key] };
    const { error } = await db
      .from("site_settings")
      .upsert({ id: 1, data: merged, updated_at: new Date().toISOString() });
    if (error) return setStatus({ kind: "error", msg: error.message });
    setStatus({ kind: "saved" });
    revalidateSite();
  }

  if (!settings) return <p className="text-sm text-ink/60">Loading…</p>;
  const values = settings[group.key] as Record<string, unknown>;

  return (
    <section>
      <h2 className="display text-3xl">{group.title}</h2>
      {group.description && <p className="mt-2 max-w-xl text-sm text-ink/65">{group.description}</p>}
      <Card className="mt-6 bg-white">
        <div className="grid gap-5 md:grid-cols-2">
          {group.fields.map((f) => (
            <div key={f.key} className={cn(f.wide || f.type === "textarea" ? "md:col-span-2" : "")}>
              <FieldInput
                field={f}
                value={values[f.key]}
                onChange={(v) => {
                  setStatus({ kind: "idle" });
                  setSettings((s) => (s ? { ...s, [group.key]: { ...s[group.key], [f.key]: v ?? "" } } : s));
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-4">
          <Button onClick={save} disabled={status.kind === "saving"}>
            {status.kind === "saving" ? "Saving…" : "Save"}
          </Button>
          {status.kind === "saved" && <span className="text-sm text-emerald-700">Saved — live on the site.</span>}
          {status.kind === "error" && <span className="text-sm text-red-700">{status.msg}</span>}
        </div>
      </Card>
    </section>
  );
}
