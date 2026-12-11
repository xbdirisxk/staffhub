import { NextResponse } from "next/server";

import { getFullySignedInUser } from "@/features/auth/data";
import { getMyProfile, listUsers, toPerson } from "@/features/users/data";
import { canManageSomeUsers } from "@/lib/permissions";

// The users the signed-in person may see.
// Answers 401 (not signed in) when the person has no active account, and
// 403 (not allowed) when they are neither an Admin nor a Branch Manager.
export async function GET() {
  const user = await getFullySignedInUser();
  const me = await getMyProfile();

  if (!user || !me) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (!canManageSomeUsers(toPerson(me))) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  return NextResponse.json(await listUsers(user));
}
