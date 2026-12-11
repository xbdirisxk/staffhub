import { NextResponse } from "next/server";

import { getFullySignedInUser } from "@/features/auth/data";
import { getCurrentBranchId } from "@/features/branches/current-branch";
import { listBranches } from "@/features/branches/data";
import { getMyProfile } from "@/features/users/data";

// The branches the signed-in person may see, and the one they are working
// in, for the branch switcher, the branch lists in forms and the Branches
// page. Answers 401 (not signed in) unless the person has an active account.
export async function GET() {
  const user = await getFullySignedInUser();
  const me = await getMyProfile();

  if (!user || !me) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  return NextResponse.json({
    branches: await listBranches(user),
    currentBranchId: await getCurrentBranchId(me),
  });
}
