/**
 * Validation messages keyed by field path, for example "name" or
 * "address.postcode". Messages that belong to the whole form use the key "_form".
 */
export type FieldErrors = Record<string, string[]>;

/**
 * What every Server Action returns. This file has no server code, so Client
 * Components can import these types.
 */
export type ActionResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; error: string; fieldErrors: FieldErrors };
