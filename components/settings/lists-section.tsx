"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ScoreValue } from "@/components/klyvi/score-value";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_PREFS,
  resetPrefs,
  usePref,
  type Prefs,
} from "@/lib/local-prefs";
import { STATUS_LABELS, type TrackingStatus } from "@/lib/types";

import { FieldStack, PrefsFooter, SectionHeading, SettingRow } from "./section";

const SCORING: Record<Prefs["scoringSystem"], string> = {
  hundred: "100 point",
  ten: "10 point",
  stars: "5 star",
  smiley: "3 smiley",
};

const ORDERS: Record<Prefs["listOrder"], string> = {
  updated: "Last updated",
  title: "Title",
  score: "Score",
  added: "Last added",
};

const LAYOUTS: Record<Prefs["libraryView"], string> = {
  grid: "Grid",
  list: "List",
  compact: "Compact",
};

/** One activity switch per status, in the order statuses read everywhere. */
const ACTIVITY = Object.keys(STATUS_LABELS) as TrackingStatus[];

/** What Reset to defaults puts back on this pane. */
const LIST_KEYS = [
  "scoringSystem",
  "listOrder",
  "combineLists",
  "libraryView",
  "activityFeed",
] as const satisfies readonly (keyof Prefs)[];

/** The filters other screens remember between visits. */
const FILTER_KEYS = [
  "exploreFilters",
  "findMedia",
  "browseFilters",
] as const satisfies readonly (keyof Prefs)[];

/**
 * Redo asks first, since it starts the rating deck over, and says plainly
 * what happens to the taste Klyvi has already learned.
 */
function RedoTaste() {
  const router = useRouter();
  return (
    <AlertDialog>
      <AlertDialogTrigger
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <RotateCcw aria-hidden="true" data-icon="inline-start" />
        Redo
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Redo your taste?</AlertDialogTitle>
          <AlertDialogDescription>
            You&apos;ll go through the rating deck again from the first card.
            Your new answers add to what Klyvi already knows from your ratings
            and library. Nothing is erased, and your library is not touched.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => router.push("/onboarding/rate?redo=1")}
          >
            Start the deck
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ListsSection() {
  const [scoring, setScoring] = usePref("scoringSystem");
  const [order, setOrder] = usePref("listOrder");
  const [combine, setCombine] = usePref("combineLists");
  const [layout, setLayout] = usePref("libraryView");
  const [feed, setFeed] = usePref("activityFeed");

  return (
    <section>
      <SectionHeading>Lists</SectionHeading>
      <FieldStack>
        <SettingRow
          title="Combine films and TV"
          description="One library list. Turned off, the library splits into Films and TV tabs."
        >
          <Switch
            checked={combine}
            onCheckedChange={setCombine}
            aria-label="Combine films and TV"
          />
        </SettingRow>

        <SettingRow
          title="Library layout"
          description="How the library opens. Its view buttons change it too."
        >
          <Select
            value={layout}
            onValueChange={(v) =>
              setLayout((v ?? DEFAULT_PREFS.libraryView) as Prefs["libraryView"])
            }
            items={LAYOUTS}
          >
            <SelectTrigger aria-label="Library layout" className="min-w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LAYOUTS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow
          title="Default list order"
          description="How the library sorts before you touch it."
        >
          <Select
            value={order}
            onValueChange={(v) =>
              setOrder((v ?? DEFAULT_PREFS.listOrder) as Prefs["listOrder"])
            }
            items={ORDERS}
          >
            <SelectTrigger aria-label="Default list order" className="min-w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ORDERS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow
          title="Scoring system"
          description={
            <>
              Changes how scores show, not what is saved. An 88 out of 100
              shows as{" "}
              <ScoreValue score={88} className="font-medium text-foreground" />.
            </>
          }
        >
          <Select
            value={scoring}
            onValueChange={(v) =>
              setScoring(
                (v ?? DEFAULT_PREFS.scoringSystem) as Prefs["scoringSystem"]
              )
            }
            items={SCORING}
          >
            <SelectTrigger aria-label="Scoring system" className="min-w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SCORING).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow
          title="Redo my taste"
          description="Runs the rating deck again. Your library is not touched."
        >
          <RedoTaste />
        </SettingRow>

        <div>
          <p className="text-sm font-medium text-foreground">Recent activity</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Which updates show on Home and your profile.
          </p>
          <div className="mt-2 flex flex-col">
            {ACTIVITY.map((status) => (
              <Label
                key={status}
                className="min-h-11 cursor-pointer gap-3 font-normal text-foreground"
              >
                {/* The wrapping Label names it. An aria-label on top
                    would double the accessible name. */}
                <Checkbox
                  checked={feed[status] ?? true}
                  onCheckedChange={(next) =>
                    setFeed({ ...feed, [status]: next === true })
                  }
                />
                {STATUS_LABELS[status]}
              </Label>
            ))}
          </div>
        </div>

        <SettingRow
          title="Remembered filters"
          description="Explore, Find and the top lists keep the filters you last used."
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetPrefs(FILTER_KEYS);
              toast("Filters forgotten");
            }}
          >
            Forget filters
          </Button>
        </SettingRow>

        <PrefsFooter
          keys={LIST_KEYS}
          done="List settings are back to their defaults"
        />
      </FieldStack>
    </section>
  );
}
