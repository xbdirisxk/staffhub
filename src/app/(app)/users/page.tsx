import type { Metadata } from "next";

import { PermissionGate } from "@/features/shell/components/permission-gate";
import { UsersScreen } from "@/features/users/components/users-screen";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return (
    <PermissionGate need="manage-users" pageName="Users">
      <UsersScreen />
    </PermissionGate>
  );
}
