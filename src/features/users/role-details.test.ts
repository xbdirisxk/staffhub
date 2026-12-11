import { describe, expect, test } from "vitest";

import { abilitiesFor } from "./role-details";

describe("abilitiesFor", () => {
  test("an Admin has no list of things they cannot do", () => {
    expect(abilitiesFor("ADMIN", "").cannot).toBe("");
    expect(abilitiesFor("ADMIN", "").can).toContain(
      "Invite and manage every user",
    );
  });

  test("names the chosen branches for a Branch Manager and an HR user", () => {
    expect(abilitiesFor("BRANCH_MANAGER", "Test Branch").can[1]).toBe(
      "Invite and manage the HR users of Test Branch",
    );
    expect(abilitiesFor("HR", "Test Branch").can[0]).toBe(
      "Work with the staff records of Test Branch",
    );
  });

  test("says “their branches” when none is chosen yet", () => {
    expect(abilitiesFor("HR", "").can[0]).toBe(
      "Work with the staff records of their branches",
    );
  });
});
