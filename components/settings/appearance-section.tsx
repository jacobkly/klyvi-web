"use client";

import * as React from "react";
import { Radio } from "@base-ui/react/radio";
import { Check } from "lucide-react";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { usePref, type Prefs } from "@/lib/local-prefs";
import { cn } from "@/lib/utils";

import { FieldStack, PrefsFooter, SectionHeading, SettingRow } from "./section";

type Accent = Prefs["themeAccent"];

const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: "violet", label: "Violet", swatch: "bg-theme-violet" },
  { id: "blue", label: "Blue", swatch: "bg-theme-blue" },
  { id: "green", label: "Green", swatch: "bg-theme-green" },
  { id: "orange", label: "Orange", swatch: "bg-theme-orange" },
  { id: "pink", label: "Pink", swatch: "bg-theme-pink" },
  { id: "red", label: "Red", swatch: "bg-theme-red" },
];

const TEXT_SIZES: { id: Prefs["textSize"]; label: string; hint: string }[] = [
  { id: "compact", label: "Compact", hint: "15 px" },
  { id: "default", label: "Default", hint: "16 px" },
  { id: "large", label: "Large", hint: "18 px" },
];

/** What Reset to defaults puts back on this pane. */
const APPEARANCE_KEYS = [
  "themeMode",
  "themeAccent",
  "textSize",
  "reduceMotion",
] as const satisfies readonly (keyof Prefs)[];

const MODES: { id: Prefs["themeMode"]; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
];

/** A theme as one radio value, "light:blue". */
function themeValue(mode: Prefs["themeMode"], accent: Accent): string {
  return `${mode}:${accent}`;
}

/**
 * One swatch row: six accent circles on a chip in that mode's own tokens
 * (the `dark` or `light` class scopes them), selection ring on the active
 * one. Both rows sit in one radio group, since mode and accent are one
 * choice: one tab stop, arrow keys across all twelve, and one checked.
 */
function SwatchRow({ mode, label }: { mode: Prefs["themeMode"]; label: string }) {
  return (
    <div
      className={cn(
        mode,
        "flex items-center justify-between rounded-lg bg-background p-4 ring-1 ring-foreground/10"
      )}
    >
      <p aria-hidden="true" className="text-sm font-medium text-foreground">
        {label}
      </p>
      <div className="flex gap-2">
        {ACCENTS.map((a) => (
          <Radio.Root
            key={a.id}
            value={themeValue(mode, a.id)}
            aria-label={`${label}, ${a.label.toLowerCase()}`}
            className={cn(
              "hit-44 relative size-6 cursor-pointer rounded-full outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring/30",
              "data-checked:ring-2 data-checked:ring-foreground data-checked:ring-offset-2 data-checked:ring-offset-background",
              a.swatch
            )}
          >
            <Radio.Indicator className="absolute inset-0 flex items-center justify-center">
              {/* primary-foreground is near-white in both themes, which is
                  what a light glyph on a mid-tone swatch needs. */}
              <Check
                aria-hidden="true"
                strokeWidth={2}
                className="size-3.5 text-primary-foreground"
              />
            </Radio.Indicator>
          </Radio.Root>
        ))}
      </div>
    </div>
  );
}

export function AppearanceSection() {
  const [mode, setMode] = usePref("themeMode");
  const [accent, setAccent] = usePref("themeAccent");
  const [textSize, setTextSize] = usePref("textSize");
  const [reduceMotion, setReduceMotion] = usePref("reduceMotion");

  const themeId = React.useId();

  function pick(value: unknown) {
    const [m, a] = String(value).split(":") as [Prefs["themeMode"], Accent];
    if (!MODES.some((x) => x.id === m) || !ACCENTS.some((x) => x.id === a)) return;
    setMode(m);
    setAccent(a);
  }

  return (
    <section>
      <SectionHeading>Appearance</SectionHeading>
      <FieldStack className="max-w-[560px]">
        <div>
          <p id={themeId} className="text-sm font-medium text-foreground">
            Theme
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Dark or light, in one of six accents.
          </p>
          <RadioGroup
            aria-labelledby={themeId}
            value={themeValue(mode, accent)}
            onValueChange={pick}
            className="mt-3 flex flex-col gap-2"
          >
            {MODES.map((m) => (
              <SwatchRow key={m.id} mode={m.id} label={m.label} />
            ))}
          </RadioGroup>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground">Text size</p>
          <RadioGroup
            value={textSize}
            onValueChange={(v) => setTextSize(v as Prefs["textSize"])}
            className="mt-3 flex flex-col gap-2"
          >
            {TEXT_SIZES.map((s) => (
              <Label
                key={s.id}
                // Base UI stamps a bare data-checked, not data-state.
                className="flex cursor-pointer items-center gap-3 rounded-lg p-3 ring-1 ring-foreground/10 has-data-checked:ring-violet-text/50"
              >
                <RadioGroupItem value={s.id} />
                <span className="text-sm text-foreground">{s.label}</span>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {s.hint}
                </span>
              </Label>
            ))}
          </RadioGroup>
        </div>

        <SettingRow
          title="Reduce motion"
          description="Turns off transitions and animations. Your system setting is already honored."
        >
          <Switch
            checked={reduceMotion}
            onCheckedChange={setReduceMotion}
            aria-label="Reduce motion"
          />
        </SettingRow>

        <PrefsFooter
          keys={APPEARANCE_KEYS}
          done="Appearance is back to its defaults"
        />
      </FieldStack>
    </section>
  );
}
