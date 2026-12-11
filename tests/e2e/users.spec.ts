import { expect, test, type Page } from "@playwright/test";

import {
  enterPassword,
  setUpAuthenticator,
  signInFully,
} from "./support/sign-in";
import {
  countAuditEntries,
  countEmailsTo,
  createActivePerson,
  createBranch,
  findUserId,
  makeUpInvitee,
  readOne,
} from "./support/test-data";

// Managing users: inviting, switching an account off and on, and resetting
// two-step verification.

type Invite = {
  fullName: string;
  email: string;
  // Leave out to keep the role the form starts with (HR).
  role?: string;
  branchNames: string[];
};

// Fills in the "Invite a user" panel and confirms.
async function invite(
  page: Page,
  { fullName, email, role, branchNames }: Invite,
) {
  await page.getByRole("button", { name: "Invite user" }).click();
  // The panel that slides in from the right.
  const panel = page.getByRole("dialog", { name: "Invite a user" });
  await panel.getByLabel("Full name").fill(fullName);
  await panel.getByLabel("Work email").fill(email);
  if (role) {
    await panel.getByLabel("Role").selectOption({ label: role });
  }
  for (const branchName of branchNames) {
    await panel.getByLabel(branchName).check();
  }
  await panel.getByRole("button", { name: "Send invite" }).click();
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Send invite" })
    .click();
}

async function status(userId: string): Promise<string | null> {
  return readOne<string>("select status from public.staff_user where id = $1", [
    userId,
  ]);
}

test("an Admin invites an HR user, then switches the account off and on", async ({
  page,
}) => {
  const branch = await createBranch("Branch");
  const admin = await createActivePerson({ role: "ADMIN" });
  const invitee = makeUpInvitee();

  await signInFully(page, admin);
  await page.getByRole("link", { name: "Users" }).click();
  await expect(
    page.getByRole("heading", { name: "Users", exact: true }),
  ).toBeVisible();

  // No branch is ticked in advance.
  await page.getByRole("button", { name: "Invite user" }).click();
  await expect(page.getByLabel(branch.name)).not.toBeChecked();
  await page.keyboard.press("Escape");

  await invite(page, { ...invitee, branchNames: [branch.name] });
  await expect(page.getByText(`Invite sent to ${invitee.email}`)).toBeVisible();

  const row = page.getByRole("row", { name: new RegExp(invitee.email) });
  await expect(row.getByText("Invited").first()).toBeVisible();
  await expect(row.getByText(branch.name)).toBeVisible();

  const inviteeId = await findUserId(invitee.email);
  expect(inviteeId).not.toBeNull();
  expect(await countEmailsTo(invitee.email)).toBe(1);
  expect(await countAuditEntries("USER_INVITED", inviteeId!)).toBe(1);

  // The same email cannot be invited twice.
  await invite(page, { ...invitee, branchNames: [branch.name] });
  await expect(page.getByText("already")).toBeVisible();
  await page.keyboard.press("Escape");

  await row.getByRole("link").click();
  await page.getByRole("button", { name: "Deactivate account" }).click();
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Deactivate" })
    .click();
  await expect(page.getByText("Account deactivated")).toBeVisible();
  expect(await status(inviteeId!)).toBe("DEACTIVATED");

  await page.getByRole("button", { name: "Reactivate account" }).click();
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Reactivate" })
    .click();
  await expect(page.getByText("Account reactivated")).toBeVisible();
  // They had not finished setup, so they go back to "invited".
  expect(await status(inviteeId!)).toBe("INVITED");
});

test("a Branch Manager invites an HR user into their own branch only", async ({
  page,
}) => {
  const mine = await createBranch("Mine");
  const other = await createBranch("Other");
  const manager = await createActivePerson({
    role: "BRANCH_MANAGER",
    branches: [mine],
  });
  const stranger = await createActivePerson({ role: "HR", branches: [other] });
  const invitee = makeUpInvitee();

  await signInFully(page, manager);
  await page.getByRole("link", { name: "Users" }).click();
  await expect(
    page.getByRole("heading", { name: "Users", exact: true }),
  ).toBeVisible();

  // People in another branch are not shown, and there is no Branches page.
  await expect(
    page.getByRole("row", { name: new RegExp(manager.email) }),
  ).toBeVisible();
  await expect(
    page.getByRole("row", { name: new RegExp(stranger.email) }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Branches" })).toHaveCount(0);

  await page.getByRole("button", { name: "Invite user" }).click();
  // A manager can give the HR role only, in a branch they manage.
  await expect(
    page.getByRole("dialog").getByLabel("Role").locator("option"),
  ).toHaveText(["HR"]);
  await expect(page.getByLabel(mine.name)).toBeVisible();
  await expect(page.getByLabel(other.name)).toHaveCount(0);
  await page.keyboard.press("Escape");

  await invite(page, { ...invitee, branchNames: [mine.name] });
  await expect(page.getByText(`Invite sent to ${invitee.email}`)).toBeVisible();

  const inviteeId = await findUserId(invitee.email);
  expect(
    await readOne<string>(
      "select role::text from public.user_branch_role where user_id = $1 and branch_id = $2",
      [inviteeId, mine.id],
    ),
  ).toBe("HR");
});

test("an HR user cannot open the users or branches pages", async ({ page }) => {
  const branch = await createBranch("Branch");
  const hr = await createActivePerson({ role: "HR", branches: [branch] });

  await signInFully(page, hr);
  await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);

  await page.goto("/users");
  await expect(page.getByText("You cannot open this page")).toBeVisible();
  await page.goto("/branches");
  await expect(page.getByText("You cannot open this page")).toBeVisible();

  // The server refuses the list too, whatever the screen shows.
  const response = await page.request.get("/api/users");
  expect(response.status()).toBe(403);
});

test("an Admin resets a person's two-step, and they set it up again", async ({
  page,
  browser,
}) => {
  const branch = await createBranch("Branch");
  const admin = await createActivePerson({ role: "ADMIN" });
  const hr = await createActivePerson({ role: "HR", branches: [branch] });

  // The HR user sets up their authenticator app in their own browser.
  const theirContext = await browser.newContext();
  const theirPage = await theirContext.newPage();
  await signInFully(theirPage, hr);

  await signInFully(page, admin);
  await page.goto(`/users/${hr.id}`);
  await page.getByRole("button", { name: "Reset two-step" }).click();
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Reset two-step" })
    .click();
  await expect(page.getByText("Two-step reset", { exact: true })).toBeVisible();
  expect(await countAuditEntries("MFA_RESET", hr.id)).toBe(1);
  // Every browser they were signed in on has been signed out.
  expect(
    await readOne<string>(
      "select count(*) from auth.sessions where user_id = $1",
      [hr.id],
    ),
  ).toBe("0");

  // Their next sign-in starts with a new authenticator app.
  await theirContext.clearCookies();
  hr.authenticatorKey = null;
  await enterPassword(theirPage, hr);
  await setUpAuthenticator(theirPage, hr);
  await theirContext.close();
});
