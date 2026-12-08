import type { ActionResult } from "./types";

/**
 * Calls a Server Action from the browser and never throws.
 *
 * A Server Action normally answers with { ok: true } or { ok: false }. But if
 * the request never arrives, for example when the connection drops, the call
 * itself throws. This turns that into an ordinary failed result, so a form
 * only has one kind of failure to handle.
 */
export async function callAction<TInput, TData>(
  action: (input: TInput) => Promise<ActionResult<TData>>,
  input: TInput,
): Promise<ActionResult<TData>> {
  try {
    return await action(input);
  } catch {
    return {
      ok: false,
      error:
        "We could not reach the server. Check your connection and try again.",
      fieldErrors: {},
    };
  }
}
