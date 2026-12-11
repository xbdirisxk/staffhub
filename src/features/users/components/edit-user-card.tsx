"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import {
  CheckboxGroupField,
  type CheckboxOption,
} from "@/components/form/checkbox-group-field";
import { FormAlert } from "@/components/form/form-alert";
import { TextField } from "@/components/form/text-field";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Branch } from "@/features/branches/schema";
import type { Person } from "@/lib/permissions";

import { useUpdateUser } from "../hooks";
import { ROLE_NAMES } from "../roles";
import {
  editUserSchema,
  type EditUserInput,
  type UserSummary,
} from "../schema";
import { branchNamesOf } from "./user-pills";

// The id that ties the "Save changes" button at the top of the page to this
// form.
export const EDIT_USER_FORM_ID = "edit-user-form";

type EditUserCardProps = {
  user: UserSummary;
  // The signed-in Admin or Branch Manager.
  me: Person;
  branches: Branch[];
  // False when the signed-in person may only look.
  canManage: boolean;
};

// The "Account" card on a user's page: their name, email, role and branches.
// The name can be changed. An Admin can also add the user to more branches.
export function EditUserCard({
  user,
  me,
  branches,
  canManage,
}: EditUserCardProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [formError, setFormError] = useState("");
  const updateUser = useUpdateUser();

  const emptyForm: EditUserInput = {
    userId: user.id,
    fullName: user.name,
    // No branch is ticked in advance.
    addBranchIds: [],
  };
  const form = useForm<EditUserInput>({
    resolver: zodResolver(editUserSchema),
    defaultValues: emptyForm,
  });
  const errors = form.formState.errors;

  // The branches that are switched on and that the user does not have yet.
  // Only an Admin adds a person to another branch, and an Admin user has no
  // branch of their own.
  const branchesToAdd: CheckboxOption[] = [];
  if (canManage && me.role === "ADMIN" && user.role && user.role !== "ADMIN") {
    const currentIds = user.branches.map((branch) => branch.id);
    for (const branch of branches) {
      if (branch.active && !currentIds.includes(branch.id)) {
        branchesToAdd.push({ value: branch.id, label: branch.name });
      }
    }
  }

  // The form is valid: ask "are you sure?" before saving.
  function onSubmit() {
    setFormError("");
    setIsConfirming(true);
  }

  async function saveChanges() {
    const values = form.getValues();
    const result = await updateUser.mutateAsync(values);
    setIsConfirming(false);

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    // The saved name is the form's new starting point, with no box ticked.
    form.reset({ ...values, addBranchIds: [] });
    toast.success("Changes saved");
  }

  let note = "Only an Admin can change this account.";
  if (user.id === me.id) {
    note = "You cannot change your own account. Ask another Admin.";
  }
  if (canManage) {
    note =
      "A role cannot be changed here, and a person cannot be taken out of a branch yet. To end someone’s access, deactivate the account.";
  }

  return (
    <Card>
      <CardHeader title="Account" />
      <CardBody>
        <form
          id={EDIT_USER_FORM_ID}
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          {/* Everything inside a disabled fieldset is read-only. */}
          <fieldset
            disabled={!canManage}
            className="grid min-w-0 gap-x-5 gap-y-4 sm:grid-cols-2"
          >
            <TextField
              label="Full name"
              autoComplete="off"
              error={errors.fullName?.message}
              {...form.register("fullName")}
            />
            <TextField
              label="Work email"
              type="email"
              value={user.email}
              readOnly
              className="bg-muted text-ink-soft"
            />
            <TextField
              label="Role"
              value={user.role ? ROLE_NAMES[user.role] : "No role"}
              readOnly
              className="bg-muted text-ink-soft"
            />
            <TextField
              label="Branches"
              value={branchNamesOf(user)}
              readOnly
              className="bg-muted text-ink-soft"
            />
          </fieldset>

          {branchesToAdd.length > 0 ? (
            <CheckboxGroupField
              label="Add to another branch"
              options={branchesToAdd}
              error={errors.addBranchIds?.message}
              hint="The person keeps their role in each branch you tick."
              {...form.register("addBranchIds")}
            />
          ) : null}
        </form>

        <p className="text-small text-muted-foreground">{note}</p>
      </CardBody>

      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Save changes for ${user.name}?`}
        confirmLabel="Save changes"
        pending={updateUser.isPending}
        onConfirm={saveChanges}
      >
        A new branch applies immediately, and the change is logged with your
        name.
      </ConfirmDialog>
    </Card>
  );
}
