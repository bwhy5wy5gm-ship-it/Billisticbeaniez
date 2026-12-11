"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Save, CheckCircle, Eye, Pencil, ImagePlus, X, Beaker, Atom, Plus, RotateCcw, RotateCw, Upload } from "lucide-react";
import { invalidateContent } from "@/lib/use-content";
import { extractAudioFromVideo } from "@/lib/audio-extract";

type Field = { key: string; label: string; multiline?: boolean; type?: "text" | "image" | "attachments" | "video" };

const PAGES: { id: string; label: string; route: string; fields: Field[] }[] = [
  {
    id: "home",
    label: "Home",
    route: "/",
    fields: [
      { key: "site.logo", label: "Site Logo", type: "image" },
      { key: "site.footer.logo", label: "Top Footer Logo", type: "image" },
      { key: "site.favicon", label: "Favicon (PNG)", type: "image" },
      { key: "site.sponsor.logo", label: "Sponsor Logo", type: "image" },
      { key: "site.sponsor.url", label: "Sponsor Website URL" },
      { key: "home.hero.title", label: "Hero Title" },
      { key: "home.hero.subtitle", label: "Hero Subtitle" },
      { key: "home.hero.description", label: "Hero Description", multiline: true },
      { key: "home.hero.image", label: "Hero Image", type: "image" },
      { key: "home.hero.button1", label: "Button 1" },
      { key: "home.hero.button2", label: "Button 2" },
      { key: "home.banner.enabled", label: "Banner Enabled" },
      { key: "home.banner.title", label: "Banner Title" },
      { key: "home.banner.desc", label: "Banner Description", multiline: true },
      { key: "home.about.title", label: "About Us Title" },
      { key: "home.about.desc", label: "About Us Description", multiline: true },
      { key: "home.about.mission.title", label: "Mission Title" },
      { key: "home.about.mission.desc", label: "Mission Description", multiline: true },
      { key: "home.awards.title", label: "Awards Title" },
      { key: "home.awards.desc", label: "Awards Description", multiline: true },
      { key: "home.awards.innovation.title", label: "Innovation Award Title" },
      { key: "home.awards.innovation.desc", label: "Innovation Award Competition" },
      { key: "home.awards.innovation.image", label: "Innovation Award Image", type: "image" },
      { key: "home.awards.nationals.title", label: "Nationals Award Title" },
      { key: "home.awards.nationals.desc", label: "Nationals Award Competition" },
      { key: "home.awards.nationals.image", label: "Nationals Award Image", type: "image" },
      { key: "home.awards2026.title", label: "2026 Awards Title" },
      { key: "home.awards2026.desc", label: "2026 Awards Description", multiline: true },
      { key: "home.awards2026.award1.title", label: "2026 Award 1 Title" },
      { key: "home.awards2026.award1.desc", label: "2026 Award 1 Competition" },
      { key: "home.awards2026.award1.image", label: "2026 Award 1 Image", type: "image" },
      { key: "home.awards2026.award2.title", label: "2026 Award 2 Title" },
      { key: "home.awards2026.award2.desc", label: "2026 Award 2 Competition" },
      { key: "home.awards2026.award2.image", label: "2026 Award 2 Image", type: "image" },
      { key: "home.whataido.title", label: "What We Do Title" },
      { key: "home.whataido.desc", label: "What We Do Description", multiline: true },
      { key: "home.whataido.robot.title", label: "Robot Card Title" },
      { key: "home.whataido.robot.desc", label: "Robot Card Description", multiline: true },
      { key: "home.whataido.innovation.title", label: "Innovation Card Title" },
      { key: "home.whataido.innovation.desc", label: "Innovation Card Description", multiline: true },
      { key: "home.whataido.values.title", label: "Values Card Title" },
      { key: "home.whataido.values.desc", label: "Values Card Description", multiline: true },
      { key: "home.explore.title", label: "Explore Title" },
      { key: "home.explore.desc", label: "Explore Description", multiline: true },
      { key: "home.cta.title", label: "Bottom Title" },
      { key: "home.cta.desc", label: "Bottom Description", multiline: true },
      { key: "home.cta.button", label: "Bottom Button" },
    ],
  },
  {
    id: "robot",
    label: "Robot",
    route: "/robot",
    fields: [
      { key: "robot.hero.title", label: "Hero Title" },
      { key: "robot.hero.desc", label: "Hero Description", multiline: true },
      { key: "robot.hero.image", label: "Hero Image", type: "image" },
      { key: "robot.hero.video", label: "Hero Video", type: "video" },
      { key: "robot.hero.videoScope", label: "Video Placement" },
      { key: "robot.image", label: "Robot Photo", type: "image" },
      { key: "robot.name.title", label: "Name Title" },
      { key: "robot.name.value", label: "Robot Name" },
      { key: "robot.name.desc", label: "Name Description", multiline: true },
      { key: "robot.whatis.title", label: "What It Does Title" },
      { key: "robot.whatis.desc", label: "What It Does Description", multiline: true },
      { key: "robot.programming.title", label: "Programming Title" },
      { key: "robot.challenges.title", label: "Challenges Title" },
      { key: "robot.attachments.title", label: "Attachments Title" },
      { key: "robot.attachments", label: "Attachments", type: "attachments" },
    ],
  },
  {
    id: "innovation",
    label: "Innovation",
    route: "/innovation-project",
    fields: [
      { key: "innovation.hero.title", label: "Hero Title" },
      { key: "innovation.hero.desc", label: "Hero Description", multiline: true },
      { key: "innovation.hero.image", label: "Hero Image", type: "image" },
      { key: "innovation.hero.video", label: "Hero Video", type: "video" },
      { key: "innovation.hero.videoScope", label: "Video Placement" },
      { key: "innovation.problem.title", label: "Problem Title" },
      { key: "innovation.problem.desc", label: "Problem Description", multiline: true },
      { key: "innovation.hypothesis.title", label: "Hypothesis Title" },
      { key: "innovation.hypothesis.desc", label: "Hypothesis Description", multiline: true },
      { key: "innovation.solution.title", label: "Solution Title" },
      { key: "innovation.solution.desc", label: "Solution Description", multiline: true },
      { key: "innovation.science.title", label: "Science Title" },
      { key: "innovation.science.desc", label: "Science Description", multiline: true },
      { key: "innovation.results.title", label: "Results Title" },
      { key: "innovation.results.desc", label: "Results Description", multiline: true },
      { key: "innovation.results.stat1.value", label: "Result Stat 1 Value" },
      { key: "innovation.results.stat1.label", label: "Result Stat 1 Label" },
      { key: "innovation.results.stat2.value", label: "Result Stat 2 Value" },
      { key: "innovation.results.stat2.label", label: "Result Stat 2 Label" },
      { key: "innovation.results.stat3.value", label: "Result Stat 3 Value" },
      { key: "innovation.results.stat3.label", label: "Result Stat 3 Label" },
    ],
  },
  {
    id: "values",
    label: "Values",
    route: "/core-values",
    fields: [
      { key: "values.hero.title", label: "Hero Title" },
      { key: "values.hero.desc", label: "Hero Description", multiline: true },
      { key: "values.closing.title", label: "Closing Title" },
      { key: "values.closing.desc", label: "Closing Description", multiline: true },
    ],
  },
  {
    id: "updates",
    label: "Updates",
    route: "/updates",
    fields: [
      { key: "updates.hero.title", label: "Hero Title" },
      { key: "updates.hero.desc", label: "Hero Description", multiline: true },
    ],
  },
  {
    id: "feedback",
    label: "Feedback",
    route: "/feedback",
    fields: [
      { key: "feedback.hero.title", label: "Hero Title" },
      { key: "feedback.hero.desc", label: "Hero Description", multiline: true },
    ],
  },
  {
    id: "photos",
    label: "Photos",
    route: "/photo-log",
    fields: [
      { key: "photos.hero.title", label: "Hero Title" },
      { key: "photos.hero.desc", label: "Hero Description", multiline: true },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    route: "/contact",
    fields: [
      { key: "contact.hero.title", label: "Hero Title" },
      { key: "contact.hero.desc", label: "Hero Description", multiline: true },
      { key: "contact.form.button", label: "Submit Button" },
      { key: "contact.success.title", label: "Success Title" },
      { key: "contact.success.desc", label: "Success Message", multiline: true },
    ],
  },
  {
    id: "scorer",
    label: "Scorer",
    route: "/scorer",
    fields: [
      { key: "scorer.timer.audio", label: "Timer Sound" },
      { key: "scorer.timer.audioMode", label: "Play When" },
    ],
  },
];

function InlineEdit({ field, value, onChange, rotate = "0", onRotate }: { field: Field; value: string; onChange: (v: string) => void; rotate?: string; onRotate?: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [temp, setTemp] = useState(value);

  if (field.type === "image") {
    return (
      <div className="group relative">
        {value ? (
          <>
            <img src={value} alt="" className="w-full h-48 object-contain bg-muted rounded-lg border" style={{ transform: `rotate(${rotate}deg)` }} />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
              <label className="cursor-pointer px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-black hover:bg-white/90 flex items-center gap-1.5">
                <ImagePlus className="h-3.5 w-3.5" /> Replace
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const fd = new FormData();
                  fd.append("file", file);
                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                  const data = await res.json();
                  if (data.url) onChange(data.url);
                }} />
              </label>
              {onRotate && (
                <>
                  <button onClick={() => onRotate(String((parseInt(rotate) - 90) % 360))} className="px-2 py-1.5 bg-white rounded-lg text-sm font-medium text-black hover:bg-white/90 flex items-center gap-1">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => onRotate(String((parseInt(rotate) + 90) % 360))} className="px-2 py-1.5 bg-white rounded-lg text-sm font-medium text-black hover:bg-white/90 flex items-center gap-1">
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <button onClick={() => onChange("")} className="px-3 py-1.5 bg-red-500 rounded-lg text-sm font-medium text-white hover:bg-red-600 flex items-center gap-1.5">
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          </>
        ) : (
          <label className="flex items-center justify-center gap-2 h-32 rounded-lg border-2 border-dashed cursor-pointer hover:bg-muted/50 transition-colors">
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const fd = new FormData();
              fd.append("file", file);
              const res = await fetch("/api/upload", { method: "POST", body: fd });
              const data = await res.json();
              if (data.url) onChange(data.url);
            }} />
            <ImagePlus className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Upload image</span>
          </label>
        )}
      </div>
    );
  }

  if (!editing) {
    return (
      <div
        onClick={() => { setTemp(value); setEditing(true); }}
        className="cursor-text rounded-md px-2 py-1 -mx-2 hover:bg-blue-50 dark:hover:bg-blue-950/20 border border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-colors group"
      >
        <span className="text-sm">{value || <span className="text-muted-foreground italic">Click to edit...</span>}</span>
        <Pencil className="h-3 w-3 inline-block ml-1.5 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      {field.multiline ? (
        <Textarea value={temp} onChange={(e) => setTemp(e.target.value)} rows={3} className="resize-none text-sm" autoFocus />
      ) : (
        <Input value={temp} onChange={(e) => setTemp(e.target.value)} className="h-9 text-sm" autoFocus />
      )}
      <div className="flex flex-col gap-1">
        <Button size="sm" onClick={() => { onChange(temp); setEditing(false); }} className="h-8 px-2">Save</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="h-8 px-2">Cancel</Button>
      </div>
    </div>
  );
}

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-2 ${className || ""}`}>{children}</div>;
}

type Attachment = { image: string; title: string; desc: string };

function AttachmentsEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  let items: Attachment[] = [];
  try { items = value ? JSON.parse(value) : []; } catch { items = []; }

  function update(i: number, patch: Partial<Attachment>) {
    const next = [...items];
    next[i] = { ...next[i], ...patch };
    onChange(JSON.stringify(next));
  }

  function remove(i: number) {
    onChange(JSON.stringify(items.filter((_, idx) => idx !== i)));
  }

  function add() {
    onChange(JSON.stringify([...items, { image: "", title: "", desc: "" }]));
  }

  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="rounded-lg border p-4 space-y-3 relative">
          <button onClick={() => remove(i)} className="absolute top-2 right-2 p-1 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
            <X className="h-3.5 w-3.5" />
          </button>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Image</label>
            {item.image ? (
              <div className="relative group">
                <img src={item.image} alt="" className="w-full h-32 object-contain bg-muted rounded-lg border" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                  <label className="cursor-pointer px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-black hover:bg-white/90 flex items-center gap-1.5">
                    <ImagePlus className="h-3.5 w-3.5" /> Replace
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append("file", file);
                      const res = await fetch("/api/upload", { method: "POST", body: fd });
                      const data = await res.json();
                      if (data.url) update(i, { image: data.url });
                    }} />
                  </label>
                  <button onClick={() => update(i, { image: "" })} className="px-3 py-1.5 bg-red-500 rounded-lg text-sm font-medium text-white hover:bg-red-600 flex items-center gap-1.5">
                    <X className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 h-24 rounded-lg border-2 border-dashed cursor-pointer hover:bg-muted/50 transition-colors">
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const fd = new FormData();
                  fd.append("file", file);
                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                  const data = await res.json();
                  if (data.url) update(i, { image: data.url });
                }} />
                <ImagePlus className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Upload image</span>
              </label>
            )}
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Title</label>
            <Input value={item.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="Attachment title" className="h-9 text-sm" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Description</label>
            <Textarea value={item.desc} onChange={(e) => update(i, { desc: e.target.value })} placeholder="Brief description" rows={2} className="resize-none text-sm" />
          </div>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <Plus className="h-4 w-4" /> Add attachment
      </button>
    </div>
  );
}

/** ~150 MB guard — beyond this, phones' recordings get unwieldy to transfer. */
const MAX_VIDEO_BYTES = 150 * 1024 * 1024;

/**
 * Uploads a background video straight to Supabase storage via a signed URL
 * (videos exceed Vercel's 4.5 MB request limit for our own API routes).
 * The value is the public URL stored in content; the page renders it as a
 * muted looping background.
 */
function VideoUpload({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_VIDEO_BYTES) {
      setStatus(`Error: that video is ${(file.size / 1048576).toFixed(0)} MB — the limit is ${MAX_VIDEO_BYTES / 1048576} MB.`);
      return;
    }
    setBusy(true);
    setStatus(`Uploading video (${(file.size / 1048576).toFixed(1)} MB)…`);
    try {
      const urlRes = await fetch("/api/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name }),
      });
      let urlData: { signedUrl?: string; publicUrl?: string; error?: string } = {};
      try {
        urlData = await urlRes.json();
      } catch {
        // Non-JSON error body (e.g. a proxy's plain-text 413 page).
      }
      if (!urlRes.ok || !urlData.signedUrl || !urlData.publicUrl) {
        throw new Error(urlData.error || `upload failed (HTTP ${urlRes.status})`);
      }

      const fd = new FormData();
      fd.append("cacheControl", "3600");
      fd.append("", file);
      const put = await fetch(urlData.signedUrl, {
        method: "PUT",
        body: fd,
        headers: { "x-upsert": "false" },
      });
      if (!put.ok) {
        const text = await put.text().catch(() => "");
        throw new Error(text || `storage rejected the upload (HTTP ${put.status})`);
      }

      onChange(urlData.publicUrl);
      setStatus("Done — press Save to apply it to the page.");
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : String(err)}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {status && (
        <p className={`text-xs font-medium ${status.startsWith("Error") ? "text-red-500" : "text-cyan-600"}`}>
          {status}
        </p>
      )}
      {value ? (
        <>
          <video
            src={value}
            controls
            muted
            playsInline
            className="max-h-56 w-full rounded-lg border bg-black object-contain"
          />
          <div className="flex flex-wrap gap-2">
            <label className={`inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted ${busy ? "opacity-50" : "cursor-pointer"}`}>
              <ImagePlus className="h-3.5 w-3.5" /> Replace video
              <input type="file" accept="video/*" className="hidden" onChange={handleFile} disabled={busy} />
            </label>
            <button
              onClick={() => { onChange(""); setStatus(null); }}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        </>
      ) : (
        <label className={`flex h-32 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-muted-foreground transition-colors ${busy ? "cursor-wait" : "cursor-pointer hover:bg-muted/50"}`}>
          <input type="file" accept="video/*" className="hidden" onChange={handleFile} disabled={busy} />
          <Upload className="h-5 w-5" />
          <span className="text-sm">{busy ? "Uploading…" : "Upload video (plays on loop, no sound)"}</span>
        </label>
      )}
    </div>
  );
}

export default function PagesEditorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activePage, setActivePage] = useState(PAGES[0].id);
  const [soundStatus, setSoundStatus] = useState<string | null>(null);
  const [content, setContent] = useState<Record<string, string>>({});
  const [original, setOriginal] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      setLoading(true);
      fetch("/api/admin/content")
        .then((r) => r.json())
        .then((data: Record<string, string>) => { setContent(data); setOriginal(data); })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [session]);

  const updateField = useCallback((key: string, value: string) => {
    setContent((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }, []);

  const pageConfig = PAGES.find((p) => p.id === activePage)!;
  const fk = (key: string) => pageConfig.fields.find((f) => f.key === key)!;
  const hasChanges = pageConfig.fields.some((f) => (content[f.key] || "") !== (original[f.key] || ""));

  async function handleTimerSoundFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSoundStatus("Extracting audio from video…");
    try {
      const audio = await extractAudioFromVideo(file);
      setSoundStatus(`Uploading sound (${(audio.size / 1048576).toFixed(1)} MB)…`);
      const fd = new FormData();
      fd.append("file", audio);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      let data: { url?: string; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        // Non-JSON error body (e.g. a proxy's plain-text 413 page).
      }
      if (!res.ok || !data.url) {
        if (res.status === 413) {
          throw new Error("the sound was too large for the server — try a shorter video");
        }
        throw new Error(data.error || `upload failed (HTTP ${res.status})`);
      }
      updateField("scorer.timer.audio", data.url);
      setSoundStatus("Done — press Save to apply it to the timer.");
    } catch (err) {
      setSoundStatus(`Error: ${err instanceof Error ? err.message : String(err)}.`);
    }
  }

  async function saveAll() {
    setSaving(true);
    setSaved(false);
    setSaveError(null);
    try {
      const changed = pageConfig.fields.filter((f) => (content[f.key] || "") !== (original[f.key] || ""));
      await Promise.all(
        changed.map(async (f) => {
          const res = await fetch("/api/admin/content", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key: f.key, value: content[f.key] || "" }),
          });
          let data: { error?: string } = {};
          try {
            data = await res.json();
          } catch {
            // Non-JSON error body.
          }
          // Never treat a rejected write as saved (e.g. an expired session
          // returning 401 used to show "Saved" while nothing persisted).
          if (!res.ok || data.error) {
            if (res.status === 401) {
              throw new Error("your session expired — log in again, then retry");
            }
            throw new Error(data.error || `${f.label} failed to save (HTTP ${res.status})`);
          }
        })
      );
      setOriginal((prev) => {
        const next = { ...prev };
        pageConfig.fields.forEach((f) => { next[f.key] = content[f.key] || ""; });
        return next;
      });
      invalidateContent();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading" || !session) return null;

  const c = (key: string, fallback: string) => content[key] || fallback;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-sm">Edit Pages</h1>
            <span className="text-xs text-muted-foreground hidden sm:inline">Click any text to edit it</span>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && !saved && <span className="text-xs text-orange-500">Unsaved changes</span>}
            {saved && <span className="text-xs text-green-500 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Saved</span>}
            {saveError && <span className="text-xs text-red-500 max-w-56 truncate" title={saveError}>Save failed: {saveError}</span>}
            <a href={pageConfig.route} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline" className="gap-1.5 h-8">
                <Eye className="h-3.5 w-3.5" /> View Live
              </Button>
            </a>
            <Button size="sm" onClick={saveAll} disabled={!hasChanges || saving} className="gap-1.5 h-8">
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>

      {/* Page tabs */}
      <div className="border-b bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto py-2">
            {PAGES.map((page) => {
              const dirty = page.fields.some((f) => (content[f.key] || "") !== (original[f.key] || ""));
              return (
                <button
                  key={page.id}
                  onClick={() => setActivePage(page.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    activePage === page.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {page.label}
                  {dirty && <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-orange-400 inline-block" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live preview */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="space-y-4 max-w-3xl mx-auto">
            {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {activePage === "home" && (
              <>
                {/* Site Logo */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Site Logo</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">Shows in navbar and footer. Leave empty for default icon.</p>
                  <InlineEdit field={fk("site.logo")} value={c("site.logo", "")} onChange={(v) => updateField("site.logo", v)} rotate={c("site.logo.rotate", "0")} onRotate={(v) => updateField("site.logo.rotate", v)} />
                </div>

                {/* Favicon */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Favicon</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">Upload a .png image that shows in the browser tab. Recommended size: 32x32 or 64x64 pixels.</p>
                  <InlineEdit field={fk("site.favicon")} value={c("site.favicon", "")} onChange={(v) => updateField("site.favicon", v)} rotate={c("site.favicon.rotate", "0")} onRotate={(v) => updateField("site.favicon.rotate", v)} />
                </div>

                {/* Sponsor */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Sponsor</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">Sponsor logo and website link shown on the homepage and footer.</p>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Sponsor Logo</label>
                      <InlineEdit field={fk("site.sponsor.logo")} value={c("site.sponsor.logo", "")} onChange={(v) => updateField("site.sponsor.logo", v)} rotate={c("site.sponsor.logo.rotate", "0")} onRotate={(v) => updateField("site.sponsor.logo.rotate", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Sponsor Website URL</label>
                      <InlineEdit field={fk("site.sponsor.url")} value={c("site.sponsor.url", "https://www.facebook.com/DNARacingWA/")} onChange={(v) => updateField("site.sponsor.url", v)} />
                    </div>
                  </div>
                </div>

                {/* Top Footer Logo */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Top Footer Logo</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">Logo shown at the top of the footer above the team name.</p>
                  <InlineEdit field={fk("site.footer.logo")} value={c("site.footer.logo", "")} onChange={(v) => updateField("site.footer.logo", v)} rotate={c("site.footer.logo.rotate", "0")} onRotate={(v) => updateField("site.footer.logo.rotate", v)} />
                </div>

                {/* Celebration Banner */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Celebration Banner</SectionLabel>
                  <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b">
                    <div>
                      <p className="text-sm font-medium">Show banner on the homepage</p>
                      <p className="text-xs text-muted-foreground">Switch off to remove the banner, switch on to bring it back. Your text stays saved either way.</p>
                    </div>
                    <Switch
                      checked={c("home.banner.enabled", "1") !== "0"}
                      onCheckedChange={(v) => updateField("home.banner.enabled", v ? "1" : "0")}
                      aria-label="Show banner on the homepage"
                    />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Banner Title</label>
                      <InlineEdit field={fk("home.banner.title")} value={c("home.banner.title", "")} onChange={(v) => updateField("home.banner.title", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Banner Description</label>
                      <InlineEdit field={fk("home.banner.desc")} value={c("home.banner.desc", "")} onChange={(v) => updateField("home.banner.desc", v)} />
                    </div>
                  </div>
                </div>

                {/* Hero */}
                <div className="rounded-xl border-2 overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20 p-8 text-center relative">
                    <div className="absolute inset-0">
                      <div className="absolute -top-24 left-1/4 h-[300px] w-[300px] rounded-full bg-cyan-200/20 dark:bg-cyan-500/5 blur-3xl" />
                      <div className="absolute -bottom-24 right-1/4 h-[300px] w-[300px] rounded-full bg-emerald-200/20 dark:bg-emerald-500/5 blur-3xl" />
                    </div>
                    <div className="relative">
                      <SectionLabel>Hero Section</SectionLabel>
                      <div className="mb-4">
                        <InlineEdit field={fk("home.hero.subtitle")} value={c("home.hero.subtitle", "")} onChange={(v) => updateField("home.hero.subtitle", v)} />
                      </div>
                      <div className="mb-3">
                        <InlineEdit field={fk("home.hero.title")} value={c("home.hero.title", "")} onChange={(v) => updateField("home.hero.title", v)} />
                      </div>
                      <div className="mb-4 max-w-md mx-auto">
                        <InlineEdit field={fk("home.hero.description")} value={c("home.hero.description", "")} onChange={(v) => updateField("home.hero.description", v)} />
                      </div>
                      <div className="mb-4">
                        <InlineEdit field={fk("home.hero.image")} value={c("home.hero.image", "")} onChange={(v) => updateField("home.hero.image", v)} rotate={c("home.hero.image.rotate", "0")} onRotate={(v) => updateField("home.hero.image.rotate", v)} />
                      </div>
                      <div className="flex gap-3 justify-center">
                        <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium shadow-lg shadow-cyan-500/15">
                          <InlineEdit field={fk("home.hero.button1")} value={c("home.hero.button1", "")} onChange={(v) => updateField("home.hero.button1", v)} />
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border text-sm font-medium">
                          <InlineEdit field={fk("home.hero.button2")} value={c("home.hero.button2", "")} onChange={(v) => updateField("home.hero.button2", v)} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* About Us */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>About Us Section</SectionLabel>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">About Us Title</label>
                      <InlineEdit field={fk("home.about.title")} value={c("home.about.title", "")} onChange={(v) => updateField("home.about.title", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">About Us Description</label>
                      <InlineEdit field={fk("home.about.desc")} value={c("home.about.desc", "")} onChange={(v) => updateField("home.about.desc", v)} />
                    </div>
                    <div className="border-t pt-3 mt-3">
                      <label className="text-xs text-muted-foreground mb-1 block">Mission Title</label>
                      <InlineEdit field={fk("home.about.mission.title")} value={c("home.about.mission.title", "")} onChange={(v) => updateField("home.about.mission.title", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Mission Description</label>
                      <InlineEdit field={fk("home.about.mission.desc")} value={c("home.about.mission.desc", "")} onChange={(v) => updateField("home.about.mission.desc", v)} />
                    </div>
                  </div>
                </div>

                {/* Awards 2026 */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>2026 Awards Section</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">
                    Stays hidden on the homepage until you add a section title or an award below. Upload photos of your awards — images show on the homepage.
                  </p>
                  <div className="space-y-3 mb-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Awards Title</label>
                      <InlineEdit field={fk("home.awards2026.title")} value={c("home.awards2026.title", "")} onChange={(v) => updateField("home.awards2026.title", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Awards Description</label>
                      <InlineEdit field={fk("home.awards2026.desc")} value={c("home.awards2026.desc", "")} onChange={(v) => updateField("home.awards2026.desc", v)} />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <label className="text-xs font-medium mb-2 block">Award Slot 1</label>
                      <div className="space-y-2">
                        <InlineEdit field={fk("home.awards2026.award1.title")} value={c("home.awards2026.award1.title", "")} onChange={(v) => updateField("home.awards2026.award1.title", v)} />
                        <InlineEdit field={fk("home.awards2026.award1.desc")} value={c("home.awards2026.award1.desc", "")} onChange={(v) => updateField("home.awards2026.award1.desc", v)} />
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Award Photo</label>
                          <InlineEdit field={fk("home.awards2026.award1.image")} value={c("home.awards2026.award1.image", "")} onChange={(v) => updateField("home.awards2026.award1.image", v)} rotate={c("home.awards2026.award1.image.rotate", "0")} onRotate={(v) => updateField("home.awards2026.award1.image.rotate", v)} />
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <label className="text-xs font-medium mb-2 block">Award Slot 2</label>
                      <div className="space-y-2">
                        <InlineEdit field={fk("home.awards2026.award2.title")} value={c("home.awards2026.award2.title", "")} onChange={(v) => updateField("home.awards2026.award2.title", v)} />
                        <InlineEdit field={fk("home.awards2026.award2.desc")} value={c("home.awards2026.award2.desc", "")} onChange={(v) => updateField("home.awards2026.award2.desc", v)} />
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Award Photo</label>
                          <InlineEdit field={fk("home.awards2026.award2.image")} value={c("home.awards2026.award2.image", "")} onChange={(v) => updateField("home.awards2026.award2.image", v)} rotate={c("home.awards2026.award2.image.rotate", "0")} onRotate={(v) => updateField("home.awards2026.award2.image.rotate", v)} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Awards */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>2025 Awards Section</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">Upload photos of your awards. Images show on the homepage.</p>
                  <div className="space-y-3 mb-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Awards Title</label>
                      <InlineEdit field={fk("home.awards.title")} value={c("home.awards.title", "")} onChange={(v) => updateField("home.awards.title", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Awards Description</label>
                      <InlineEdit field={fk("home.awards.desc")} value={c("home.awards.desc", "")} onChange={(v) => updateField("home.awards.desc", v)} />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <label className="text-xs font-medium mb-2 block">Innovation Award</label>
                      <div className="space-y-2">
                        <InlineEdit field={fk("home.awards.innovation.title")} value={c("home.awards.innovation.title", "")} onChange={(v) => updateField("home.awards.innovation.title", v)} />
                        <InlineEdit field={fk("home.awards.innovation.desc")} value={c("home.awards.innovation.desc", "")} onChange={(v) => updateField("home.awards.innovation.desc", v)} />
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Award Photo</label>
                          <InlineEdit field={fk("home.awards.innovation.image")} value={c("home.awards.innovation.image", "")} onChange={(v) => updateField("home.awards.innovation.image", v)} rotate={c("home.awards.innovation.image.rotate", "0")} onRotate={(v) => updateField("home.awards.innovation.image.rotate", v)} />
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <label className="text-xs font-medium mb-2 block">Nationals Award</label>
                      <div className="space-y-2">
                        <InlineEdit field={fk("home.awards.nationals.title")} value={c("home.awards.nationals.title", "")} onChange={(v) => updateField("home.awards.nationals.title", v)} />
                        <InlineEdit field={fk("home.awards.nationals.desc")} value={c("home.awards.nationals.desc", "")} onChange={(v) => updateField("home.awards.nationals.desc", v)} />
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Award Photo</label>
                          <InlineEdit field={fk("home.awards.nationals.image")} value={c("home.awards.nationals.image", "")} onChange={(v) => updateField("home.awards.nationals.image", v)} rotate={c("home.awards.nationals.image.rotate", "0")} onRotate={(v) => updateField("home.awards.nationals.image.rotate", v)} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* What We Do */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>What We Do Section</SectionLabel>
                  <div className="text-center mb-4">
                    <InlineEdit field={fk("home.whataido.title")} value={c("home.whataido.title", "")} onChange={(v) => updateField("home.whataido.title", v)} />
                    <div className="mt-1">
                      <InlineEdit field={fk("home.whataido.desc")} value={c("home.whataido.desc", "")} onChange={(v) => updateField("home.whataido.desc", v)} />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {[
                      { titleKey: "home.whataido.robot.title", descKey: "home.whataido.robot.desc", color: "text-cyan-500", bg: "bg-cyan-50 dark:bg-cyan-950/20" },
                      { titleKey: "home.whataido.innovation.title", descKey: "home.whataido.innovation.desc", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/20" },
                      { titleKey: "home.whataido.values.title", descKey: "home.whataido.values.desc", color: "text-rose-500", bg: "bg-rose-50 dark:bg-rose-950/20" },
                    ].map((card, i) => (
                      <div key={i} className="rounded-lg border bg-card p-4 ring-1 ring-transparent">
                        <div className={`p-2 rounded-lg ${card.bg} w-fit mb-3`}>
                          <div className={`h-5 w-5 ${card.color}`}>{i === 0 ? "🤖" : i === 1 ? "🔬" : "❤️"}</div>
                        </div>
                        <InlineEdit field={fk(card.titleKey)} value={c(card.titleKey, "")} onChange={(v) => updateField(card.titleKey, v)} />
                        <div className="mt-1">
                          <InlineEdit field={fk(card.descKey)} value={c(card.descKey, "")} onChange={(v) => updateField(card.descKey, v)} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="rounded-xl overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-600 via-blue-500 to-emerald-500 p-8 text-center relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyIiByPSIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDYpIi8+PC9zdmc+')] opacity-50" />
                    <div className="relative">
                      <SectionLabel className="!text-white/60">Bottom CTA Section</SectionLabel>
                      <InlineEdit field={fk("home.cta.title")} value={c("home.cta.title", "")} onChange={(v) => updateField("home.cta.title", v)} />
                      <div className="mt-2 max-w-md mx-auto">
                        <InlineEdit field={fk("home.cta.desc")} value={c("home.cta.desc", "")} onChange={(v) => updateField("home.cta.desc", v)} />
                      </div>
                      <div className="mt-4">
                        <span className="inline-flex items-center px-6 py-2.5 rounded-lg bg-white text-cyan-700 text-sm font-semibold shadow-xl">
                          <InlineEdit field={fk("home.cta.button")} value={c("home.cta.button", "")} onChange={(v) => updateField("home.cta.button", v)} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activePage === "robot" && (
              <>
                {/* Hero */}
                <div className="rounded-xl border-2 overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20 p-8 text-center relative">
                    <div className="absolute inset-0">
                      <div className="absolute -top-24 left-1/4 h-[300px] w-[300px] rounded-full bg-cyan-200/20 blur-3xl" />
                      <div className="absolute -bottom-24 right-1/4 h-[300px] w-[300px] rounded-full bg-emerald-200/20 blur-3xl" />
                    </div>
                    <div className="relative">
                      <SectionLabel>Hero</SectionLabel>
                      <InlineEdit field={fk("robot.hero.title")} value={c("robot.hero.title", "")} onChange={(v) => updateField("robot.hero.title", v)} />
                      <div className="mt-3 max-w-md mx-auto">
                        <InlineEdit field={fk("robot.hero.desc")} value={c("robot.hero.desc", "")} onChange={(v) => updateField("robot.hero.desc", v)} />
                      </div>
                      <div className="mt-4">
                        <InlineEdit field={fk("robot.hero.image")} value={c("robot.hero.image", "")} onChange={(v) => updateField("robot.hero.image", v)} rotate={c("robot.hero.image.rotate", "0")} onRotate={(v) => updateField("robot.hero.image.rotate", v)} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hero Background Video */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Hero Background Video</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">
                    Optional. Loops with no sound. Choose where it shows — the whole page (never behind the footer) or only the footer. MP4 or WebM, up to 150 MB.
                  </p>
                  <VideoUpload value={c("robot.hero.video", "")} onChange={(v) => updateField("robot.hero.video", v)} />
                  <div className="mt-4">
                    <label className="text-xs text-muted-foreground mb-2 block">Where the video shows</label>
                    <div className="space-y-2">
                      {[
                        { value: "top", label: "Top — behind the page title", desc: "Plays behind the title text at the top of the page (the original style)." },
                        { value: "full", label: "Full screen background", desc: "Fills the whole page behind the content — never shows behind the footer." },
                        { value: "footer", label: "Footer only", desc: "Plays only behind the footer at the bottom of the page." },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 ${
                            c("robot.hero.videoScope", "top") === opt.value
                              ? "border-cyan-600 bg-cyan-50/50 dark:bg-cyan-950/20"
                              : "border-input"
                          }`}
                        >
                          <input
                            type="radio"
                            name="robot-video-scope"
                            checked={c("robot.hero.videoScope", "top") === opt.value}
                            onChange={() => updateField("robot.hero.videoScope", opt.value)}
                            className="mt-0.5"
                          />
                          <span>
                            <span className="block text-sm font-medium">{opt.label}</span>
                            <span className="block text-xs text-muted-foreground">{opt.desc}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Robot Photo */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Robot Photo</SectionLabel>
                  <InlineEdit field={fk("robot.image")} value={c("robot.image", "")} onChange={(v) => updateField("robot.image", v)} rotate={c("robot.image.rotate", "0")} onRotate={(v) => updateField("robot.image.rotate", v)} />
                </div>

                {/* Name Section */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Name Section</SectionLabel>
                  <InlineEdit field={fk("robot.name.title")} value={c("robot.name.title", "")} onChange={(v) => updateField("robot.name.title", v)} />
                  <div className="mt-2 text-2xl font-bold">
                    <InlineEdit field={fk("robot.name.value")} value={c("robot.name.value", "")} onChange={(v) => updateField("robot.name.value", v)} />
                  </div>
                  <div className="mt-2">
                    <InlineEdit field={fk("robot.name.desc")} value={c("robot.name.desc", "")} onChange={(v) => updateField("robot.name.desc", v)} />
                  </div>
                </div>

                {/* What It Does */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>What It Does</SectionLabel>
                  <InlineEdit field={fk("robot.whatis.title")} value={c("robot.whatis.title", "")} onChange={(v) => updateField("robot.whatis.title", v)} />
                  <div className="mt-2">
                    <InlineEdit field={fk("robot.whatis.desc")} value={c("robot.whatis.desc", "")} onChange={(v) => updateField("robot.whatis.desc", v)} />
                  </div>
                </div>

                {/* Programming & Challenges */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border-2 bg-card p-6">
                    <SectionLabel>Programming</SectionLabel>
                    <InlineEdit field={fk("robot.programming.title")} value={c("robot.programming.title", "")} onChange={(v) => updateField("robot.programming.title", v)} />
                  </div>
                  <div className="rounded-xl border-2 bg-card p-6">
                    <SectionLabel>Challenges</SectionLabel>
                    <InlineEdit field={fk("robot.challenges.title")} value={c("robot.challenges.title", "")} onChange={(v) => updateField("robot.challenges.title", v)} />
                  </div>
                </div>

                {/* Attachments */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Attachments</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">Add images, files, or documents related to your robot.</p>
                  <AttachmentsEditor
                    value={c("robot.attachments", "")}
                    onChange={(v) => updateField("robot.attachments", v)}
                  />
                </div>
              </>
            )}

            {activePage === "innovation" && (
              <>
                {/* Hero */}
                <div className="rounded-xl border-2 overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20 p-8 text-center relative">
                    <div className="absolute inset-0">
                      <div className="absolute -top-24 left-1/4 h-[300px] w-[300px] rounded-full bg-cyan-200/20 blur-3xl" />
                      <div className="absolute -bottom-24 right-1/4 h-[300px] w-[300px] rounded-full bg-emerald-200/20 blur-3xl" />
                    </div>
                    <div className="relative">
                      <SectionLabel>Hero</SectionLabel>
                      <InlineEdit field={fk("innovation.hero.title")} value={c("innovation.hero.title", "")} onChange={(v) => updateField("innovation.hero.title", v)} />
                      <div className="mt-3 max-w-md mx-auto">
                        <InlineEdit field={fk("innovation.hero.desc")} value={c("innovation.hero.desc", "")} onChange={(v) => updateField("innovation.hero.desc", v)} />
                      </div>
                      <div className="mt-4">
                        <InlineEdit field={fk("innovation.hero.image")} value={c("innovation.hero.image", "")} onChange={(v) => updateField("innovation.hero.image", v)} rotate={c("innovation.hero.image.rotate", "0")} onRotate={(v) => updateField("innovation.hero.image.rotate", v)} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hero Background Video */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Hero Background Video</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">
                    Optional. Loops with no sound. Choose where it shows — the whole page (never behind the footer) or only the footer. MP4 or WebM, up to 150 MB.
                  </p>
                  <VideoUpload value={c("innovation.hero.video", "")} onChange={(v) => updateField("innovation.hero.video", v)} />
                  <div className="mt-4">
                    <label className="text-xs text-muted-foreground mb-2 block">Where the video shows</label>
                    <div className="space-y-2">
                      {[
                        { value: "top", label: "Top — behind the page title", desc: "Plays behind the title text at the top of the page (the original style)." },
                        { value: "full", label: "Full screen background", desc: "Fills the whole page behind the content — never shows behind the footer." },
                        { value: "footer", label: "Footer only", desc: "Plays only behind the footer at the bottom of the page." },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 ${
                            c("innovation.hero.videoScope", "top") === opt.value
                              ? "border-cyan-600 bg-cyan-50/50 dark:bg-cyan-950/20"
                              : "border-input"
                          }`}
                        >
                          <input
                            type="radio"
                            name="innovation-video-scope"
                            checked={c("innovation.hero.videoScope", "top") === opt.value}
                            onChange={() => updateField("innovation.hero.videoScope", opt.value)}
                            className="mt-0.5"
                          />
                          <span>
                            <span className="block text-sm font-medium">{opt.label}</span>
                            <span className="block text-xs text-muted-foreground">{opt.desc}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content Sections (key-based — indexes shifted when Hero Video was added) */}
                {[
                  { titleKey: "innovation.problem.title", descKey: "innovation.problem.desc", color: "bg-red-50 dark:bg-red-950/20 text-red-500" },
                  { titleKey: "innovation.hypothesis.title", descKey: "innovation.hypothesis.desc", color: "bg-amber-50 dark:bg-amber-950/20 text-amber-500" },
                  { titleKey: "innovation.solution.title", descKey: "innovation.solution.desc", color: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500" },
                  { titleKey: "innovation.science.title", descKey: "innovation.science.desc", color: "bg-blue-50 dark:bg-blue-950/20 text-blue-500" },
                ].map((section, i) => (
                  <div key={i} className="rounded-xl border-2 bg-card p-6">
                    <SectionLabel>{["Problem", "Hypothesis", "Solution", "Science"][i]}</SectionLabel>
                    <InlineEdit field={fk(section.titleKey)} value={c(section.titleKey, "")} onChange={(v) => updateField(section.titleKey, v)} />
                    <div className="mt-2">
                      <InlineEdit field={fk(section.descKey)} value={c(section.descKey, "")} onChange={(v) => updateField(section.descKey, v)} />
                    </div>
                  </div>
                ))}

                {/* Results Summary */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Results Summary Section</SectionLabel>
                  <InlineEdit field={fk("innovation.results.title")} value={c("innovation.results.title", "")} onChange={(v) => updateField("innovation.results.title", v)} />
                  <div className="mt-2">
                    <InlineEdit field={fk("innovation.results.desc")} value={c("innovation.results.desc", "")} onChange={(v) => updateField("innovation.results.desc", v)} />
                  </div>
                  <div className="mt-4 grid sm:grid-cols-3 gap-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                        <label className="text-xs text-muted-foreground block">Stat {i} Value</label>
                        <InlineEdit field={fk(`innovation.results.stat${i}.value`)} value={c(`innovation.results.stat${i}.value`, "")} onChange={(v) => updateField(`innovation.results.stat${i}.value`, v)} />
                        <label className="text-xs text-muted-foreground block">Stat {i} Label</label>
                        <InlineEdit field={fk(`innovation.results.stat${i}.label`)} value={c(`innovation.results.stat${i}.label`, "")} onChange={(v) => updateField(`innovation.results.stat${i}.label`, v)} />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activePage === "values" && (
              <>
                {/* Hero */}
                <div className="rounded-xl border-2 overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20 p-8 text-center relative">
                    <div className="relative">
                      <SectionLabel>Hero</SectionLabel>
                      <InlineEdit field={fk("values.hero.title")} value={c("values.hero.title", "")} onChange={(v) => updateField("values.hero.title", v)} />
                      <div className="mt-3 max-w-md mx-auto">
                        <InlineEdit field={fk("values.hero.desc")} value={c("values.hero.desc", "")} onChange={(v) => updateField("values.hero.desc", v)} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Closing */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Closing Section</SectionLabel>
                  <InlineEdit field={fk("values.closing.title")} value={c("values.closing.title", "")} onChange={(v) => updateField("values.closing.title", v)} />
                  <div className="mt-2">
                    <InlineEdit field={fk("values.closing.desc")} value={c("values.closing.desc", "")} onChange={(v) => updateField("values.closing.desc", v)} />
                  </div>
                </div>
              </>
            )}

            {(activePage === "updates" || activePage === "feedback" || activePage === "photos") && (
              <>
                {/* Hero */}
                <div className="rounded-xl border-2 overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20 p-8 text-center relative">
                    <div className="relative">
                      <SectionLabel>Hero</SectionLabel>
                      <InlineEdit field={fk(pageConfig.fields[0].key)} value={c(pageConfig.fields[0].key, "")} onChange={(v) => updateField(pageConfig.fields[0].key, v)} />
                      <div className="mt-3 max-w-md mx-auto">
                        <InlineEdit field={fk(pageConfig.fields[1].key)} value={c(pageConfig.fields[1].key, "")} onChange={(v) => updateField(pageConfig.fields[1].key, v)} />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activePage === "contact" && (
              <>
                {/* Hero */}
                <div className="rounded-xl border-2 overflow-hidden">
                  <div className="bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20 p-8 text-center relative">
                    <div className="relative">
                      <SectionLabel>Hero</SectionLabel>
                      <InlineEdit field={fk("contact.hero.title")} value={c("contact.hero.title", "")} onChange={(v) => updateField("contact.hero.title", v)} />
                      <div className="mt-3 max-w-md mx-auto">
                        <InlineEdit field={fk("contact.hero.desc")} value={c("contact.hero.desc", "")} onChange={(v) => updateField("contact.hero.desc", v)} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Settings */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Form Settings</SectionLabel>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Submit Button Text</label>
                      <InlineEdit field={fk("contact.form.button")} value={c("contact.form.button", "")} onChange={(v) => updateField("contact.form.button", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Success Title</label>
                      <InlineEdit field={fk("contact.success.title")} value={c("contact.success.title", "")} onChange={(v) => updateField("contact.success.title", v)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Success Message</label>
                      <InlineEdit field={fk("contact.success.desc")} value={c("contact.success.desc", "")} onChange={(v) => updateField("contact.success.desc", v)} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {activePage === "scorer" && (
              <>
                {/* Timer Sound */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Timer Sound</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">
                    Upload a video file (mp4 or webm). Its audio is extracted automatically and plays
                    in the Practice Game Scorer timer. Long audio is trimmed to 3 minutes and
                    sized to fit upload limits.
                  </p>
                  {soundStatus && (
                    <p
                      className={`mb-3 text-xs font-medium ${
                        soundStatus.startsWith("Error") ? "text-red-500" : "text-cyan-600"
                      }`}
                    >
                      {soundStatus}
                    </p>
                  )}
                  {c("scorer.timer.audio", "") ? (
                    <div className="space-y-3">
                      <audio
                        controls
                        src={c("scorer.timer.audio", "")}
                        className="w-full"
                      >
                        <a href={c("scorer.timer.audio", "")}>Download sound</a>
                      </audio>
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted">
                          <ImagePlus className="h-3.5 w-3.5" /> Replace video
                          <input type="file" accept="video/*" className="hidden" onChange={handleTimerSoundFile} />
                        </label>
                        <button
                          onClick={() => {
                            updateField("scorer.timer.audio", "");
                            setSoundStatus(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-muted-foreground transition-colors hover:bg-muted/50">
                      <input type="file" accept="video/*" className="hidden" onChange={handleTimerSoundFile} />
                      <Upload className="h-5 w-5" />
                      <span className="text-sm">Upload video</span>
                    </label>
                  )}
                </div>

                {/* Play When */}
                <div className="rounded-xl border-2 bg-card p-6">
                  <SectionLabel>Play When</SectionLabel>
                  <p className="text-xs text-muted-foreground mb-3">
                    Choose when the sound plays in the scorer timer.
                  </p>
                  <div className="space-y-2">
                    {[
                      { value: "end", label: "Match ends (0:00)", desc: "Starts when the clock hits 0:00 and stops after 1 second." },
                      { value: "loop", label: "During the match", desc: "Loops from the start while the timer runs; keeps playing 1 second past 0:00; stops on pause and reset." },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 ${
                          c("scorer.timer.audioMode", "end") === opt.value
                            ? "border-cyan-600 bg-cyan-50/50 dark:bg-cyan-950/20"
                            : "border-input"
                        }`}
                      >
                        <input
                          type="radio"
                          name="scorer-audio-mode"
                          checked={c("scorer.timer.audioMode", "end") === opt.value}
                          onChange={() => updateField("scorer.timer.audioMode", opt.value)}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="block text-sm font-medium">{opt.label}</span>
                          <span className="block text-xs text-muted-foreground">{opt.desc}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
