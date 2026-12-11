import { describe, expect, test } from "vitest";

import { inviteErrorMessage, resendErrorMessage } from "./error-messages";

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
