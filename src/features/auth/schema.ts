import { z } from "zod";

import { MIN_PASSWORD_LENGTH } from "./constants";

// The rules for every sign-in form. The screens use them in the browser and
// the Server Actions will use the same ones on the server.

const workEmail = z.email(
  "Enter your work email address, like name@primewaycare.com",
);

const sixDigitCode = z
  .string()
  .regex(/^\d{6}$/, "Enter all 6 digits of the code");

export const signInSchema = z.object({
  email: workEmail,
  password: z.string().min(1, "Enter your password"),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const codeSchema = z.object({
  code: sixDigitCode,
});
export type CodeInput = z.infer<typeof codeSchema>;

export const forgotPasswordSchema = z.object({
  email: workEmail,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const newPasswordSchema = z
  .object({
    password: z
      .string()
      .min(
        MIN_PASSWORD_LENGTH,
        `Use at least ${MIN_PASSWORD_LENGTH} characters`,
      ),
    confirmPassword: z.string().min(1, "Type the password again"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "The two passwords do not match",
    path: ["confirmPassword"],
  });
export type NewPasswordInput = z.infer<typeof newPasswordSchema>;

// Finishing two-step setup: the factor that was just enrolled (the person's
// authenticator app) and the first code from it.
export const twoStepSetupSchema = z.object({
  factorId: z.string().min(1),
  code: sixDigitCode,
});
export type TwoStepSetupInput = z.infer<typeof twoStepSetupSchema>;

// What an emailed link carries: a one-time token and what the link is for.
export const emailLinkSchema = z.object({
  tokenHash: z.string().min(1),
  type: z.enum(["invite", "recovery"]),
});
export type EmailLinkInput = z.infer<typeof emailLinkSchema>;

// For actions that need no input, such as signing out.
export const noInputSchema = z.object({});
export type NoInput = z.infer<typeof noInputSchema>;

// True when the password contains part of the person's name or email.
// Short words of one or two letters are ignored.
export function containsNameOrEmail(
  password: string,
  name: string,
  email: string,
): boolean {
  const lowerPassword = password.toLowerCase();
  const emailName = email.split("@")[0].toLowerCase();

  // Cut the name and the email name into words at anything that is not a
  // letter or a digit: a space, a dot, a hyphen, an underscore and so on.
  const notLetterOrDigit = /[^\p{L}\p{N}]+/u;
  const words = [
    ...name.toLowerCase().split(notLetterOrDigit),
    ...emailName.split(notLetterOrDigit),
  ];

  for (const word of words) {
    if (word.length >= 3 && lowerPassword.includes(word)) {
      return true;
    }
  }

  return false;
}
