"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useSignedInUser } from "@/features/auth/hooks";
import { callAction } from "@/lib/actions/call-action";
import type { Person } from "@/lib/permissions";

import { deactivateUser } from "./actions/deactivate-user";
import { inviteUser } from "./actions/invite-user";
import { reactivateUser } from "./actions/reactivate-user";
import { resendInvite } from "./actions/resend-invite";
import { resetTwoStep } from "./actions/reset-two-step";
import { updateUser } from "./actions/update-user";
import type {
  EditUserInput,
  InviteUserInput,
  UserIdInput,
  UserSummary,
} from "./schema";

// The hooks the users screens use to talk to the server.
//
// The read is a useQuery that calls the Route Handler at /api/users.
// Each write is a useMutation that calls one Server Action. A mutation always
// gives back the action's result: { ok: true, data } or
// { ok: false, error, fieldErrors }.

const USERS_KEY = ["users"];

// The signed-in person, in the form the permission rules use. Null while it
// is still loading, and for a person with no active account.
export function useActingPerson(): Person | null {
  const user = useSignedInUser();

  if (!user.data || !user.data.role) {
    return null;
  }

  return {
    id: user.data.id,
    role: user.data.role,
    branchIds: user.data.branches.map((branch) => branch.id),
  };
}

// One user from the list, in the form the permission rules use. Null for an
// account that was never given a role.
export function toPerson(user: UserSummary): Person | null {
  if (!user.role) {
    return null;
  }
  return {
    id: user.id,
    role: user.role,
    branchIds: user.branches.map((branch) => branch.id),
  };
}

async function fetchUsers(): Promise<UserSummary[]> {
  const response = await fetch("/api/users");
  if (!response.ok) {
    throw new Error("Could not load the users");
  }
  return response.json();
}

export function useUsers() {
  return useQuery({
    queryKey: USERS_KEY,
    queryFn: fetchUsers,
  });
}

// After a change is saved, the list is loaded again so the screens show it.
function useReloadUsers() {
  const queryClient = useQueryClient();

  return function reloadUsers(result: { ok: boolean }) {
    if (result.ok) {
      return queryClient.invalidateQueries({ queryKey: USERS_KEY });
    }
  };
}

export function useInviteUser() {
  const reloadUsers = useReloadUsers();

  return useMutation({
    mutationFn: (values: InviteUserInput) => callAction(inviteUser, values),
    onSuccess: reloadUsers,
  });
}

export function useResendInvite() {
  const reloadUsers = useReloadUsers();

  return useMutation({
    mutationFn: (values: UserIdInput) => callAction(resendInvite, values),
    onSuccess: reloadUsers,
  });
}

export function useUpdateUser() {
  const reloadUsers = useReloadUsers();

  return useMutation({
    mutationFn: (values: EditUserInput) => callAction(updateUser, values),
    onSuccess: reloadUsers,
  });
}

export function useDeactivateUser() {
  const reloadUsers = useReloadUsers();

  return useMutation({
    mutationFn: (values: UserIdInput) => callAction(deactivateUser, values),
    onSuccess: reloadUsers,
  });
}

export function useReactivateUser() {
  const reloadUsers = useReloadUsers();

  return useMutation({
    mutationFn: (values: UserIdInput) => callAction(reactivateUser, values),
    onSuccess: reloadUsers,
  });
}

export function useResetTwoStep() {
  const reloadUsers = useReloadUsers();

  return useMutation({
    mutationFn: (values: UserIdInput) => callAction(resetTwoStep, values),
    onSuccess: reloadUsers,
  });
}
