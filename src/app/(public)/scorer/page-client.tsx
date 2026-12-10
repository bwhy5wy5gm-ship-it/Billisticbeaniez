"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ClipboardCheck,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useContent } from "@/lib/use-content";
import {
  MATCH_SECONDS,
  MISSIONS,
  initialState,
  missionPoints,
  totalScore,
  type ScorerMission,
  type ScorerOption,
} from "@/lib/scorer/missions";

function formatTime(total: number): string {
  const safe = Math.max(0, total);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Web Audio beeps for the match timer (start, final countdown, time up). */
function useMatchSounds() {
  const ctxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const ensureContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        ctxRef.current = new AC();
      } catch {
        return null;
      }
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const beep = useCallback((freq: number, durationMs: number, delay = 0, gain = 0.12) => {
    if (mutedRef.current) return;
    const ctx = ctxRef.current;
    if (!ctx) return;
    // Small lead-in so sounds scheduled right after a resume() still play.
    const start = ctx.currentTime + Math.max(delay, 0.05);
    try {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, start);
      vol.gain.setValueAtTime(0.0001, start);
      vol.gain.exponentialRampToValueAtTime(gain, start + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationMs / 1000 + 0.05);
    } catch {
      // Audio is a nice-to-have; never break the timer over it.
    }
  }, []);

  return { ensureContext, beep, muted, setMuted: setMutedState };
}

function YesNoControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const base =
    "h-10 w-16 rounded-lg border text-sm font-medium transition-colors sm:w-14";
  return (
    <div className="flex shrink-0 gap-1.5">
      <button
        type="button"
        onClick={() => onChange(1)}
        aria-pressed={value === 1}
        className={cn(
          base,
          value === 1
            ? "border-emerald-600 bg-emerald-600 text-white"
            : "border-input bg-background text-muted-foreground hover:bg-muted"
        )}
      >
        Yes
      </button>
      <button
        type="button"
        onClick={() => onChange(0)}
        aria-pressed={value === 0}
        className={cn(
          base,
          value === 0
            ? "border-foreground/25 bg-muted text-foreground"
            : "border-input bg-background text-muted-foreground hover:bg-muted"
        )}
      >
        No
      </button>
    </div>
  );
}

