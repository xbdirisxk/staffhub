"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useSignOut } from "@/features/auth/hooks";
import {
  isIdleTooLong,
  markActive,
  readLastActive,
} from "@/features/auth/idle-clock";

// How often the timer looks at the clock.
const CHECK_EVERY_MS = 15_000;
// Recording activity on every mouse move would be wasteful.
const RECORD_ACTIVITY_EVERY_MS = 5_000;
// While the person is active, tell the server this often. Each request lets
// the session renew, so long typing with no saving does not end in a
// sign-out. It is tied to auth.sessions.inactivity_timeout in
// supabase/config.toml: change both together.
const KEEP_ALIVE_EVERY_MS = 2 * 60_000;

const ACTIVITY_EVENTS = [
  "pointerdown",
  "pointermove",
  "keydown",
  "wheel",
  "scroll",
  "touchstart",
];

// Signs the person out after the idle limit with no mouse or keyboard use.
// It shows nothing. It sits in the layout of every signed-in page.
//
// The last-active time is shared by all open tabs, so working in one tab
// keeps the others signed in. It also survives closing the browser, so
// coming back after the limit signs the person out straight away.
export function IdleSignOut() {
  const router = useRouter();
  const { mutateAsync: signOut } = useSignOut();

  useEffect(() => {
    // Used when the browser's storage is switched off.
    let lastActiveInThisTab = Date.now();
    let lastRecordedAt = 0;
    let lastKeepAliveAt = Date.now();
    let isSigningOut = false;

    function lastActive(): number {
      const sharedLastActive = readLastActive();
      if (sharedLastActive === null) {
        return lastActiveInThisTab;
      }
      return sharedLastActive;
    }

    async function signOutForIdleness() {
      if (isSigningOut) {
        return;
      }
      isSigningOut = true;

      // Signing out also removes the cookie when the server has already
      // ended the session.
      const result = await signOut();
      if (!result.ok) {
        // For example, no connection yet after the computer woke up.
        // The next look at the clock tries again.
        isSigningOut = false;
        return;
      }

      router.push("/sign-in?notice=idle");
    }

    async function tellServerWeAreActive() {
      try {
        const response = await fetch("/api/auth/me");
        // The server has already ended the session.
        if (response.status === 401) {
          await signOutForIdleness();
          return;
        }
        lastKeepAliveAt = Date.now();
      } catch {
        // No connection. The next look at the clock tries again.
      }
    }

    async function checkTheClock() {
      const now = Date.now();
      const lastActiveAt = lastActive();

      if (isIdleTooLong(lastActiveAt, now)) {
        await signOutForIdleness();
        return;
      }

      const wasActiveLately = now - lastActiveAt < KEEP_ALIVE_EVERY_MS;
      const isKeepAliveDue = now - lastKeepAliveAt >= KEEP_ALIVE_EVERY_MS;
      if (wasActiveLately && isKeepAliveDue) {
        await tellServerWeAreActive();
      }
    }

    function onActivity() {
      const now = Date.now();

      // Coming back after the limit must sign out, not restart the clock.
      if (isIdleTooLong(lastActive(), now)) {
        void checkTheClock();
        return;
      }

      if (now - lastRecordedAt < RECORD_ACTIVITY_EVERY_MS) {
        return;
      }
      lastRecordedAt = now;
      lastActiveInThisTab = now;
      markActive();
    }

    function onTabShown() {
      if (document.visibilityState === "visible") {
        void checkTheClock();
      }
    }

    // Nothing recorded yet, for example in a brand-new browser: start now.
    if (readLastActive() === null) {
      markActive();
    }
    void checkTheClock();

    const timer = window.setInterval(checkTheClock, CHECK_EVERY_MS);
    // "capture" also catches scrolling inside a panel, not only the page.
    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, onActivity, {
        capture: true,
        passive: true,
      });
    }
    document.addEventListener("visibilitychange", onTabShown);

    return () => {
      window.clearInterval(timer);
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, onActivity, { capture: true });
      }
      document.removeEventListener("visibilitychange", onTabShown);
    };
  }, [router, signOut]);

  return null;
}
