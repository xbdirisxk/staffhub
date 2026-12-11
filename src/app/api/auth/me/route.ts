import { NextResponse } from "next/server";

import { getFullySignedInUser } from "@/features/auth/data";
import { getMyProfile } from "@/features/users/data";

// The signed-in person: their name and email for the header, and their role
// and branches so the screens know what to show.
// Answers 401 (not signed in) unless the person is fully signed in.
//
// The role is null for a person with no active account. They can open the
// app's frame, but the database gives them no data.
export async function GET() {
  const user = await getFullySignedInUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const profile = await getMyProfile();

  if (!profile) {
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: null,
      branches: [],
    });
  }

  return NextResponse.json({
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
    branches: profile.branches,
  });
}
