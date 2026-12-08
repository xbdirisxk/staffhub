// Turns Supabase's error codes into the messages our screens show.
// The full list of codes is at
// https://supabase.com/docs/guides/auth/debugging/error-codes

export const GENERAL_ERROR = "Something went wrong. Please try again.";
export const CHECK_FIELD_ERROR = "Check the highlighted field and try again.";
export const SESSION_ENDED_ERROR =
  "Your sign-in has run out. Go back and sign in again.";

const WRONG_EMAIL_OR_PASSWORD =
  "Email or password is incorrect. Check both and try again.";

// For the sign-in form. A deactivated account and an invitation that was never
// accepted get the same message as a wrong password, so nobody can use this
// form to find out which emails have an account.
export function signInErrorMessage(code: string | undefined): string {
  if (code === "invalid_credentials") {
    return WRONG_EMAIL_OR_PASSWORD;
  }
  if (code === "user_banned") {
    return WRONG_EMAIL_OR_PASSWORD;
  }
  if (code === "email_not_confirmed") {
    return WRONG_EMAIL_OR_PASSWORD;
  }
  if (code === "over_request_rate_limit") {
    return "Too many attempts. Wait a few minutes, then try again.";
  }
  return GENERAL_ERROR;
}

// For the 6-digit code field.
export function codeErrorMessage(code: string | undefined): string {
  if (code === "mfa_verification_failed") {
    return "That code is not right. Check it and try again.";
  }
  if (code === "mfa_challenge_expired") {
    return "That code has expired. Enter the newest code.";
  }
  if (code === "over_request_rate_limit") {
    return "Too many attempts. Wait a minute, then try again.";
  }
  return "We could not check that code. Try again.";
}

// For the new-password field.
export function passwordErrorMessage(code: string | undefined): string {
  if (code === "weak_password") {
    return "This password is too common. Choose one that is harder to guess.";
  }
  if (code === "same_password") {
    return "This is your current password. Choose a new one.";
  }
  return "We could not save that password. Try again.";
}
