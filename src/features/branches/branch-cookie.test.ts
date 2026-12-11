import { describe, expect, test } from "vitest";

import { readBranchChoice, signBranchChoice } from "./branch-cookie";

const BRANCH_A = "00000000-0000-4000-8000-000000000101";
const BRANCH_B = "00000000-0000-4000-8000-000000000102";
const PERSON = "00000000-0000-4000-8000-000000000001";
const OTHER_PERSON = "00000000-0000-4000-8000-000000000002";
const SECRET = "a-made-up-secret-for-tests";

describe("the branch cookie", () => {
  test("gives back the branch it was made for", () => {
    const value = signBranchChoice(BRANCH_A, PERSON, SECRET);
    expect(readBranchChoice(value, PERSON, SECRET)).toBe(BRANCH_A);
  });

  test("is refused when the branch was changed by hand", () => {
    const value = signBranchChoice(BRANCH_A, PERSON, SECRET);
    const tampered = value.replace(BRANCH_A, BRANCH_B);
    expect(readBranchChoice(tampered, PERSON, SECRET)).toBeNull();
  });

  test("is refused for another person", () => {
    const value = signBranchChoice(BRANCH_A, PERSON, SECRET);
    expect(readBranchChoice(value, OTHER_PERSON, SECRET)).toBeNull();
  });

  test("is refused when it was stamped with another secret", () => {
    const value = signBranchChoice(BRANCH_A, PERSON, "another-secret");
    expect(readBranchChoice(value, PERSON, SECRET)).toBeNull();
  });

  test("is refused when it is missing, empty or has no stamp", () => {
    expect(readBranchChoice(undefined, PERSON, SECRET)).toBeNull();
    expect(readBranchChoice("", PERSON, SECRET)).toBeNull();
    expect(readBranchChoice(BRANCH_A, PERSON, SECRET)).toBeNull();
    expect(readBranchChoice(`${BRANCH_A}.`, PERSON, SECRET)).toBeNull();
    expect(readBranchChoice(".stamp", PERSON, SECRET)).toBeNull();
  });
});
