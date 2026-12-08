import type { FieldErrors } from "./types";

/**
 * Throw this from a Server Action handler when something the person can fix
 * went wrong, for example a wrong password. createAction sends its message,
 * and any field messages, back to the form.
 *
 * Any other error is treated as unexpected: it is logged on the server and the
 * browser only sees a general message.
 */
export class ActionError extends Error {
  fieldErrors: FieldErrors;

  constructor(message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ActionError";
    this.fieldErrors = fieldErrors;
  }
}
