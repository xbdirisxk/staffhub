import { expect, test } from "@playwright/test";

import { signInFully } from "./support/sign-in";
import { createActivePerson, createBranch, readOne } from "./support/test-data";

// Branches: adding one, switching one off, and choosing which to work in.

test("an Admin adds a branch", async ({ page }) => {
  const admin = await createActivePerson({ role: "ADMIN" });
  const id = Math.random().toString(36).slice(2, 8).toUpperCase();
  const name = `Test Added ${id}`;

  await signInFully(page, admin);
  await page.getByRole("link", { name: "Branches" }).click();
  await page.getByLabel("Branch name").fill(name);
  await page.getByLabel("Short code").fill(`A${id}`);
  await page.getByRole("button", { name: "Add branch" }).click();

  await expect(page.getByText(`${name} added`)).toBeVisible();
  const row = page.getByRole("row", { name: new RegExp(name) });
  await expect(row.getByText("Switched on")).toBeVisible();
});

test("switching a branch off closes it to its staff, and nothing is deleted", async ({
  page,
  browser,
}) => {
  const staying = await createBranch("Staying");
  const closing = await createBranch("Closing");
  const admin = await createActivePerson({ role: "ADMIN" });
  const hr = await createActivePerson({
    role: "HR",
    branches: [staying, closing],
  });

  // The HR user works in both branches to begin with.
  const theirContext = await browser.newContext();
  const theirPage = await theirContext.newPage();
  await signInFully(theirPage, hr);
  // The line on the home page that names their role and branches.
  const theirBranches = theirPage.getByText(/^HR · /);
  await expect(theirBranches).toContainText(closing.name);

  await signInFully(page, admin);
  await page.getByRole("link", { name: "Branches" }).click();
  const row = page.getByRole("row", { name: new RegExp(closing.name) });
  await row.getByRole("button", { name: "Switch off" }).click();

  // The message says plainly what happens.
  const dialog = page.getByRole("dialog").last();
  await expect(dialog.getByText("lose access to this branch")).toBeVisible();
  await expect(dialog.getByText("Nothing is deleted")).toBeVisible();
  await dialog.getByRole("button", { name: "Switch off" }).click();
  await expect(row.getByText("Switched off")).toBeVisible();

  // The HR user keeps the other branch and loses this one.
  await theirPage.reload();
  await expect(theirBranches).toHaveText(`HR · ${staying.name}`);

  // The branch and the person's place in it are still there.
  expect(
    await readOne<string>(
      "select count(*) from public.user_branch_role where user_id = $1 and deleted_at is null",
      [hr.id],
    ),
  ).toBe("2");

  await row.getByRole("button", { name: "Switch on" }).click();
  await dialog.getByRole("button", { name: "Switch on" }).click();
  await expect(row.getByText("Switched on")).toBeVisible();

  await theirPage.reload();
  await expect(theirBranches).toContainText(closing.name);
  await theirContext.close();
});

test("a person with two branches chooses which one to work in", async ({
  page,
}) => {
  const first = await createBranch("Aaa");
  const second = await createBranch("Bbb");
  const outside = await createBranch("Ccc");
  const hr = await createActivePerson({
    role: "HR",
    branches: [first, second],
  });

  await signInFully(page, hr);

  const switcher = page.getByLabel("Branch you are working in");
  // Only their own branches are offered.
  await expect(switcher.locator("option")).toHaveText([
    first.name,
    second.name,
  ]);
  await expect(switcher).toHaveValue(first.id);

  await switcher.selectOption(second.id);
  await expect(switcher).toHaveValue(second.id);

  // The choice is remembered.
  await page.reload();
  await expect(switcher).toHaveValue(second.id);

  // A branch they do not work in is never the answer, whatever is asked for.
  const response = await page.request.get("/api/branches");
  const body = (await response.json()) as {
    branches: { id: string }[];
    currentBranchId: string | null;
  };
  expect(body.branches.map((branch) => branch.id)).not.toContain(outside.id);
  expect(body.currentBranchId).toBe(second.id);
});
