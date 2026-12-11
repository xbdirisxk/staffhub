import type { Metadata } from "next";
import { Suspense } from "react";

import { PermissionGate } from "@/features/shell/components/permission-gate";
import { UserDetailScreen } from "@/features/users/components/user-detail-screen";

export const metadata: Metadata = { title: "User" };

export default function UserPage({ params }: PageProps<"/users/[userId]">) {
  return (
    <PermissionGate need="manage-users" pageName="Users">
      {/* Reading the address needs a Suspense boundary in Next.js. */}
      <Suspense fallback={null}>
        {params.then(({ userId }) => (
          <UserDetailScreen userId={userId} />
        ))}
      </Suspense>
    </PermissionGate>
  );
}
