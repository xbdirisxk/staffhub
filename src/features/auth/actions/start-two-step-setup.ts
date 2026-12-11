"use server";

import { ActionError } from "@/lib/actions/action-error";
import { createAction } from "@/lib/actions/create-action";
import { createClient } from "@/lib/supabase/server";

import { GENERAL_ERROR, SESSION_ENDED_ERROR } from "../error-messages";
import { toQrCodeImageSrc } from "../qr-code";
import { noInputSchema } from "../schema";

/**
 * Starts two-step setup: enrols a new authenticator factor for the signed-in
 * person and returns what they need to add it to their app.
 *
 * - qrCode: a picture to scan, ready to use as the `src` of an <img>.
 * - secret: the same key as text, for typing in by hand.
 * - factorId: sent back with the first code, to finish the setup.
 *
 * The factor does nothing until finishTwoStepSetup accepts a code from it.
 */
export const startTwoStepSetup = createAction(noInputSchema, async () => {
  const supabase = await createClient();

  // Supabase checks the session here, so a signed-out request stops.
  const { data: factors, error: factorsError } =
    await supabase.auth.mfa.listFactors();
  if (factorsError) {
    throw new ActionError(SESSION_ENDED_ERROR);
  }

  if (factors.totp.length > 0) {
    throw new ActionError(
      "Two-step verification is already on for this account.",
    );
  }

  // Remove setups that were started but never finished, so there is only
  // ever one QR code that works.
  for (const factor of factors.all) {
    if (factor.status === "unverified") {
      await supabase.auth.mfa.unenroll({ factorId: factor.id });
    }
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    // The name the person sees in their authenticator app.
    issuer: "Primeway StaffHub",
  });
  if (error) {
    console.error("Two-step setup could not start:", error.code);
    throw new ActionError(GENERAL_ERROR);
  }

  return {
    factorId: data.id,
    qrCode: toQrCodeImageSrc(data.totp.qr_code),
    secret: data.totp.secret,
  };
});
