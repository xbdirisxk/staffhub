import { describe, expect, test } from "vitest";

import { withSessionCookieProtection } from "./session-cookie";

describe("withSessionCookieProtection", () => {
  test("hides the cookie from page scripts, even if Supabase says otherwise", () => {
    const options = withSessionCookieProtection(
      { httpOnly: false, path: "/", sameSite: "lax" },
      true,
    );

    expect(options).toEqual({
      httpOnly: true,
      secure: true,
      path: "/",
      sameSite: "lax",
    });
  });

  test("keeps Supabase's other settings, such as the age that deletes a cookie", () => {
    const options = withSessionCookieProtection({ maxAge: 0, path: "/" }, true);

    expect(options).toEqual({
      maxAge: 0,
      path: "/",
      httpOnly: true,
      secure: true,
    });
  });

  test("does not ask for https on a developer's machine", () => {
    const options = withSessionCookieProtection({ path: "/" }, false);

    expect(options.httpOnly).toBe(true);
    expect(options.secure).toBe(false);
  });

  test("works when Supabase gives no settings", () => {
    expect(withSessionCookieProtection(undefined, true)).toEqual({
      httpOnly: true,
      secure: true,
    });
  });
});
