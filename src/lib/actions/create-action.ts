import "server-only";

import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";

import { ActionError } from "./action-error";
import type { ActionResult, FieldErrors } from "./types";

/**
 * Builds a Server Action that validates its input with a Zod schema before
 * running the handler.
 *
 * - Invalid input: returns { ok: false, error, fieldErrors } and the handler never runs.
 * - Handler succeeds: returns { ok: true, data }.
 * - Handler throws an ActionError: returns its message and field messages.
 * - Handler throws anything else: logs the error's name on the server and
 *   returns a generic { ok: false, error }. The real error is never sent to
 *   the browser.
 *
 * This helper only checks the input. The checks every StaffHub action also
 * needs (session, two-step sign-in, branch, can()) are added in milestone M3.
 *
 * The input is typed for callers but always re-validated here, because
 * anything sent to a Server Action from the browser is untrusted.
 */
export function createAction<TSchema extends z.ZodType, TData>(
  schema: TSchema,
  handler: (input: z.output<TSchema>) => Promise<TData>,
): (input: z.input<TSchema>) => Promise<ActionResult<TData>> {
  return async (input) => {
    const parsed = schema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors: toFieldErrors(parsed.error),
      };
    }

    try {
      return { ok: true, data: await handler(parsed.data) };
    } catch (error) {
      // Let redirect() and notFound() through: Next.js implements them by throwing.
      unstable_rethrow(error);

      // A problem the person can fix: send its message back to the form.
      if (error instanceof ActionError) {
        return {
          ok: false,
          error: error.message,
          fieldErrors: error.fieldErrors,
        };
      }

      // Log only the kind of error. Its message and details can hold personal
      // data, such as an email address in a database error, and logs must
      // never hold personal data. Full details wait for Sentry with scrubbing.
      const errorName = error instanceof Error ? error.name : "unknown";
      console.error(`Server action failed: ${errorName}`);
      return {
        ok: false,
        error: "Something went wrong. Please try again.",
        fieldErrors: {},
      };
    }
  };
}

function toFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const key =
      issue.path.length > 0 ? issue.path.map(String).join(".") : "_form";
    (fieldErrors[key] ??= []).push(issue.message);
  }

  return fieldErrors;
}
