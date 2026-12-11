"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { callAction } from "@/lib/actions/call-action";

import { chooseBranch } from "./actions/choose-branch";
import { createBranch } from "./actions/create-branch";
import { setBranchActive } from "./actions/set-branch-active";
import type {
  Branch,
  BranchInput,
  ChooseBranchInput,
  SetBranchActiveInput,
} from "./schema";

// The hooks the branch screens use to talk to the server.
// The read calls the Route Handler at /api/branches. Each write is a
// useMutation that calls one Server Action.

const BRANCHES_KEY = ["branches"];

// What /api/branches answers with.
export type BranchList = {
  // The branches the signed-in person may see. An Admin also gets the ones
  // that are switched off.
  branches: Branch[];
  // The branch the person is working in right now, or null for none.
  currentBranchId: string | null;
};

async function fetchBranches(): Promise<BranchList> {
  const response = await fetch("/api/branches");
  if (!response.ok) {
    throw new Error("Could not load the branches");
  }
  return response.json();
}

export function useBranches() {
  return useQuery({
    queryKey: BRANCHES_KEY,
    queryFn: fetchBranches,
  });
}

export function useCreateBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: BranchInput) => callAction(createBranch, values),
    onSuccess: (result) => {
      if (result.ok) {
        return queryClient.invalidateQueries({ queryKey: BRANCHES_KEY });
      }
    },
  });
}

export function useSetBranchActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: SetBranchActiveInput) =>
      callAction(setBranchActive, values),
    onSuccess: (result) => {
      // Switching a branch changes what everyone can see, so everything this
      // tab has loaded is loaded again.
      if (result.ok) {
        return queryClient.invalidateQueries();
      }
    },
  });
}

export function useChooseBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: ChooseBranchInput) => callAction(chooseBranch, values),
    onSuccess: (result) => {
      // Everything on the screen belongs to the old branch. Load it again.
      if (result.ok) {
        return queryClient.invalidateQueries();
      }
    },
  });
}
