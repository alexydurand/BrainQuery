import { DEFAULT_SESSION_SIZE } from "./core/session";

// Per-device preferences: localStorage is enough (not synced, not critical).
export type Theme = "system" | "light" | "dark";
export type Settings = { sessionSize: number; theme: Theme };

const KEY = "brainquery.settings";
const DEFAULTS: Settings = { sessionSize: DEFAULT_SESSION_SIZE, theme: "system" };

export function loadSettings(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // private mode: the setting lasts for this visit only
  }
}

export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  // the phone's status bar and browser chrome follow the app's background
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121214" : "#fafaf8");
}

// Courses opened on this device (not synced: answering a question also counts as reading its course).
const READ_KEY = "brainquery.read";

export function loadRead(): string[] {
  try {
    return JSON.parse(localStorage.getItem(READ_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveRead(ids: string[]) {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(ids));
  } catch {
    // private mode: kept for this visit only
  }
}
