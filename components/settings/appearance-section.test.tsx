import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_PREFS, readPref, writePref } from "@/lib/local-prefs";

import { AppearanceSection } from "./appearance-section";

const toast = vi.fn();
vi.mock("sonner", () => ({ toast: (...a: unknown[]) => toast(...a) }));

describe("AppearanceSection", () => {
  beforeEach(() => {
    window.localStorage.clear();
    toast.mockReset();
  });

  it("saves the mode and accent picked from a swatch", async () => {
    const user = userEvent.setup();
    render(<AppearanceSection />);
    await user.click(screen.getByRole("radio", { name: "Light, blue" }));
    expect(readPref("themeMode")).toBe("light");
    expect(readPref("themeAccent")).toBe("blue");
    expect(screen.getByRole("radio", { name: "Light, blue" })).toHaveAttribute(
      "aria-checked",
      "true"
    );
  });

  it("offers the twelve themes as one choice", async () => {
    const user = userEvent.setup();
    render(<AppearanceSection />);
    const theme = screen.getByRole("radiogroup", { name: "Theme" });
    const swatches = within(theme).getAllByRole("radio");
    expect(swatches).toHaveLength(12);
    const checked = () =>
      swatches.filter((r) => r.getAttribute("aria-checked") === "true");
    expect(checked().map((r) => r.getAttribute("aria-label"))).toEqual(["Dark, violet"]);

    await user.click(screen.getByRole("radio", { name: "Light, green" }));
    expect(checked().map((r) => r.getAttribute("aria-label"))).toEqual(["Light, green"]);
  });

  it("previews light on a light chip even inside the dark app", () => {
    render(<AppearanceSection />);
    expect(screen.getByRole("radio", { name: "Light, violet" }).closest(".light")).not.toBeNull();
    expect(screen.getByRole("radio", { name: "Dark, violet" }).closest(".dark")).not.toBeNull();
  });

  // #91: the options said Compact, Default and Large with no size attached.
  it("labels each text size with its size", () => {
    render(<AppearanceSection />);
    for (const [name, size] of [
      ["Compact", "15 px"],
      ["Default", "16 px"],
      ["Large", "18 px"],
    ]) {
      expect(screen.getByRole("radio", { name: new RegExp(name) })).toBeInTheDocument();
      expect(screen.getByText(size)).toBeInTheDocument();
    }
  });

  it("saves the text size and reduce motion", async () => {
    const user = userEvent.setup();
    render(<AppearanceSection />);
    await user.click(screen.getByText("Large"));
    expect(readPref("textSize")).toBe("large");
    await user.click(screen.getByRole("switch", { name: "Reduce motion" }));
    expect(readPref("reduceMotion")).toBe(true);
  });

  it("puts only the appearance back to its defaults", async () => {
    writePref("themeMode", "light");
    writePref("themeAccent", "red");
    writePref("textSize", "large");
    writePref("reduceMotion", true);
    writePref("scoringSystem", "ten");
    const user = userEvent.setup();
    render(<AppearanceSection />);

    await user.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(readPref("themeMode")).toBe(DEFAULT_PREFS.themeMode);
    expect(readPref("themeAccent")).toBe(DEFAULT_PREFS.themeAccent);
    expect(readPref("textSize")).toBe(DEFAULT_PREFS.textSize);
    expect(readPref("reduceMotion")).toBe(DEFAULT_PREFS.reduceMotion);
    expect(readPref("scoringSystem")).toBe("ten");
    expect(toast).toHaveBeenCalledWith("Appearance is back to its defaults");
  });

  it("no longer says the choices do nothing yet", () => {
    render(<AppearanceSection />);
    expect(screen.queryByText(/apply when theming/i)).toBeNull();
    expect(screen.queryByText(/unlock when theming/i)).toBeNull();
  });
});
