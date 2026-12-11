import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import { Client } from "pg";

import { readLocalSupabase } from "./local-supabase";

// Made-up people and branches for the browser tests, added straight to the
// local database as its owner. Every name and email is invented, and each
// run uses new ones, so runs never trip over each other.

export type Role = "ADMIN" | "BRANCH_MANAGER" | "HR";

export type TestPerson = {
  id: string;
  fullName: string;
  email: string;
  password: string;
  // The key of their authenticator app, once they have one.
  authenticatorKey: string | null;
};

export type TestBranch = {
  id: string;
  name: string;
  code: string;
};

// A password must not contain the person's name or email, so the made-up
// names below share no word with it.
export const TEST_PASSWORD = "Correct-horse-battery-9";

function shortId(): string {
  return randomUUID().slice(0, 8);
}

function adminClient() {
  const local = readLocalSupabase();
  return createClient(local.apiUrl, local.secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function asOwner<TResult>(
  run: (owner: Client) => Promise<TResult>,
): Promise<TResult> {
  const owner = new Client({
    connectionString: readLocalSupabase().ownerDatabaseUrl,
  });
  await owner.connect();
  try {
    return await run(owner);
  } finally {
    await owner.end();
  }
}

export async function createBranch(label: string): Promise<TestBranch> {
  const id = shortId();
  const name = `Test ${label} ${id}`;
  const code = `T${id.toUpperCase()}`;

  const branchId = await asOwner(async (owner) => {
    const result = await owner.query<{ id: string }>(
      "insert into public.branch (name, code) values ($1, $2) returning id",
      [name, code],
    );
    return result.rows[0].id;
  });

  return { id: branchId, name, code };
}

type NewPerson = {
  role: Role;
  // Leave empty for an Admin.
  branches?: TestBranch[];
};

// Adds the person's StaffHub account and their role rows.
async function addAccount(
  person: TestPerson,
  { role, branches = [] }: NewPerson,
  status: "INVITED" | "ACTIVE",
) {
  await asOwner(async (owner) => {
    let setupCompletedAt: Date | null = null;
    if (status === "ACTIVE") {
      setupCompletedAt = new Date();
    }
    await owner.query(
      `insert into public.staff_user (id, full_name, email, status, setup_completed_at)
       values ($1, $2, $3, $4, $5)`,
      [person.id, person.fullName, person.email, status, setupCompletedAt],
    );

    if (role === "ADMIN") {
      await owner.query(
        "insert into public.user_branch_role (user_id, branch_id, role) values ($1, null, 'ADMIN')",
        [person.id],
      );
      return;
    }
    for (const branch of branches) {
      await owner.query(
        "insert into public.user_branch_role (user_id, branch_id, role) values ($1, $2, $3)",
        [person.id, branch.id, role],
      );
    }
  });
}

/**
 * A person who has been invited and has not opened their link yet.
 * Gives the person and the address their invitation email would link to.
 * No email is sent.
 */
export async function createInvitedPerson(
  newPerson: NewPerson,
): Promise<{ person: TestPerson; invitePath: string }> {
  const id = shortId();
  const fullName = `Robin Sample ${id}`;
  const email = `robin.sample.${id}@example.com`;

  const { data, error } = await adminClient().auth.admin.generateLink({
    type: "invite",
    email,
    options: { data: { full_name: fullName } },
  });
  if (error || !data.user) {
    throw new Error(`Could not make the invitation: ${error?.code}`);
  }

  const person: TestPerson = {
    id: data.user.id,
    fullName,
    email,
    password: TEST_PASSWORD,
    authenticatorKey: null,
  };
  await addAccount(person, newPerson, "INVITED");

  return {
    person,
    invitePath: `/auth/confirm?token_hash=${data.properties.hashed_token}&type=invite`,
  };
}

/**
 * A person with an active account and a password, but no authenticator app
 * yet. Their first sign-in leads to two-step setup.
 */
export async function createActivePerson(
  newPerson: NewPerson,
): Promise<TestPerson> {
  const id = shortId();
  const fullName = `Robin Sample ${id}`;
  const email = `robin.sample.${id}@example.com`;

  const { data, error } = await adminClient().auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user) {
    throw new Error(`Could not make the sign-in: ${error?.code}`);
  }

  const person: TestPerson = {
    id: data.user.id,
    fullName,
    email,
    password: TEST_PASSWORD,
    authenticatorKey: null,
  };
  await addAccount(person, newPerson, "ACTIVE");
  return person;
}

/** The address a password reset email would link to. No email is sent. */
export async function createResetPath(email: string): Promise<string> {
  const { data, error } = await adminClient().auth.admin.generateLink({
    type: "recovery",
    email,
  });
  if (error) {
    throw new Error(`Could not make the reset link: ${error.code}`);
  }
  return `/auth/confirm?token_hash=${data.properties.hashed_token}&type=recovery`;
}

/** One value from the database, read as its owner, for checking results. */
export async function readOne<TValue>(
  sql: string,
  values: unknown[],
): Promise<TValue | null> {
  return asOwner(async (owner) => {
    const result = await owner.query(sql, values);
    if (result.rows.length === 0) {
      return null;
    }
    return Object.values(result.rows[0])[0] as TValue;
  });
}

/** How many audit entries there are with this action about this person. */
export async function countAuditEntries(
  action: string,
  aboutUserId: string,
): Promise<number> {
  const count = await readOne<string>(
    `select count(*) from public.audit_log
      where action = $1 and (row_id = $2::uuid or actor_user_id = $2::uuid)`,
    [action, aboutUserId],
  );
  return Number(count ?? 0);
}

/** The id of the user with this email, or null when there is none. */
export async function findUserId(email: string): Promise<string | null> {
  return readOne<string>("select id from public.staff_user where email = $1", [
    email,
  ]);
}

/** A made-up name and email for a person a test will invite on screen. */
export function makeUpInvitee(): { fullName: string; email: string } {
  const id = shortId();
  return {
    fullName: `Jordan Example ${id}`,
    email: `jordan.example.${id}@example.com`,
  };
}

/**
 * How many emails the local inbox holds for this address. The local copy
 * sends nothing to the outside world: every email stops in that inbox.
 */
export async function countEmailsTo(email: string): Promise<number> {
  const { mailboxUrl } = readLocalSupabase();
  const query = encodeURIComponent(`to:${email}`);
  const response = await fetch(`${mailboxUrl}/api/v1/search?query=${query}`);
  if (!response.ok) {
    throw new Error(`The local inbox answered ${response.status}`);
  }
  const body = (await response.json()) as { messages_count: number };
  return body.messages_count;
}
