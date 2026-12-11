import type { Metadata } from "next";

import { BranchesScreen } from "@/features/branches/components/branches-screen";
import { PermissionGate } from "@/features/shell/components/permission-gate";

export const metadata: Metadata = { title: "Branches" };

export default function BranchesPage() {
  return (
    <PermissionGate need="manage-branches" pageName="Branches">
      <BranchesScreen />
    </PermissionGate>
  );
}
