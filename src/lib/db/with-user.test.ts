import { describe, expect, test, vi } from "vitest";

// client.ts opens a database connection. The tests never need one.
vi.mock("./client", () => ({ getAppClient: vi.fn() }));

import { runAsNobody, runAsUser, type UserContext } from "./with-user";

const USER_ID = "00000000-0000-4000-8000-000000000001";
const BRANCH_ID = "00000000-0000-4000-8000-000000000101";

const context: UserContext = {
  userId: USER_ID,
  passedTwoStep: true,
  branchId: BRANCH_ID,
  clientIp: "203.0.113.7",
};

// A stand-in for Prisma that writes down every statement it is given.
function createFakeClient() {
  const statements: { sql: string; values: unknown[] }[] = [];

  function record(strings: TemplateStringsArray, ...values: unknown[]) {
    statements.push({ sql: strings.join("?"), values });
    return Promise.resolve([]);
  }

  const tx = { $queryRaw: record, $executeRaw: record };
  let transactions = 0;

  const client = {
    async $transaction<TResult>(
      run: (transaction: never) => Promise<TResult>,
    ): Promise<TResult> {
      transactions += 1;
      return run(tx as never);
    },
  };

  return { client, statements, tx, countTransactions: () => transactions };
}

describe("runAsUser", () => {
  test("says who is asking, then switches role, before the queries run", async () => {
    const fake = createFakeClient();
    const order: string[] = [];

    const result = await runAsUser(fake.client, context, async () => {
      order.push(`queries ran after ${fake.statements.length} statements`);
      return "the answer";
    });

    expect(result).toBe("the answer");
    expect(fake.countTransactions()).toBe(1);
    expect(order).toEqual(["queries ran after 2 statements"]);
    expect(fake.statements[0].sql).toContain("request.jwt.claims");
    expect(fake.statements[0].sql).toContain("app.branch_id");
    expect(fake.statements[0].sql).toContain("app.client_ip");
    expect(fake.statements[1].sql).toContain("set local role authenticated");
  });

  test("every setting is for this transaction only", async () => {
    const fake = createFakeClient();

    await runAsUser(fake.client, context, async () => null);

    // Three set_config calls, each ending in "true" (transaction-local).
    const settings = fake.statements[0].sql.match(/, true\)/g) ?? [];
    expect(settings).toHaveLength(3);
    expect(fake.statements[1].sql).toContain("local");
  });

  test("passes only the id, the role and the sign-in level as claims", async () => {
    const fake = createFakeClient();

    await runAsUser(fake.client, context, async () => null);

    const [claims, branchId, clientIp] = fake.statements[0].values;
    expect(JSON.parse(claims as string)).toEqual({
      sub: USER_ID,
      role: "authenticated",
      aal: "aal2",
    });
    expect(branchId).toBe(BRANCH_ID);
    expect(clientIp).toBe("203.0.113.7");
  });

  test("a person who has only passed the password step is aal1", async () => {
    const fake = createFakeClient();

    await runAsUser(
      fake.client,
      { ...context, passedTwoStep: false },
      async () => null,
    );

    const claims = JSON.parse(fake.statements[0].values[0] as string);
    expect(claims.aal).toBe("aal1");
  });

  test("no branch and no address become empty settings", async () => {
    const fake = createFakeClient();

    await runAsUser(
      fake.client,
      { ...context, branchId: null, clientIp: null },
      async () => null,
    );

    expect(fake.statements[0].values[1]).toBe("");
    expect(fake.statements[0].values[2]).toBe("");
  });

  test("an address that is not an IP address is left out", async () => {
    const fake = createFakeClient();

    await runAsUser(
      fake.client,
      { ...context, clientIp: "203.0.113.7, evil" },
      async () => null,
    );

    expect(fake.statements[0].values[2]).toBe("");
  });

  test("an address with a network zone is left out", async () => {
    const fake = createFakeClient();

    await runAsUser(
      fake.client,
      { ...context, clientIp: "fe80::1%eth0" },
      async () => null,
    );

    expect(fake.statements[0].values[2]).toBe("");
  });

  test("refuses a user id that is not an id, before touching the database", async () => {
    const fake = createFakeClient();

    await expect(
      runAsUser(fake.client, { ...context, userId: "" }, async () => null),
    ).rejects.toThrow("withUser needs the signed-in person's id");
    expect(fake.countTransactions()).toBe(0);
  });

  test("refuses a branch id that is not an id", async () => {
    const fake = createFakeClient();

    await expect(
      runAsUser(
        fake.client,
        { ...context, branchId: "all-branches" },
        async () => null,
      ),
    ).rejects.toThrow("withUser was given a branch id that is not an id");
    expect(fake.countTransactions()).toBe(0);
  });
});

describe("runAsNobody", () => {
  test("tells the database there is no person and no branch", async () => {
    const fake = createFakeClient();

    await runAsNobody(fake.client, "203.0.113.7", async () => null);

    const [claims, branchId, clientIp] = fake.statements[0].values;
    expect(JSON.parse(claims as string)).toEqual({ role: "authenticated" });
    expect(branchId).toBe("");
    expect(clientIp).toBe("203.0.113.7");
    expect(fake.statements[1].sql).toContain("set local role authenticated");
  });

  test("leaves out an address that is not a real IP address", async () => {
    const fake = createFakeClient();

    await runAsNobody(fake.client, "not an address", async () => null);

    expect(fake.statements[0].values[2]).toBe("");
  });
});
