import "server-only";

import { headers } from "next/headers";

import type { UserContext } from "@/lib/db/with-user";

import type { SignedInUser } from "./session-user";

// Builds what withUser() needs to tell the database who is asking.
//
// The branch is the one the person is working in right now. Pass null when
// the read or change is not about one branch, such as reading your own
// account. The database still checks every branch against the person's
// assignments, so a wrong branch here gets nothing.
export async function getUserContext(
  user: SignedInUser,
  branchId: string | null = null,
): Promise<UserContext> {
  return {
    userId: user.id,
    passedTwoStep: user.level === "full",
    branchId,
    clientIp: await readClientIp(),
  };
}

// The address the request came from, for the audit log. The host (Vercel)
// writes it into this header, with the visitor's own address first.
// withUser() drops anything that is not a real address.
// TBC: G30. Off Vercel (DigitalOcean, ADR-029) a visitor can write the first
// value themselves. Which header and which trusted hop to read is open.
export async function readClientIp(): Promise<string | null> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  if (!forwardedFor) {
    return null;
  }

  const firstAddress = forwardedFor.split(",")[0].trim();
  if (firstAddress === "") {
    return null;
  }
  return firstAddress;
}
