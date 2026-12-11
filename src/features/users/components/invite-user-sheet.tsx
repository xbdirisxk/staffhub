"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import {
  CheckboxGroupField,
  type CheckboxOption,
} from "@/components/form/checkbox-group-field";
import { FormAlert } from "@/components/form/form-alert";
import { SelectField } from "@/components/form/select-field";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { INVITE_LINK_HOURS } from "@/features/auth/constants";
import { useBranches } from "@/features/branches/hooks";
import { can, rolesThatCanBeGivenBy, type Person } from "@/lib/permissions";

import { useInviteUser } from "../hooks";
import { abilitiesFor } from "../role-details";
import { ROLE_NAMES } from "../roles";
import { inviteUserSchema, type InviteUserInput } from "../schema";

type InviteUserSheetProps = {
  // The signed-in Admin or Branch Manager. Their role decides which roles and
  // branches they may choose.
  me: Person;
};

const emptyForm: InviteUserInput = {
  fullName: "",
  email: "",
  role: "HR",
  // No branch is ticked in advance.
  branchIds: [],
};

// The "Invite user" button and the panel it opens from the right.
// The invite is checked in the browser, confirmed, then sent to the server,
// which checks it again.
export function InviteUserSheet({ me }: InviteUserSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [formError, setFormError] = useState("");
  const branches = useBranches();
  const inviteUser = useInviteUser();

  const form = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: emptyForm,
  });
  const errors = form.formState.errors;
  const role = useWatch({ control: form.control, name: "role" });
  const branchIds = useWatch({ control: form.control, name: "branchIds" });
  const fullName = useWatch({ control: form.control, name: "fullName" });

  // Only branches that are switched on, and that this person may use.
  const branchOptions: CheckboxOption[] = [];
  const chosenNames: string[] = [];
  for (const branch of branches.data?.branches ?? []) {
    if (!branch.active || !can(me, "branch.access", { branchId: branch.id })) {
      continue;
    }
    branchOptions.push({ value: branch.id, label: branch.name });
    if (branchIds.includes(branch.id)) {
      chosenNames.push(branch.name);
    }
  }

  const isAdminRole = role === "ADMIN";
  // An Admin may give a person several branches. A Branch Manager gives one,
  // and an Admin adds any others later.
  const mayChooseSeveral = me.role === "ADMIN";

  let branchWords = chosenNames.join(", ");
  if (isAdminRole) {
    branchWords = "All branches";
  }

  const abilities = abilitiesFor(role, chosenNames.join(", "));
  const roleOptions = rolesThatCanBeGivenBy(me).map((oneRole) => ({
    value: oneRole,
    label: ROLE_NAMES[oneRole],
  }));

  // A branch must exist before anyone but an Admin is invited.
  const hasNoBranches = branches.isSuccess && branchOptions.length === 0;

  function onRoleChange(newRole: string) {
    // An Admin works across every branch, so they have none of their own.
    if (newRole === "ADMIN") {
      form.setValue("branchIds", []);
    }
  }

  // The form is valid: ask "are you sure?" before sending.
  function onSubmit(values: InviteUserInput) {
    setFormError("");

    if (!can(me, "user.manage", { invite: values })) {
      form.setError("branchIds", {
        message: "Choose one branch. An Admin can add more later.",
      });
      return;
    }
    setIsConfirming(true);
  }

  async function sendInvite() {
    const result = await inviteUser.mutateAsync(form.getValues());
    setIsConfirming(false);

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    toast.success(`Invite sent to ${result.data.email}`);
    form.reset(emptyForm);
    setIsOpen(false);
  }

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        <Plus aria-hidden />
        Invite user
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          <SheetHeader className="border-b border-line-soft px-5 py-4">
            <SheetTitle className="text-base font-semibold">
              Invite a user
            </SheetTitle>
            <SheetDescription>
              The link lasts {INVITE_LINK_HOURS} hours
            </SheetDescription>
          </SheetHeader>

          {branches.isPending ? (
            <p className="p-5 text-muted-foreground">Loading the branches…</p>
          ) : null}

          {branches.isError ? (
            <div className="p-5">
              <FormAlert tone="error">
                The branches could not be loaded. Close this panel and try
                again.
              </FormAlert>
            </div>
          ) : null}

          {/* The form waits for the branches, so its list is complete from
              the start. */}
          {branches.isSuccess ? (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              noValidate
              className="flex flex-col gap-4 p-5"
            >
              {formError ? (
                <FormAlert tone="error">{formError}</FormAlert>
              ) : null}

              {hasNoBranches ? (
                <FormAlert tone="info">
                  There are no branches yet. Add one in{" "}
                  <Link
                    href="/branches"
                    className="font-semibold text-primary underline-offset-2 hover:underline"
                  >
                    Branches
                  </Link>{" "}
                  before you invite an HR user or a Branch Manager.
                </FormAlert>
              ) : null}

              <TextField
                label="Full name"
                autoComplete="off"
                error={errors.fullName?.message}
                {...form.register("fullName")}
              />
              <TextField
                label="Work email"
                type="email"
                autoComplete="off"
                placeholder="name@primewaycare.com"
                error={errors.email?.message}
                {...form.register("email")}
              />

              <SelectField
                label="Role"
                options={roleOptions}
                error={errors.role?.message}
                {...form.register("role", {
                  onChange: (event) => onRoleChange(event.target.value),
                })}
              />

              {isAdminRole ? (
                <p className="text-small text-muted-foreground">
                  An Admin works across every branch, so there is no branch to
                  choose.
                </p>
              ) : (
                <CheckboxGroupField
                  label={mayChooseSeveral ? "Branches" : "Branch"}
                  options={branchOptions}
                  error={errors.branchIds?.message}
                  hint={
                    mayChooseSeveral
                      ? "Tick every branch this person will work in."
                      : "Tick one branch. An Admin can add more later."
                  }
                  {...form.register("branchIds")}
                />
              )}

              <div className="rounded-md bg-muted px-3.5 py-3">
                <div className="mb-1.5 text-small font-medium text-ink-soft">
                  What this role can do
                </div>
                <ul className="flex flex-col gap-1.5 text-small text-ink-soft">
                  {abilities.can.map((ability) => (
                    <li key={ability}>{ability}</li>
                  ))}
                  {abilities.cannot ? (
                    <li className="text-muted-foreground">
                      {abilities.cannot}
                    </li>
                  ) : null}
                </ul>
              </div>

              <Button type="submit" className="w-full">
                Send invite
              </Button>
            </form>
          ) : null}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Send the invite to ${fullName}?`}
        confirmLabel="Send invite"
        pending={inviteUser.isPending}
        onConfirm={sendInvite}
      >
        {ROLE_NAMES[role]}, {branchWords}. The link lasts {INVITE_LINK_HOURS}{" "}
        hours and the invite is logged with your name.
      </ConfirmDialog>
    </>
  );
}
