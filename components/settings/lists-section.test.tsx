import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_PREFS, readPref, writePref } from "@/lib/local-prefs";

import { ListsSection } from "./lists-section";

const toast = vi.fn();
vi.mock("sonner", () => ({
  toast: (...args: unknown[]) => toast(...args),
}));
const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("ListsSection", () => {
  beforeEach(() => {
    window.localStorage.clear();
    toast.mockReset();
    push.mockReset();
  });

  it("names each activity row by its status, all on by default", () => {
    render(<ListsSection />);
    expect(screen.getByText("Recent activity")).toBeInTheDocument();
    for (const label of [
      "Watching",
      "Planning",
      "Completed",
      "Rewatching",
      "Paused",
      "Dropped",
    ]) {
      expect(screen.getByRole("checkbox", { name: label })).toBeChecked();
    }
  });

  it("persists an activity checkbox toggle", async () => {
    const user = userEvent.setup();
    render(<ListsSection />);
    await user.click(screen.getByRole("checkbox", { name: "Paused" }));
    await waitFor(() => expect(readPref("activityFeed")["paused"]).toBe(false));
  });

  it("chooses the library layout", async () => {
    const user = userEvent.setup();
    render(<ListsSection />);
    await user.click(screen.getByRole("combobox", { name: "Library layout" }));
    await user.click(await screen.findByRole("option", { name: "Compact" }));
    expect(readPref("libraryView")).toBe("compact");
  });

  it("shows a sample score in the chosen system", () => {
    writePref("scoringSystem", "stars");
    render(<ListsSection />);
    expect(screen.getByText(/An 88 out of 100 shows as/)).toBeInTheDocument();
    expect(screen.getByText("4 out of 5 stars")).toBeInTheDocument();
  });

  it("puts the list choices back to their defaults, and nothing else", async () => {
    writePref("scoringSystem", "ten");
    writePref("listOrder", "title");
    writePref("combineLists", false);
    writePref("libraryView", "list");
    writePref("activityFeed", { paused: false });
    writePref("themeMode", "light");
    const user = userEvent.setup();
    render(<ListsSection />);

    await user.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(readPref("scoringSystem")).toBe(DEFAULT_PREFS.scoringSystem);
    expect(readPref("listOrder")).toBe(DEFAULT_PREFS.listOrder);
    expect(readPref("combineLists")).toBe(DEFAULT_PREFS.combineLists);
    expect(readPref("libraryView")).toBe(DEFAULT_PREFS.libraryView);
    expect(readPref("activityFeed")).toEqual(DEFAULT_PREFS.activityFeed);
    expect(readPref("themeMode")).toBe("light");
    expect(toast).toHaveBeenCalledWith("List settings are back to their defaults");
  });

  it("forgets the filters Explore, Find and the top lists remembered", async () => {
    writePref("exploreFilters", { ...DEFAULT_PREFS.exploreFilters, genres: ["18"] });
    writePref("findMedia", "movie");
    writePref("browseFilters", { watched: "hide", anime: true });
    writePref("scoringSystem", "ten");
    const user = userEvent.setup();
    render(<ListsSection />);

    await user.click(screen.getByRole("button", { name: "Forget filters" }));
    expect(readPref("exploreFilters")).toEqual(DEFAULT_PREFS.exploreFilters);
    expect(readPref("findMedia")).toBe(DEFAULT_PREFS.findMedia);
    expect(readPref("browseFilters")).toEqual(DEFAULT_PREFS.browseFilters);
    expect(readPref("scoringSystem")).toBe("ten");
    expect(toast).toHaveBeenCalledWith("Filters forgotten");
  });

  it("keeps the delete and reset actions out of the everyday choices", () => {
    render(<ListsSection />);
    expect(screen.queryByRole("button", { name: "Delete film list" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset film scores" })).toBeNull();
  });

  it("asks before redoing the taste, then goes on the client", async () => {
    const user = userEvent.setup();
    render(<ListsSection />);

    await user.click(screen.getByRole("button", { name: "Redo" }));
    expect(await screen.findByText(/Nothing is erased/)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Start the deck" }));
    expect(push).toHaveBeenCalledWith("/onboarding/rate?redo=1");
  });
});
