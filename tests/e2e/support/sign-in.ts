import { expect, type Page } from "@playwright/test";

import { msUntilNextCode, oneTimeCode } from "./one-time-code";
import type { TestPerson } from "./test-data";

// The steps a person takes to sign in, as the tests' own "hands".

// The code most recently typed for each key. Supabase accepts a code once,
// so the next use of the same key waits for a new code.
const lastCodeByKey = new Map<string, string>();

async function freshCode(page: Page, key: string): Promise<string> {
  let code = oneTimeCode(key);
  if (lastCodeByKey.get(key) === code) {
    await page.waitForTimeout(msUntilNextCode() + 500);
    code = oneTimeCode(key);
  }
  lastCodeByKey.set(key, code);
  return code;
}

/** Types the email and password on the sign-in page and presses Continue. */
export async function enterPassword(page: Page, person: TestPerson) {
  await page.goto("/sign-in");
  await page.getByLabel("Work email").fill(person.email);
  await page.getByLabel("Password", { exact: true }).fill(person.password);
  await page.getByRole("button", { name: "Continue" }).click();
}

/**
 * On the two-step setup screen: reads the key under the QR code, as a person
 * typing it into their app by hand would, and enters the first code.
 * Afterwards the app signs the person out and shows the sign-in page.
 */
export async function setUpAuthenticator(page: Page, person: TestPerson) {
  await expect(
    page.getByRole("heading", { name: "Turn on two-step verification" }),
  ).toBeVisible();

  const keyText = await page
    .getByText("type the key in by hand")
    .locator("div")
    .innerText();
  person.authenticatorKey = keyText.replace(/\s/g, "");

  await page
    .getByLabel("Enter the code your app shows now")
    .fill(await freshCode(page, person.authenticatorKey));
  await page.getByRole("button", { name: "Finish setup and sign in" }).click();
  await page.waitForURL("**/sign-in?notice=setup-done");
}

/** On the two-step page: enters the current code. */
export async function enterCode(page: Page, person: TestPerson) {
  if (!person.authenticatorKey) {
    throw new Error("This test person has no authenticator app yet");
  }
  await expect(
    page.getByRole("heading", { name: "Two-step verification" }),
  ).toBeVisible();
  await page
    .getByLabel("Verification code")
    .fill(await freshCode(page, person.authenticatorKey));
  await page.getByRole("button", { name: "Verify and sign in" }).click();
}

/** Opens the menu under the person's name and signs out. */
export async function signOut(page: Page, person: TestPerson) {
  await page.getByRole("button", { name: person.fullName }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
}

/**
 * Signs a person in all the way to the home page. A person with no
 * authenticator app sets one up on the way.
 */
export async function signInFully(page: Page, person: TestPerson) {
  await enterPassword(page, person);

  if (!person.authenticatorKey) {
    await setUpAuthenticator(page, person);
    await enterPassword(page, person);
  }

  await enterCode(page, person);
  await expect(page.getByText(`Signed in as ${person.fullName}`)).toBeVisible();
}
