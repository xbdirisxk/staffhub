"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { applyActionErrors } from "@/components/form/apply-action-errors";
import { CodeField } from "@/components/form/code-field";
import { FormAlert } from "@/components/form/form-alert";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import {
  useFinishTwoStepSetup,
  useStartTwoStepSetup,
} from "@/features/auth/hooks";
import { codeSchema, type CodeInput } from "@/features/auth/schema";

import { AuthCard } from "./auth-card";
import { SetupSteps } from "./setup-steps";

// Shows a long key in groups of four, which is easier to type by hand.
function groupInFours(key: string): string {
  const groups: string[] = [];
  for (let start = 0; start < key.length; start += 4) {
    groups.push(key.slice(start, start + 4));
  }
  return groups.join(" ");
}

// Second step for a newly invited person: add Primeway StaffHub to their
// authenticator app, then prove it works by entering one code.
export function TwoStepSetupScreen() {
  const router = useRouter();
  const { mutate: startSetup, data: setup } = useStartTwoStepSetup();
  const finishSetup = useFinishTwoStepSetup();
  const [formError, setFormError] = useState("");
  const form = useForm<CodeInput>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  // Ask the server for a QR code once, when the screen opens.
  const hasAskedForQrCode = useRef(false);
  useEffect(() => {
    if (hasAskedForQrCode.current) {
      return;
    }
    hasAskedForQrCode.current = true;
    startSetup();
  }, [startSetup]);

  async function onSubmit(values: CodeInput) {
    setFormError("");

    if (!setup?.ok) {
      return;
    }

    const result = await finishSetup.mutateAsync({
      factorId: setup.data.factorId,
      code: values.code,
    });

    if (!result.ok) {
      setFormError(applyActionErrors(form, result));
      return;
    }

    router.push(result.data.next);
  }

  // Three states: still loading, failed, or ready with a QR code.
  let qrCodeArea = (
    <p role="status" className="text-muted-foreground">
      Preparing your QR code…
    </p>
  );

  if (setup && !setup.ok) {
    qrCodeArea = (
      <div className="flex flex-col items-start gap-3">
        <FormAlert tone="error">{setup.error}</FormAlert>
        <Button type="button" variant="outline" onClick={() => startSetup()}>
          Try again
        </Button>
      </div>
    );
  }

  if (setup?.ok) {
    qrCodeArea = (
      <div className="flex flex-wrap items-center gap-4">
        <div className="rounded-xl border bg-background p-2.5">
          <Image
            src={setup.data.qrCode}
            alt="QR code for your authenticator app"
            width={112}
            height={112}
            unoptimized
            className="size-28"
          />
        </div>
        <div className="min-w-0 flex-1 text-muted-foreground">
          Scan this with your app, or type the key in by hand:
          <div className="mt-1.5 text-base font-semibold tracking-[0.08em] break-all text-foreground">
            {groupInFours(setup.data.secret)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <AuthCard
      wide
      top={<SetupSteps currentStep={1} />}
      title="Turn on two-step verification"
      lead="Required for every account. You need an authenticator app on your phone."
    >
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div className="rounded-xl border bg-background p-4">
          <p className="font-medium">Authenticator app</p>
          <p className="mt-0.5 text-muted-foreground">
            Google Authenticator, Microsoft Authenticator or any other
            authenticator app.
          </p>
          <div className="mt-4">{qrCodeArea}</div>
        </div>

        <Controller
          control={form.control}
          name="code"
          render={({ field, fieldState }) => (
            <CodeField
              label="Enter the code your app shows now"
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />

        <SubmitButton pending={form.formState.isSubmitting}>
          Finish setup and sign in
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