function CountControl({
  value,
  max,
  onStep,
}: {
  value: number;
  max: number;
  onStep: (delta: number) => void;
}) {
  const btn =
    "flex h-10 w-10 items-center justify-center rounded-lg border border-input bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40";
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        aria-label="Decrease"
        disabled={value <= 0}
        onClick={() => onStep(-1)}
        className={btn}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-7 text-center font-mono text-base font-bold tabular-nums">{value}</span>
      <button
        type="button"
        aria-label="Increase"
        disabled={value >= max}
        onClick={() => onStep(1)}
        className={btn}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function ChoiceControl({
  choices,
  value,
  onChange,
}: {
  choices: { label: string; points: number }[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {choices.map((choice, i) => (
        <button
          key={choice.label}
          type="button"
          onClick={() => onChange(i)}
          aria-pressed={value === i}
          className={cn(
            "h-10 rounded-lg border px-2.5 text-sm font-medium transition-colors",
            value === i
              ? "border-cyan-600 bg-cyan-600 text-white"
              : "border-input bg-background text-muted-foreground hover:bg-muted"
          )}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}

function OptionControl({
  opt,
  value,
  onChange,
  onStep,
}: {
  opt: ScorerOption;
  value: number;
  onChange: (v: number) => void;
  onStep: (delta: number) => void;
}) {
  if (opt.kind === "yesno") return <YesNoControl value={value} onChange={onChange} />;
  if (opt.kind === "count") return <CountControl value={value} max={opt.max} onStep={onStep} />;
  return <ChoiceControl choices={opt.choices} value={value} onChange={onChange} />;
}

function MissionCard({
  mission,
  values,
  onChange,
  onStep,
}: {
  mission: ScorerMission;
  values: Record<string, number>;
  onChange: (id: string, v: number) => void;
  onStep: (id: string, delta: number) => void;
}) {
  const pts = missionPoints(mission, values);
  return (
    <div className="overflow-hidden rounded-xl border-2 bg-card">
      <div className="flex items-center gap-3 border-b bg-muted/40 px-3 py-2.5 sm:px-4">
        <span className="rounded-md border border-cyan-200 bg-cyan-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300">
          {mission.code}
        </span>
        <h3 className="min-w-0 flex-1 text-sm font-semibold uppercase leading-tight tracking-wide">
          {mission.name}
        </h3>
        <span
          className={cn(
            "shrink-0 rounded-lg px-2 py-1 font-mono text-sm font-bold tabular-nums",
            pts > 0 ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"
          )}
        >
          {pts}
          <span className="text-[10px] font-medium opacity-80"> pts</span>
        </span>
      </div>
      <div className="divide-y divide-border px-3 sm:px-4">
        {mission.options.map((opt) => (
          <div
            key={opt.id}
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3"
          >
            <p className="min-w-0 flex-1 basis-52 text-sm leading-snug text-muted-foreground">
              {opt.label}
              {opt.kind === "count" && !opt.pointsMap && (
                <span className="ml-1 text-xs text-muted-foreground/70">
                  ({opt.perUnit} pt{opt.perUnit === 1 ? "" : "s"} each)
                </span>
              )}
            </p>
            <OptionControl
              opt={opt}
              value={values[opt.id] ?? 0}
              onChange={(v) => onChange(opt.id, v)}
              onStep={(delta) => onStep(opt.id, delta)}
            />
          </div>
        ))}
      </div>
      {mission.note && (
        <p className="border-t bg-muted/30 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground sm:px-4">
          {mission.note}
        </p>
      )}
    </div>
  );
}

export default function ScorerPageClient() {
  const [values, setValues] = useState<Record<string, number>>(initialState);
  const total = useMemo(() => totalScore(values), [values]);
  const setOption = useCallback(
    (id: string, v: number) => setValues((s) => ({ ...s, [id]: v })),
    []
  );
  // Functional update so rapid +/- taps never lose an increment.
  const stepOption = useCallback((id: string, delta: number) => {
    setValues((s) => {
      const current = s[id] ?? 0;
      const opt = MISSIONS.flatMap((m) => m.options).find((o) => o.id === id);
      const max = opt && opt.kind === "count" ? opt.max : 0;
      const next = Math.min(max, Math.max(0, current + delta));
      return next === current ? s : { ...s, [id]: next };
    });
  }, []);
  const resetScore = useCallback(() => setValues(initialState), []);

  const { ensureContext, beep, muted, setMuted } = useMatchSounds();
  const { getContent } = useContent();

  // Custom timer sound: audio extracted from a video uploaded in Admin > Pages > Scorer.
  const audioUrl = getContent("scorer.timer.audio", "");
  const audioMode = getContent("scorer.timer.audioMode", "end") === "loop" ? "loop" : "end";
  const customBufRef = useRef<AudioBuffer | null>(null);
  const customLoadRef = useRef<Promise<AudioBuffer | null> | null>(null);
  const customSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const customGainRef = useRef<GainNode | null>(null);
  const wantLoopRef = useRef(false);

  const stopCustom = useCallback(() => {
    wantLoopRef.current = false;
    if (customSrcRef.current) {
      try {
        customSrcRef.current.stop();
      } catch {
        // already stopped
      }
      customSrcRef.current = null;
    }
  }, []);

  const loadCustom = useCallback(() => {
    if (!audioUrl) return Promise.resolve(null);
    if (customBufRef.current) return Promise.resolve(customBufRef.current);
    if (!customLoadRef.current) {
      customLoadRef.current = (async () => {
        const ctx = ensureContext();
        if (!ctx) return null;
        try {
          const resp = await fetch(audioUrl);
          if (!resp.ok) return null;
          const buf = await ctx.decodeAudioData(await resp.arrayBuffer());
          customBufRef.current = buf;
          return buf;
        } catch {
          return null;
        }
      })();
    }
    return customLoadRef.current;
  }, [audioUrl, ensureContext]);

  const playCustom = useCallback(
    (loop: boolean) => {
      const ctx = ensureContext();
      const buf = customBufRef.current;
      if (!ctx || !buf) return;
      if (customSrcRef.current) {
        try {
          customSrcRef.current.stop();
        } catch {
          // already stopped
        }
        customSrcRef.current = null;
      }
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = loop;
        const gain = ctx.createGain();
        gain.gain.value = muted ? 0 : 0.85;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        customSrcRef.current = src;
        customGainRef.current = gain;
      } catch {
        // Audio is a nice-to-have; never break the timer over it.
      }
    },
    [ensureContext, muted]
  );

  // Keep a playing custom sound in sync with the mute toggle.
  useEffect(() => {
    if (customGainRef.current) customGainRef.current.gain.value = muted ? 0 : 0.85;
  }, [muted]);

  // Reload if the admin uploads a different sound.
  useEffect(() => {
    stopCustom();
    customBufRef.current = null;
    customLoadRef.current = null;
  }, [audioUrl, stopCustom]);

  const [remaining, setRemaining] = useState(MATCH_SECONDS);
  const [running, setRunning] = useState(false);
  const endsAtRef = useRef(0);
  const lastSecondRef = useRef(MATCH_SECONDS);

  const startTimer = useCallback(() => {
    ensureContext();
    if (remaining <= 0) return;
    endsAtRef.current = Date.now() + remaining * 1000;
    lastSecondRef.current = remaining;
    beep(880, 180);
    setRunning(true);
    if (audioUrl) {
      if (audioMode === "loop") {
        wantLoopRef.current = true;
        void loadCustom().then((buf) => {
          if (buf && wantLoopRef.current) playCustom(true);
        });
      } else {
        // Pre-load so the sound is ready when the clock hits 0:00.
        void loadCustom();
      }
    }
  }, [remaining, ensureContext, beep, audioUrl, audioMode, loadCustom, playCustom]);

  const pauseTimer = useCallback(() => {
    const secs = Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000));
    setRemaining(secs);
    lastSecondRef.current = secs;
    stopCustom();
    setRunning(false);
  }, [stopCustom]);

  const resetTimer = useCallback(() => {
    setRunning(false);
    setRemaining(MATCH_SECONDS);
    lastSecondRef.current = MATCH_SECONDS;
    stopCustom();
  }, [stopCustom]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const ms = endsAtRef.current - Date.now();
      const secs = Math.max(0, Math.ceil(ms / 1000));
      setRemaining(secs);
      if (secs !== lastSecondRef.current) {
        lastSecondRef.current = secs;
        if (secs > 0 && secs <= 10) {
          // Final countdown: rising pitch each second.
          beep(900 + (10 - secs) * 35, 90);
        }
        if (secs === 0) {
          // Time up: custom sound if it is set to play at the end, otherwise the alarm beeps.
          stopCustom();
          if (audioUrl && audioMode === "end" && customBufRef.current) {
            playCustom(false);
          } else {
            beep(988, 180, 0.05);
            beep(988, 180, 0.3);
            beep(988, 420, 0.55);
          }
          setRunning(false);
        }
      }
    };
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [running, beep, stopCustom, audioUrl, audioMode, playCustom]);

  const pct = (remaining / MATCH_SECONDS) * 100;
  const done = remaining === 0;
  const urgent = remaining <= 10 && remaining > 0;
  const warning = remaining <= 30 && remaining > 10;
  const timeColor = done || urgent ? "text-destructive" : warning ? "text-amber-500" : "text-foreground";
  const barColor =
    done || urgent ? "bg-destructive" : warning ? "bg-amber-500" : "bg-gradient-to-r from-cyan-500 to-emerald-500";

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        {/* Back to planner */}
        <Link
          href="/planner"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:text-cyan-600 dark:hover:text-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Planner
        </Link>

        {/* Header */}
        <div className="mb-6 mt-2 text-center">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-purple-200/60 bg-purple-50 px-4 py-1.5 text-sm font-medium text-purple-700 dark:border-purple-800/60 dark:bg-purple-950/30 dark:text-purple-300">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Practice Game
          </span>
          <h1 className="text-3xl font-bold md:text-4xl">Practice Game Scorer</h1>
          <p className="mx-auto mt-2 max-w-xl text-balance text-sm text-muted-foreground sm:text-base">
            Score a practice run of the BioGlow robot game — tick off each mission as you go, with a
            2:30 match timer and sound cues.
          </p>
        </div>

        {/* Sticky timer + total */}
        <div className="sticky top-16 z-20 mb-8 overflow-hidden rounded-xl border-2 bg-background/95 px-3 py-3 shadow-md shadow-black/5 backdrop-blur">
          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className={cn(
                "font-mono text-3xl font-bold leading-none tabular-nums sm:text-4xl",
                timeColor
              )}
            >
              {formatTime(remaining)}
            </span>
            <Button
              variant={running ? "outline" : "default"}
              className="h-11 w-11"
              aria-label={running ? "Pause timer" : "Start timer"}
              disabled={done}
              onClick={running ? pauseTimer : startTimer}
            >
              {running ? <Pause /> : <Play />}
            </Button>
            <Button
              variant="ghost"
              className="h-11 w-11"
              aria-label="Reset timer"
              onClick={resetTimer}
            >
              <RotateCcw />
            </Button>
            <Button
              variant="ghost"
              className="h-11 w-11"
              aria-label={muted ? "Unmute sounds" : "Mute sounds"}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </Button>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:block">
                Points
              </span>
              <span
                className={cn(
                  "rounded-lg px-2.5 py-1.5 font-mono text-2xl font-bold leading-none tabular-nums",
                  total > 0 ? "bg-emerald-600 text-white" : "bg-muted text-foreground"
                )}
              >
                {total}
              </span>
            </div>
          </div>
          {/* Progress line along the bottom edge */}
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-muted/60">
            <div
              className={cn("h-full transition-all duration-100 ease-linear", barColor)}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Missions */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Missions</h2>
          <Button variant="outline" size="sm" onClick={resetScore} className="gap-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset score
          </Button>
        </div>

        <div className="space-y-4">
          {MISSIONS.map((mission) => (
            <MissionCard
              key={mission.code}
              mission={mission}
              values={values}
              onChange={setOption}
              onStep={stepOption}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Practice tool — scoring follows the official FLL BioGlow Founders (2026–27) mission set.
        </p>
      </div>
    </div>
  );
}
