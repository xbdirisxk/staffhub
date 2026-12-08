import type { SignInLevel } from "./session-user";

// Decides what a request may see, from its address and from how far the
// person has got through signing in. The proxy asks this on every request.
//
// This is only the first check. Every page, Route Handler and Server Action
// still checks the user itself.

export type AccessDecision =
  | { kind: "allow" }
  | { kind: "redirect"; to: string }
  // For data addresses: answer "not signed in" instead of sending a page.
  | { kind: "refuse" };

// Pages anyone may open.
const PUBLIC_PAGES = [
  "/sign-in",
  "/forgot-password",
  "/auth/confirm",
  "/accept-invite/expired",
  "/reset-password/expired",
];

// Pages for a person who is part of the way through signing in.
const SIGN_IN_STEP_PAGES = [
  "/sign-in/two-step",
  "/accept-invite",
  "/accept-invite/two-step",
  "/reset-password",
];

// Pages a fully signed-in person has no use for. They are sent home instead.
const PAGES_ONLY_FOR_SIGNING_IN = [
  "/sign-in",
  "/sign-in/two-step",
  "/forgot-password",
  "/accept-invite",
  "/accept-invite/two-step",
];

export function decideAccess(
  pathname: string,
  level: SignInLevel,
): AccessDecision {
  const isDataAddress = pathname.startsWith("/api/");

  if (level === "full") {
    if (PAGES_ONLY_FOR_SIGNING_IN.includes(pathname)) {
      return { kind: "redirect", to: "/" };
    }
    return { kind: "allow" };
  }

  // From here on the person is signed out, or has only passed the password step.
  if (isDataAddress) {
    return { kind: "refuse" };
  }

  if (PUBLIC_PAGES.includes(pathname)) {
    return { kind: "allow" };
  }

  if (level === "password-only") {
    if (SIGN_IN_STEP_PAGES.includes(pathname)) {
      return { kind: "allow" };
    }
    return { kind: "redirect", to: "/sign-in/two-step" };
  }

  return { kind: "redirect", to: "/sign-in" };
}
