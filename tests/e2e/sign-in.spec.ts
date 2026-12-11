import { expect, test } from "@playwright/test";

import {
  enterCode,
  enterPassword,
  setUpAuthenticator,
  signInFully,
  signOut,
} from "./support/sign-in";
import {
  countAuditEntries,
  createActivePerson,
  createBranch,
  createInvitedPerson,
  createResetPath,
  readOne,
} from "./support/test-data";

// Signing in, from the invitation to the home page.

test("a signed-out visitor is sent to the sign-in page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(
    page.getByRole("heading", { name: "Start with sign in" }),
  ).toBeVisible();
});

test("a wrong password is refused without saying which part was wrong", async ({
  page,
}) => {
  const person = await createActivePerson({ role: "ADMIN" });

  await enterPassword(page, { ...person, password: "Wrong-horse-battery-1" });

  await expect(page.getByText("Email or password is incorrect")).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in/);
  expect(await countAuditEntries("LOGIN_FAILED", person.id)).toBe(1);
});

test("an invited person sets a password and an authenticator app, then signs in", async ({
  page,
}) => {
  const branch = await createBranch("Branch");
  const { person, invitePath } = await createInvitedPerson({
    role: "HR",
    branches: [branch],
  });

  // The link in the invitation email.
  await page.goto(invitePath);
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("Create password").fill(person.password);
  await page.getByLabel("Confirm password").fill(person.password);
  await page
    .getByRole("button", { name: "Continue to two-step verification" })
    .click();

  await setUpAuthenticator(page, person);

  // Finishing setup made the account active.
  expect(
    await readOne<string>(
      "select status from public.staff_user where id = $1",
      [person.id],
    ),
  ).toBe("ACTIVE");

  await enterPassword(page, person);
  await enterCode(page, person);

  await expect(page.getByText(`Signed in as ${person.fullName}`)).toBeVisible();
  await expect(page.getByText(`HR · ${branch.name}`)).toBeVisible();
});

test("a person who has only typed their password cannot open the app", async ({
  page,
}) => {
  const person = await createActivePerson({ role: "ADMIN" });
  await signInFully(page, person);
  await signOut(page, person);

  // Password accepted, code not typed yet.
  await enterPassword(page, person);
  await expect(page).toHaveURL(/\/sign-in\/two-step/);

  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in\/two-step/);

  // The server gives them nothing either.
  const response = await page.request.get("/api/auth/me");
  expect(response.status()).toBe(401);
});

test("an Admin signs in and sees that they work across all branches", async ({
  page,
}) => {
  const person = await createActivePerson({ role: "ADMIN" });
  await signInFully(page, person);
  await expect(page.getByText("Admin · all branches")).toBeVisible();

  // Setting up the app and signing in are both written to the audit log.
  expect(await countAuditEntries("MFA_ENROLLED", person.id)).toBe(1);
  expect(await countAuditEntries("LOGIN", person.id)).toBe(1);
});

test("a person resets a forgotten password from the emailed link", async ({
  page,
}) => {
  const person = await createActivePerson({ role: "ADMIN" });
  await signInFully(page, person);
  await signOut(page, person);

  // The link in the reset email.
  await page.goto(await createResetPath(person.email));
  await page.getByRole("button", { name: "Continue" }).click();

  // A person with an authenticator app must prove it before a new password
  // is accepted.
  await enterCode(page, person);
  await expect(
    page.getByRole("heading", { name: "Set a new password" }),
  ).toBeVisible();

  const newPassword = "Another-horse-battery-7";
  await page.getByLabel("New password", { exact: true }).fill(newPassword);
  await page.getByLabel("Confirm new password").fill(newPassword);
  await page.getByRole("button", { name: "Save password and sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in/);

  person.password = newPassword;
  await enterPassword(page, person);
  await enterCode(page, person);
  await expect(page.getByText(`Signed in as ${person.fullName}`)).toBeVisible();
});
