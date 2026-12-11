import type { Metadata } from "next";

import { LinkExpired } from "@/features/auth/components/link-expired";

export const metadata: Metadata = { title: "Invitation expired" };

export default function InvitationExpiredPage() {
  return <LinkExpired kind="invite" />;
}
