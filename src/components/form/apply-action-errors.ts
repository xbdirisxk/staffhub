import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

import type { FieldErrors } from "@/lib/actions/types";

type FailedAction = {
  error: string;
  fieldErrors: FieldErrors;
};

// Puts the messages from a failed action into the form.
//
// If the action named the fields that are wrong, each message goes beside its
// field and this returns "". Otherwise it returns the general message, for the
// form to show above its fields.
export function applyActionErrors<TValues extends FieldValues>(
  form: UseFormReturn<TValues>,
  failed: FailedAction,
): string {
  const fieldNames = Object.keys(failed.fieldErrors);

  if (fieldNames.length === 0) {
    return failed.error;
  }

  for (const fieldName of fieldNames) {
    const firstMessage = failed.fieldErrors[fieldName][0];
    form.setError(fieldName as Path<TValues>, { message: firstMessage });
  }

  return "";
}
