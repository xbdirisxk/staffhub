import { z } from "zod";

import { ROLES, type BranchSummary, type Role } from "./roles";

// The rules for the user forms. The screens use them in the browser and the
// Server Actions use the same ones on the server.

export type UserStatus = "INVITED" | "ACTIVE" | "DEACTIVATED";

// One user, as the screens receive it from the server.
export type UserSummary = {
  id: string;
  name: string;
  email: string;
  // Null only for an account that was never given a role, which the app
  // itself never makes.
  role: Role | null;
  // The person's branches that the signed-in person may see. Empty for an
  // Admin, who works across every branch.
  branches: BranchSummary[];
  status: UserStatus;
  // Dates are text in the standard form, such as "2026-11-16T09:12:00Z".
  invitedAt: string;
  // Empty when nobody invited them, as with the first account.
  invitedByName: string;
  // Null until the person finishes setting up their authenticator app.
  setupCompletedAt: string | null;
  // Null when the person has never signed in.
  lastSignInAt: string | null;
  hasTwoStep: boolean;
};

const fullName = z
  .string()
  .trim()
  .min(2, "Enter the person’s full name")
  .max(80, "Use 80 characters or fewer");

const role = z.enum(ROLES, "Choose a role");

// The ids of the chosen branches. An Admin has none.
const branchIds = z.array(z.uuid("Choose a branch"));

const userId = z.uuid("This user was not found");

// An Admin has no branch. Everyone else must have at least one.
function hasBranchWhenNeeded(values: { role: Role; branchIds: string[] }) {
  if (values.role === "ADMIN") {
    return true;
  }
  return values.branchIds.length > 0;
}

const branchIsMissing = {
  message: "Choose at least one branch",
  path: ["branchIds"],
};

export const inviteUserSchema = z
  .object({
    fullName,
    email: z.email("Enter a work email address, like name@primewaycare.com"),
    role,
    branchIds,
  })
  .refine(hasBranchWhenNeeded, branchIsMissing);
export type InviteUserInput = z.infer<typeof inviteUserSchema>;

// Changing a user: their name, and (for an Admin) more branches to add.
// A role cannot be changed and a branch cannot be taken away yet (G24).
export const editUserSchema = z.object({
  userId,
  fullName,
  addBranchIds: branchIds,
});
export type EditUserInput = z.infer<typeof editUserSchema>;

// For the actions that only need to know which user: resend the invitation,
// reset two-step, deactivate and reactivate.
export const userIdSchema = z.object({ userId });
export type UserIdInput = z.infer<typeof userIdSchema>;
