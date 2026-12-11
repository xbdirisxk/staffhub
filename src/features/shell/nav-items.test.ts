import { describe, expect, test } from "vitest";

import type { Person } from "@/lib/permissions";

import { isActiveNavItem, visibleNavGroups } from "./nav-items";

const admin: Person = { id: "admin", role: "ADMIN", branchIds: [] };
const manager: Person = {
  id: "manager",
  role: "BRANCH_MANAGER",
  branchIds: ["branch-a"],
};
const hr: Person = { id: "hr", role: "HR", branchIds: ["branch-a"] };

function labelsFor(person: Person | null): string[] {
  const labels: string[] = [];
  for (const group of visibleNavGroups(person)) {
    for (const item of group.items) {
      labels.push(item.label);
    }
  }
  return labels;
}

describe("visibleNavGroups", () => {
  test("an Admin sees every link", () => {
    expect(labelsFor(admin)).toEqual(["Home", "Users", "Branches"]);
  });

  test("a Branch Manager sees Users but not Branches", () => {
    expect(labelsFor(manager)).toEqual(["Home", "Users"]);
  });

  test("an HR user sees only the links for everyone", () => {
    expect(labelsFor(hr)).toEqual(["Home"]);
  });

  test("a person who is still loading sees only the links for everyone", () => {
    expect(labelsFor(null)).toEqual(["Home"]);
  });

  test("a group with no links left is dropped", () => {
    const groups = visibleNavGroups(hr);
    expect(groups.map((group) => group.label)).toEqual(["Staff"]);
  });
});

describe("isActiveNavItem", () => {
  test("Home only matches the home page itself", () => {
    expect(isActiveNavItem("/", "/")).toBe(true);
    expect(isActiveNavItem("/", "/users")).toBe(false);
  });

  test("a link matches its own page and the pages under it", () => {
    expect(isActiveNavItem("/users", "/users")).toBe(true);
    expect(isActiveNavItem("/users", "/users/123")).toBe(true);
    expect(isActiveNavItem("/users", "/users-old")).toBe(false);
  });
});
