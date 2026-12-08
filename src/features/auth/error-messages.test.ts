import { describe, expect, test } from "vitest";

import {
  codeErrorMessage,
  passwordErrorMessage,
  signInErrorMessage,
} from "./error-messages";

describe("signInErrorMessage", () => {
  test("says the email or password is wrong for a wrong password", () => {
    expect(signInErrorMessage("invalid_credentials")).toBe(
      "Email or password is incorrect. Check both and try again.",
    );
  });

  test("gives a deactivated account the same message as a wrong password", () => {
    expect(signInErrorMessage("user_banned")).toBe(
      signInErrorMessage("invalid_credentials"),
    );
  });

  test("gives an unaccepted invitation the same message as a wrong password", () => {
    expect(signInErrorMessage("email_not_confirmed")).toBe(
      signInErrorMessage("invalid_credentials"),
    );
  });

  test("asks the person to wait after too many attempts", () => {
    expect(signInErrorMessage("over_request_rate_limit")).toBe(
      "Too many attempts. Wait a few minutes, then try again.",
    );
  });

  test("gives a general message for an unknown problem", () => {
    expect(signInErrorMessage("unexpected_failure")).toBe(
      "Something went wrong. Please try again.",
    );
    expect(signInErrorMessage(undefined)).toBe(
      "Something went wrong. Please try again.",
    );
  });
});

describe("codeErrorMessage", () => {
  test("says the code is not right for a wrong code", () => {
    expect(codeErrorMessage("mfa_verification_failed")).toBe(
      "That code is not right. Check it and try again.",
    );
  });

  test("says the code has expired for an old code", () => {
    expect(codeErrorMessage("mfa_challenge_expired")).toBe(
      "That code has expired. Enter the newest code.",
    );
  });

  test("asks the person to wait after too many attempts", () => {
    expect(codeErrorMessage("over_request_rate_limit")).toBe(
      "Too many attempts. Wait a minute, then try again.",
    );
  });

  test("gives a general message for an unknown problem", () => {
    expect(codeErrorMessage(undefined)).toBe(
      "We could not check that code. Try again.",
    );
  });
});

describe("passwordErrorMessage", () => {
  test("says the password is too common for a weak or leaked password", () => {
    expect(passwordErrorMessage("weak_password")).toBe(
      "This password is too common. Choose one that is harder to guess.",
    );
  });

  test("asks for a new password when it is the same as the current one", () => {
    expect(passwordErrorMessage("same_password")).toBe(
      "This is your current password. Choose a new one.",
    );
  });

  test("gives a general message for an unknown problem", () => {
    expect(passwordErrorMessage(undefined)).toBe(
      "We could not save that password. Try again.",
    );
  });
});
