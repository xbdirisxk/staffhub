// How far a person has got through signing in.
// - "signed-out": no session.
// - "password-only": the password was accepted, the two-step code not yet.
// - "full": the password and the two-step code were both accepted.
export type SignInLevel = "signed-out" | "password-only" | "full";

// The few facts about the signed-in person that the app uses.
export type SignedInUser = {
  id: string;
  email: string;
  // Empty when no name was stored for the person.
  name: string;
  level: "password-only" | "full";
  // When the person opened an emailed link (an invitation or a password
  // reset) to get this session, as Date.now() gives it. Null when they signed
  // in with their password instead.
  emailLinkOpenedAt: number | null;
};

// The parts of the session token (its "claims") that we read. Supabase signs
// the token, so nobody can change these.
// - aal: the sign-in level. "aal2" means the two-step code was accepted.
// - amr: how the person proved who they are, newest first. Each entry has a
//   method and the time in seconds, for example
//   { method: "otp", timestamp: 1800000000 }.
type SessionClaims = {
  sub: string;
  email?: string;
  aal?: string;
  amr?: unknown[];
  user_metadata?: Record<string, unknown>;
};

// The methods Supabase records for a session that began with an emailed link.
// Our links are recorded as "otp".
const EMAIL_LINK_METHODS = ["otp", "magiclink", "recovery"];

export function toSignedInUser(claims: SessionClaims): SignedInUser {
  let name = "";
  const storedName = claims.user_metadata?.full_name;
  if (typeof storedName === "string") {
    name = storedName;
  }

  let level: SignedInUser["level"] = "password-only";
  if (claims.aal === "aal2") {
    level = "full";
  }

  return {
    id: claims.sub,
    email: claims.email ?? "",
    name,
    level,
    emailLinkOpenedAt: findEmailLinkTime(claims.amr),
  };
}

// Looks through the sign-in record for an emailed link and returns its time
// in milliseconds. Anything it cannot read counts as "no emailed link".
function findEmailLinkTime(amr: unknown[] | undefined): number | null {
  if (!amr) {
    return null;
  }

  for (const entry of amr) {
    if (typeof entry !== "object" || entry === null) {
      continue;
    }

    const { method, timestamp } = entry as {
      method?: unknown;
      timestamp?: unknown;
    };

    if (typeof method !== "string" || typeof timestamp !== "number") {
      continue;
    }

    if (EMAIL_LINK_METHODS.includes(method)) {
      return timestamp * 1000;
    }
  }

  return null;
}
