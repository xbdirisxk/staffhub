"use client";

import { toast } from "sonner";

import { SelectField } from "@/components/form/select-field";

import { useBranches, useChooseBranch } from "../hooks";

// The list in the top bar that sets which branch the person is working in.
// Each branch works as its own system, so there is no "all branches" view:
// an Admin picks one branch at a time, like everyone else.
//
// It shows nothing for a person with a single branch, who has no choice to
// make, and while the branches are loading.
export function BranchSwitcher() {
  const branches = useBranches();
  const chooseBranch = useChooseBranch();

  if (!branches.data) {
    return null;
  }

  // A branch that is switched off cannot be worked in.
  const openBranches = branches.data.branches.filter((branch) => branch.active);
  const currentBranchId = branches.data.currentBranchId;

  const hasNothingToChoose =
    openBranches.length === 0 ||
    (openBranches.length === 1 && currentBranchId === openBranches[0].id);
  if (hasNothingToChoose) {
    return null;
  }

  const options = openBranches.map((branch) => ({
    value: branch.id,
    label: branch.name,
  }));
  // An Admin starts with no branch chosen.
  if (currentBranchId === null) {
    options.unshift({ value: "", label: "Choose a branch" });
  }

  async function onChange(branchId: string) {
    if (branchId === "") {
      return;
    }

    const result = await chooseBranch.mutateAsync({ branchId });
    if (!result.ok) {
      toast.error(result.error);
    }
  }

  return (
    <div className="w-48">
      <SelectField
        label="Branch you are working in"
        labelHidden
        options={options}
        value={currentBranchId ?? ""}
        disabled={chooseBranch.isPending}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
