import { z } from "zod";

// The rules for the branch forms. The screens use them in the browser and
// the Server Actions use the same ones on the server. The database checks
// the same limits again.

// One branch, as the screens receive it from the server.
export type Branch = {
  id: string;
  name: string;
  code: string;
  // False for a branch that is switched off.
  active: boolean;
};

export const branchSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the branch name")
    .max(60, "Use 60 characters or fewer"),
  // A short code for lists and exports, such as "NLDN".
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9]{2,12}$/,
      "Use 2 to 12 letters or numbers, with no spaces",
    ),
});
export type BranchInput = z.infer<typeof branchSchema>;

const branchId = z.uuid("This branch was not found");

export const setBranchActiveSchema = z.object({
  branchId,
  active: z.boolean(),
});
export type SetBranchActiveInput = z.infer<typeof setBranchActiveSchema>;

export const chooseBranchSchema = z.object({ branchId });
export type ChooseBranchInput = z.infer<typeof chooseBranchSchema>;
