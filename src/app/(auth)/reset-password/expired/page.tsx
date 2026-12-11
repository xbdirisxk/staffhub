import type { Metadata } from "next";

import { LinkExpired } from "@/features/auth/components/link-expired";

export const metadata: Metadata = { title: "Reset link expired" };

export default function ResetLinkExpiredPage() {
  return <LinkExpired kind="reset" />;
}
