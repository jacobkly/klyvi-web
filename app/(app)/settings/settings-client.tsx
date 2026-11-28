"use client";

import * as React from "react";

import { useSession } from "@/components/auth/auth-provider";
import { AccountSection } from "@/components/settings/account-section";
import { AppearanceSection } from "@/components/settings/appearance-section";
import { DataSection } from "@/components/settings/data-section";
import { DeleteSection } from "@/components/settings/delete-section";
import { ListsSection } from "@/components/settings/lists-section";
import { NotificationsSection } from "@/components/settings/notifications-section";
import { ProfileSection } from "@/components/settings/profile-section";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { readSection, type SectionId } from "@/lib/settings-sections";
import { cn } from "@/lib/utils";


const SECTIONS: {
  group: string;
  items: { id: SectionId; label: string }[];
}[] = [
  {
    group: "Account",
    items: [
      { id: "profile", label: "Profile" },
      { id: "account", label: "Account" },
    ],
  },
  {
    group: "Preferences",
    items: [
      { id: "appearance", label: "Appearance" },
      { id: "lists", label: "Lists" },
      { id: "notifications", label: "Notifications" },
    ],
  },
  {
    group: "Data",
    items: [
      { id: "data", label: "Your data" },
      { id: "delete", label: "Delete account" },
    ],
  },
];

/** The url a section lives at. Profile is the page itself. */
function sectionHref(id: SectionId): string {
  return id === "profile" ? "/settings" : `/settings?section=${id}`;
}

/** A click the browser should handle itself: a new tab, a new window. */
function isModified(e: React.MouseEvent): boolean {
  return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}

/** Stands in for a section that needs the profile, until it arrives. */
function SectionSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <span className="sr-only">Loading your settings</span>
      <Skeleton className="h-7 w-40 rounded-lg" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32 rounded-lg" />
          <Skeleton className="h-9 w-full max-w-[440px] rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/**
 * Settings shell, modelled on the GitHub reference: identity block above a
 * grouped rail, active item carrying a filled row plus a 2px violet bar,
 * sections split into components/settings/*. Mobile collapses the rail to
 * horizontal scrolling tabs.
 */
export function SettingsClient({
  initialSection = "profile",
}: {
  initialSection?: SectionId;
}) {
  // The session already holds the profile, so Settings reads it from there
  // rather than fetching its own. Saves return the new row, which goes back
  // into the session, so greetings update without a reload.
  const {
    user,
    profile: me,
    profileFailed: loadFailed,
    reloadProfile: retry,
    setProfile: onProfileSaved,
  } = useSession();
  const [active, setActiveState] = React.useState<SectionId>(initialSection);
  const tabsRef = React.useRef<HTMLDivElement>(null);

  // Each section has its own url, so a link, a reload and Back all land on it.
  // The links are real, so a new tab or a copied link works too. A plain
  // click swaps the section here instead of loading the page again.
  const setActive = (id: SectionId) => {
    if (id === active) return;
    setActiveState(id);
    window.history.pushState(null, "", sectionHref(id));
  };
  const open = (id: SectionId) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isModified(e)) return;
    e.preventDefault();
    setActive(id);
  };
  React.useEffect(() => {
    const onPop = () =>
      setActiveState(
        readSection(new URLSearchParams(window.location.search).get("section"))
      );
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // On a phone the open tab can sit past the edge of the row, so it is
  // scrolled into view, on arrival and on each change.
  React.useEffect(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    tab?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  const avatarSrc = me?.avatarUrl ?? null;

  // The profile and notification forms start from the loaded profile. Shown
  // blank after a failed load, a save would overwrite the real one, and shown
  // before it arrives, they would claim choices nobody has read yet.
  const loadError = (
    <div className="flex flex-col items-start gap-3 py-8">
      <p role="alert" className="text-[15px] font-semibold text-foreground">
        Could not load your settings.
      </p>
      <p className="text-sm text-muted-foreground">
        Klyvi did not answer in time. Nothing you saved before is lost.
      </p>
      <Button variant="secondary" onClick={retry}>
        Try again
      </Button>
    </div>
  );
  const needsProfile = (section: React.ReactNode) =>
    loadFailed ? loadError : me ? section : <SectionSkeleton />;

  const sections: Record<SectionId, React.ReactNode> = {
    profile: needsProfile(<ProfileSection me={me} onSaved={onProfileSaved} />),
    account: <AccountSection onOpenData={() => setActive("data")} />,
    appearance: <AppearanceSection />,
    lists: <ListsSection />,
    notifications: needsProfile(
      <NotificationsSection me={me} onSaved={onProfileSaved} />
    ),
    data: <DataSection />,
    delete: <DeleteSection />,
  };

  const rail = (
    <nav aria-label="Settings" className="flex flex-col gap-6">
      {SECTIONS.map((s) => (
        <div key={s.group}>
          <p className="mb-2 px-3 text-xs text-muted-foreground">{s.group}</p>
          <div className="flex flex-col gap-1">
            {s.items.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={sectionHref(item.id)}
                  onClick={open(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "tap-target relative flex min-h-9 w-full items-center rounded-lg px-3 text-left text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30",
                    isActive
                      ? "bg-muted font-medium text-foreground before:absolute before:top-2 before:bottom-2 before:left-0 before:w-0.5 before:rounded-full before:bg-violet-text"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <main className="mx-auto w-full max-w-[1100px] px-4 py-8 md:px-6">
      {/* The name and email wait for the account rather than standing in
          with a placeholder that then swaps. */}
      <div className="mb-8 flex items-center gap-3">
        <Avatar className="size-10">
          {avatarSrc ? <AvatarImage src={avatarSrc} alt="" /> : null}
          <AvatarFallback>
            {me ? me.username.charAt(0).toUpperCase() : null}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1">
          {me ? (
            <p className="truncate text-sm font-semibold text-foreground">
              {me.username}
            </p>
          ) : (
            <Skeleton aria-hidden="true" className="h-4 w-32 rounded-lg" />
          )}
          {user?.email ? (
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          ) : (
            <Skeleton aria-hidden="true" className="h-3 w-40 rounded-lg" />
          )}
        </div>
      </div>

      {/* Mobile: rail becomes horizontal scrolling tabs. */}
      <nav aria-label="Settings sections" className="mb-6 md:hidden">
        <div ref={tabsRef} className="flex gap-2 overflow-x-auto pb-2">
          {SECTIONS.flatMap((s) => s.items).map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={sectionHref(item.id)}
                onClick={open(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: isActive ? "secondary" : "ghost",
                    size: "sm",
                  }),
                  "tap-target shrink-0"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>

      <div className="flex gap-12">
        <aside className="hidden w-56 shrink-0 md:block">{rail}</aside>

        <div className="min-w-0 flex-1">
          {sections[active]}
          <Separator className="mt-12 md:hidden" />
        </div>
      </div>
    </main>
  );
}
