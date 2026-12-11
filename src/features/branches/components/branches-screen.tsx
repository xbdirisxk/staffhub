"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { FormAlert } from "@/components/form/form-alert";
import { SubmitButton } from "@/components/form/submit-button";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, Td, Th } from "@/components/ui/data-table";
import { Pill } from "@/components/ui/pill";
import {
  PageContent,
  PageHead,
} from "@/features/shell/components/page-content";
import { PageMessage } from "@/features/shell/components/page-message";
import { TopBar } from "@/features/shell/components/top-bar";

import { useBranches, useCreateBranch, useSetBranchActive } from "../hooks";
import { branchSchema, type Branch, type BranchInput } from "../schema";

// The Branches page, for Admins: every branch, a form to add one, and the
// switch that turns a branch off or back on.
export function BranchesScreen() {
  const branches = useBranches();

  let summary = "";
  if (branches.data) {
    const all = branches.data.branches;
    const switchedOn = all.filter((branch) => branch.active).length;
    summary = `${all.length} branches · ${switchedOn} switched on · ${all.length - switchedOn} switched off`;
  }

  return (
    <>
      <TopBar crumbs={[{ label: "Branches" }]} />

      <PageContent className="max-w-5xl">
        <PageHead title="Branches" sub={summary} />

        {branches.isPending ? (
          <PageMessage title="Loading the branches…" loading />
        ) : null}

        {branches.isError ? (
          <PageMessage title="The branches could not be loaded">
            Check your connection, then try again.
            <Button
              type="button"
              variant="outline"
              onClick={() => branches.refetch()}
            >
              Try again
            </Button>
          </PageMessage>
        ) : null}

        {branches.data ? (
          <>
            <BranchesTable branches={branches.data.branches} />
            <AddBranchCard />
          </>
        ) : null}
      </PageContent>
    </>
  );
}

type BranchesTableProps = {
  branches: Branch[];
};

function BranchesTable({ branches }: BranchesTableProps) {
  // The branch the Admin is about to switch off or on, while the "are you
  // sure?" box is open.
  const [branchToChange, setBranchToChange] = useState<Branch | null>(null);
  const setBranchActive = useSetBranchActive();

  async function onConfirm() {
    if (!branchToChange) {
      return;
    }

    const willBeActive = !branchToChange.active;
    const result = await setBranchActive.mutateAsync({
      branchId: branchToChange.id,
      active: willBeActive,
    });
    setBranchToChange(null);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(
      willBeActive
        ? `${branchToChange.name} is switched on`
        : `${branchToChange.name} is switched off`,
    );
  }

  if (branches.length === 0) {
    return (
      <PageMessage title="There are no branches yet">
        Add the first branch below. HR users and Branch Managers can only be
        invited into a branch.
      </PageMessage>
    );
  }

  const isSwitchingOff = branchToChange?.active === true;

  return (
    <Card className="overflow-hidden">
      <DataTable minWidthClass="min-w-[36rem]">
        <thead>
          <tr>
            <Th>Branch</Th>
            <Th>Code</Th>
            <Th>Status</Th>
            <Th>
              <span className="sr-only">Switch on or off</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {branches.map((branch) => (
            <tr key={branch.id}>
              <Td className="font-medium">{branch.name}</Td>
              <Td>{branch.code}</Td>
              <Td>
                {branch.active ? (
                  <Pill tone="ok">Switched on</Pill>
                ) : (
                  <Pill tone="gray">Switched off</Pill>
                )}
              </Td>
              <Td>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setBranchToChange(branch)}
                >
                  {branch.active ? "Switch off" : "Switch on"}
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </DataTable>
      <CardFooter>
        A branch is never deleted here. Switching one off hides it from its
        staff until an Admin switches it back on.
      </CardFooter>

      <ConfirmDialog
        open={branchToChange !== null}
        onOpenChange={(open) => {
          if (!open) {
            setBranchToChange(null);
          }
        }}
        title={
          isSwitchingOff
            ? `Switch off ${branchToChange?.name}?`
            : `Switch ${branchToChange?.name} back on?`
        }
        confirmLabel={isSwitchingOff ? "Switch off" : "Switch on"}
        danger={isSwitchingOff}
        pending={setBranchActive.isPending}
        onConfirm={onConfirm}
      >
        {isSwitchingOff
          ? "Its HR users and Branch Managers lose access to this branch straight away. Anyone who also works in another branch keeps that one. Nothing is deleted: the branch, its people and its records stay as they are, and an Admin can switch it back on at any time."
          : "Its HR users and Branch Managers get their access to this branch back straight away."}
      </ConfirmDialog>
    </Card>
  );
}

const emptyForm: BranchInput = { name: "", code: "" };

function AddBranchCard() {
  const [formError, setFormError] = useState("");
  const createBranch = useCreateBranch();
  const form = useForm<BranchInput>({
    resolver: zodResolver(branchSchema),
    defaultValues: emptyForm,
  });
  const errors = form.formState.errors;

  async function onSubmit(values: BranchInput) {
    setFormError("");

    const result = await createBranch.mutateAsync(values);
    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    toast.success(`${result.data.name} added`);
    form.reset(emptyForm);
  }

  return (
    <Card>
      <CardHeader title="Add a branch" />
      <CardBody>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <TextField
              label="Branch name"
              autoComplete="off"
              error={errors.name?.message}
              {...form.register("name")}
            />
            <TextField
              label="Short code"
              autoComplete="off"
              hint="2 to 12 letters or numbers, for lists and exports."
              error={errors.code?.message}
              {...form.register("code")}
            />
          </div>

          <div>
            <SubmitButton pending={form.formState.isSubmitting}>
              Add branch
            </SubmitButton>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
