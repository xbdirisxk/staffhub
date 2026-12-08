import { describe, expect, test } from "vitest";

import { toSignedInUser } from "./session-user";

describe("toSignedInUser", () => {
  test("reads the id, email and name from the claims", () => {
    const user = toSignedInUser({
      sub: "user-1",
      email: "sample.tester@example.com",
      aal: "aal2",
      user_metadata: { full_name: "Sample Tester" },
    });

    expect(user.id).toBe("user-1");
    expect(user.email).toBe("sample.tester@example.com");
    expect(user.name).toBe("Sample Tester");
  });

  test("is fully signed in when the two-step code has been accepted", () => {
    const user = toSignedInUser({ sub: "user-1", aal: "aal2" });
    expect(user.level).toBe("full");
  });

  test("is password-only when only the password has been accepted", () => {
    const user = toSignedInUser({ sub: "user-1", aal: "aal1" });
    expect(user.level).toBe("password-only");
  });

  test("is password-only when the claims do not say the level", () => {
    const user = toSignedInUser({ sub: "user-1" });
    expect(user.level).toBe("password-only");
  });

  test("has an empty name when no name was stored", () => {
    const user = toSignedInUser({ sub: "user-1", email: "a@example.com" });
    expect(user.name).toBe("");
  });

  test("ignores a stored name that is not text", () => {
    const user = toSignedInUser({
      sub: "user-1",
      user_metadata: { full_name: 42 },
    });
    expect(user.name).toBe("");
  });

  test("has an empty email when the claims have none", () => {
    const user = toSignedInUser({ sub: "user-1" });
    expect(user.email).toBe("");
  });
});

// Supabase lists how the person proved who they are in the "amr" claim,
// newest first, with the time of each in seconds. "otp" is an emailed link.
describe("toSignedInUser, when the person came from an emailed link", () => {
  test("gives the time an emailed link was opened, in milliseconds", () => {
    const user = toSignedInUser({
      sub: "user-1",
      amr: [{ method: "otp", timestamp: 1_800_000_000 }],
    });
    expect(user.emailLinkOpenedAt).toBe(1_800_000_000_000);
  });

  test("still finds the emailed link after the two-step code was accepted", () => {
    const user = toSignedInUser({
      sub: "user-1",
      aal: "aal2",
      amr: [
        { method: "totp", timestamp: 1_800_000_060 },
        { method: "otp", timestamp: 1_800_000_000 },
      ],
    });
    expect(user.emailLinkOpenedAt).toBe(1_800_000_000_000);
  });

  test("counts a recovery or magic-link sign-in as an emailed link too", () => {
    const fromRecovery = toSignedInUser({
      sub: "user-1",
      amr: [{ method: "recovery", timestamp: 1_800_000_000 }],
    });
    const fromMagicLink = toSignedInUser({
      sub: "user-1",
      amr: [{ method: "magiclink", timestamp: 1_800_000_000 }],
    });
    expect(fromRecovery.emailLinkOpenedAt).toBe(1_800_000_000_000);
    expect(fromMagicLink.emailLinkOpenedAt).toBe(1_800_000_000_000);
  });

  test("gives null for a person who signed in with a password and a code", () => {
    const user = toSignedInUser({
      sub: "user-1",
      aal: "aal2",
      amr: [
        { method: "totp", timestamp: 1_800_000_060 },
        { method: "password", timestamp: 1_800_000_000 },
      ],
    });
    expect(user.emailLinkOpenedAt).toBe(null);
  });

  test("gives null when the claims have no sign-in record", () => {
    const user = toSignedInUser({ sub: "user-1" });
    expect(user.emailLinkOpenedAt).toBe(null);
  });

  test("gives null when the sign-in record is in a shape we do not know", () => {
    const user = toSignedInUser({ sub: "user-1", amr: ["otp", "totp"] });
    expect(user.emailLinkOpenedAt).toBe(null);
  });

  test("gives null when an emailed-link entry has no usable time", () => {
    const user = toSignedInUser({
      sub: "user-1",
      amr: [{ method: "otp", timestamp: "yesterday" }],
    });
    expect(user.emailLinkOpenedAt).toBe(null);
  });
});
