// Numbers the sign-in screens show to the user, and the server enforces.
// Both sides read them from this file, so they cannot drift apart.

export const MIN_PASSWORD_LENGTH = 12;

// 12 hours (ADR-026). The server's own idle limit must be about 10 minutes
// longer than this, or it ends the session first
// (auth.sessions.inactivity_timeout in supabase/config.toml). Change both
// together.
export const IDLE_SIGN_OUT_MINUTES = 720;

// Checked by our own code: see link-age.ts. It is both how old a reset link
// may be when it is opened, and how long the person then has to save a new
// password.
export const RESET_LINK_MINUTES = 30;

// Set in Supabase (auth.email.otp_expiry in supabase/config.toml), which
// allows 24 hours at most. Change both together.
export const INVITE_LINK_HOURS = 24;
