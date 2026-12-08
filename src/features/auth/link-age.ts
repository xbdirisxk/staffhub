import { RESET_LINK_MINUTES } from "./constants";

// Two checks that keep a password reset short-lived.

// Our server's clock and Supabase's never agree exactly. A time up to this
// far in the future is still believed.
const CLOCK_DIFFERENCE_MINUTES = 1;

// True when a password reset link was emailed too long ago to be used.
//
// Supabase has one timer for every emailed link, and it is set to 24 hours for
// invitations. Reset links must stop sooner, so we check their age ourselves.
// A missing or unreadable time counts as too old.
export function isResetLinkTooOld(
  sentAt: string | undefined,
  now: Date,
): boolean {
  if (!sentAt) {
    return true;
  }

  const sentAtTime = Date.parse(sentAt);
  if (Number.isNaN(sentAtTime)) {
    return true;
  }

  const ageInMinutes = (now.getTime() - sentAtTime) / 60_000;

  // A time well in the future cannot be right, so it is not trusted.
  if (ageInMinutes < -CLOCK_DIFFERENCE_MINUTES) {
    return true;
  }

  return ageInMinutes > RESET_LINK_MINUTES;
}

// True when the person may save a new password without typing the old one.
//
// That is only allowed for a short time after opening an emailed link. The
// time comes from the signed session token (see session-user.ts), so it
// cannot be faked from the browser. Null means the person signed in with a
// password, not a link.
export function canSetNewPassword(
  emailLinkOpenedAt: number | null,
  now: Date,
): boolean {
  if (emailLinkOpenedAt === null) {
    return false;
  }

  const minutesSinceOpened = (now.getTime() - emailLinkOpenedAt) / 60_000;
  return minutesSinceOpened <= RESET_LINK_MINUTES;
}
