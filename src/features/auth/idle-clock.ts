import { IDLE_SIGN_OUT_MINUTES } from "./constants";

// The browser's record of when the person last used the app. It is kept in
// the browser's storage, so every open tab shares it and it is still there
// after the browser is closed and opened again.
//
// CareHub uses a different key, so the two apps' clocks never mix on a
// computer that has both open.

const LAST_ACTIVE_KEY = "staffhub-last-active";

// True when the person has not used the app for the idle limit or longer.
// Both times are in milliseconds, as Date.now() gives them.
export function isIdleTooLong(lastActiveAt: number, now: number): boolean {
  const idleMinutes = (now - lastActiveAt) / 60_000;
  return idleMinutes >= IDLE_SIGN_OUT_MINUTES;
}

// Records that the person is using the app right now.
export function markActive(): void {
  try {
    window.localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  } catch {
    // Storage can be switched off in the browser. The timer still works for
    // this tab, from the time the page opened.
  }
}

// When the person last used the app, or null when nothing is recorded.
export function readLastActive(): number | null {
  try {
    const stored = window.localStorage.getItem(LAST_ACTIVE_KEY);
    if (!stored) {
      return null;
    }
    const lastActiveAt = Number(stored);
    if (Number.isNaN(lastActiveAt)) {
      return null;
    }
    return lastActiveAt;
  } catch {
    return null;
  }
}
