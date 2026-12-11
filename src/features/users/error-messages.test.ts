import { describe, expect, test } from "vitest";

import {
  inviteErrorMessage,
  inviteRefusal,
  NEUTRAL_INVITE_ERROR,
  resendErrorMessage,
} from "./error-messages";

describe("inviteRefusal", () => {
  const takenElsewhere = {
    kind: "emailTaken",
    visibleToInviter: false,
  } as const;
  const takenInOwnBranch = {
    kind: "emailTaken",
    visibleToInviter: true,
  } as const;

  test("gives a Branch Manager the same answer for an email in another branch as for any other failure", () => {
    const forAnotherBranch = inviteRefusal(false, takenElsewhere);

    expect(forAnotherBranch).toEqual({
      message: NEUTRAL_INVITE_ERROR,
      emailFieldMessage: null,
    });

    const sendFailureCodes = [
      "email_exists",
      "over_email_send_rate_limit",
      "email_address_not_authorized",
      "email_address_invalid",
      "something_new",
      undefined,
    ];
    for (const code of sendFailureCodes) {
      expect(inviteRefusal(false, { kind: "sendFailed", code })).toEqual(
        forAnotherBranch,
      );
    }
  });

  test("tells a Branch Manager about a person they can already see", () => {
    expect(inviteRefusal(false, takenInOwnBranch).emailFieldMessage).toBe(
      "This person already has an account.",
    );
  });

  test("tells an Admin that the person already has an account", () => {
    expect(inviteRefusal(true, takenElsewhere).emailFieldMessage).toBe(
      "This person already has an account.",
    );
  });

  test("gives an Admin the exact reason an email could not be sent", () => {
    expect(
      inviteRefusal(true, {
        kind: "sendFailed",
        code: "over_email_send_rate_limit",
      }).message,
    ).toBe(inviteErrorMessage("over_email_send_rate_limit"));
  });
});

describe("inviteErrorMessage", () => {
  test("says the email service may be disconnected when an address is not authorised", () => {
    const message = inviteErrorMessage("email_address_not_authorized");
    expect(message).toContain("email service is not connected");
    // Emails go through Primeway's own service now, not the test one.
    expect(message).not.toContain("test email service");
  });

  test("asks the person to wait when too many emails were sent", () => {
    expect(inviteErrorMessage("over_email_send_rate_limit")).toContain("Wait");
  });

  test("explains an email that already has a sign-in but no profile", () => {
    expect(inviteErrorMessage("email_exists")).toContain(
      "already has a sign-in",
    );
  });

  test("asks for a real address when the email is refused", () => {
    expect(inviteErrorMessage("email_address_invalid")).toContain(
      "real email address",
    );
  });

  test("gives a general message for anything else", () => {
    expect(inviteErrorMessage("something_new")).toBe(
      "The invitation could not be sent. Please try again.",
    );
    expect(inviteErrorMessage(undefined)).toBe(
      "The invitation could not be sent. Please try again.",
    );
  });
});

describe("resendErrorMessage", () => {
  test("explains that an opened invitation cannot be sent again", () => {
    expect(resendErrorMessage("email_exists")).toContain(
      "already opened their invitation",
    );
  });

  test("uses the invite messages for everything else", () => {
    expect(resendErrorMessage("over_email_send_rate_limit")).toBe(
      inviteErrorMessage("over_email_send_rate_limit"),
    );
  });
});
