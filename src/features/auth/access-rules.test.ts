import { describe, expect, test } from "vitest";

import { decideAccess } from "./access-rules";

describe("a signed-out person", () => {
  test("can open the sign-in page", () => {
    expect(decideAccess("/sign-in", "signed-out")).toEqual({ kind: "allow" });
  });

  test("can open the forgot-password page", () => {
    expect(decideAccess("/forgot-password", "signed-out")).toEqual({
      kind: "allow",
    });
  });

  test("can open the page an emailed link leads to", () => {
    expect(decideAccess("/auth/confirm", "signed-out")).toEqual({
      kind: "allow",
    });
  });

  test("can open both link-expired pages", () => {
    expect(decideAccess("/accept-invite/expired", "signed-out")).toEqual({
      kind: "allow",
    });
    expect(decideAccess("/reset-password/expired", "signed-out")).toEqual({
      kind: "allow",
    });
  });

  test("is sent to sign in from the home page", () => {
    expect(decideAccess("/", "signed-out")).toEqual({
      kind: "redirect",
      to: "/sign-in",
    });
  });

  test("is sent to sign in from any other page", () => {
    expect(decideAccess("/clients/123", "signed-out")).toEqual({
      kind: "redirect",
      to: "/sign-in",
    });
  });

  test("is sent to sign in from the two-step page", () => {
    expect(decideAccess("/sign-in/two-step", "signed-out")).toEqual({
      kind: "redirect",
      to: "/sign-in",
    });
  });

  test("is sent to sign in from the create-password page", () => {
    expect(decideAccess("/accept-invite", "signed-out")).toEqual({
      kind: "redirect",
      to: "/sign-in",
    });
  });

  test("is refused by a data address", () => {
    expect(decideAccess("/api/auth/me", "signed-out")).toEqual({
      kind: "refuse",
    });
  });
});

describe("a person who has only passed the password step", () => {
  test("can open the two-step page", () => {
    expect(decideAccess("/sign-in/two-step", "password-only")).toEqual({
      kind: "allow",
    });
  });

  test("can open the pages for setting up an account", () => {
    expect(decideAccess("/accept-invite", "password-only")).toEqual({
      kind: "allow",
    });
    expect(decideAccess("/accept-invite/two-step", "password-only")).toEqual({
      kind: "allow",
    });
  });

  test("can open the new-password page", () => {
    expect(decideAccess("/reset-password", "password-only")).toEqual({
      kind: "allow",
    });
  });

  test("can go back to the sign-in page", () => {
    expect(decideAccess("/sign-in", "password-only")).toEqual({
      kind: "allow",
    });
  });

  test("is sent to the two-step page from the home page", () => {
    expect(decideAccess("/", "password-only")).toEqual({
      kind: "redirect",
      to: "/sign-in/two-step",
    });
  });

  test("is sent to the two-step page from any other page", () => {
    expect(decideAccess("/clients/123", "password-only")).toEqual({
      kind: "redirect",
      to: "/sign-in/two-step",
    });
  });

  test("is refused by a data address", () => {
    expect(decideAccess("/api/auth/me", "password-only")).toEqual({
      kind: "refuse",
    });
  });
});

describe("a fully signed-in person", () => {
  test("can open the home page", () => {
    expect(decideAccess("/", "full")).toEqual({ kind: "allow" });
  });

  test("can open any other page", () => {
    expect(decideAccess("/clients/123", "full")).toEqual({ kind: "allow" });
  });

  test("can use a data address", () => {
    expect(decideAccess("/api/auth/me", "full")).toEqual({ kind: "allow" });
  });

  test("can open the new-password page, to finish a reset", () => {
    expect(decideAccess("/reset-password", "full")).toEqual({ kind: "allow" });
  });

  test("can open an emailed link", () => {
    expect(decideAccess("/auth/confirm", "full")).toEqual({ kind: "allow" });
  });

  test("is sent home from the sign-in page", () => {
    expect(decideAccess("/sign-in", "full")).toEqual({
      kind: "redirect",
      to: "/",
    });
  });

  test("is sent home from the two-step page", () => {
    expect(decideAccess("/sign-in/two-step", "full")).toEqual({
      kind: "redirect",
      to: "/",
    });
  });

  test("is sent home from the account setup pages", () => {
    expect(decideAccess("/accept-invite", "full")).toEqual({
      kind: "redirect",
      to: "/",
    });
    expect(decideAccess("/accept-invite/two-step", "full")).toEqual({
      kind: "redirect",
      to: "/",
    });
  });
});
