import type { Metadata } from "next";

import { HomeScreen } from "@/features/shell/components/home-screen";

export const metadata: Metadata = { title: "Home" };

// The page people land on after signing in. Only a fully signed-in person
// reaches it: the proxy sends everyone else to /sign-in
// (src/features/auth/access-rules.ts). It shows no staff data itself; the
// screen asks /api/auth/me, which checks the user.
export default function HomePage() {
  return <HomeScreen />;
}
