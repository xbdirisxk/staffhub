import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// A stand-in for Supabase, so no test ever calls the real service. Each test
// sets what the stand-in answers.
const supabaseAdmin = vi.hoisted(() => ({
  createClient: vi.fn(),
  inviteUserByEmail: vi.fn(),
  updateUserById: vi.fn(),
  deleteUser: vi.fn(),
  getUserById: vi.fn(),
  listFactors: vi.fn(),
  deleteFactor: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: supabaseAdmin.createClient,
}));

import * as adminModule from "./admin";

const USER_ID = "00000000-0000-4000-8000-000000000001";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.example.com");
  vi.stubEnv("SUPABASE_SECRET_KEY", "not-a-real-key");

  supabaseAdmin.createClient.mockReturnValue({
    auth: {
      admin: {
        inviteUserByEmail: supabaseAdmin.inviteUserByEmail,
        updateUserById: supabaseAdmin.updateUserById,
        deleteUser: supabaseAdmin.deleteUser,
        getUserById: supabaseAdmin.getUserById,
        mfa: {
          listFactors: supabaseAdmin.listFactors,
          deleteFactor: supabaseAdmin.deleteFactor,
        },
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("admin.ts", () => {
  test("exports only the named Auth admin functions, never the client", () => {
    expect(Object.keys(adminModule).sort()).toEqual([
      "blockSignIn",
      "removeAuthenticatorApps",
      "removeInvitedSignIn",
      "resendInvitation",
      "sendInvitation",
      "unblockSignIn",
    ]);
  });

  test("refuses to run when the server has no secret key", async () => {
    vi.stubEnv("SUPABASE_SECRET_KEY", "");

    await expect(adminModule.blockSignIn(USER_ID)).rejects.toThrow(
      "The server has no Supabase secret key",
    );
    expect(supabaseAdmin.createClient).not.toHaveBeenCalled();
  });

  test("creates a client that keeps no session", async () => {
    supabaseAdmin.updateUserById.mockResolvedValue({ error: null });

    await adminModule.blockSignIn(USER_ID);

    expect(supabaseAdmin.createClient).toHaveBeenCalledWith(
      "https://project.example.com",
      "not-a-real-key",
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
  });
});

describe("sendInvitation", () => {
  test("returns the new user's id", async () => {
    supabaseAdmin.inviteUserByEmail.mockResolvedValue({
      data: { user: { id: USER_ID } },
      error: null,
    });

    const result = await adminModule.sendInvitation(
      "sample.tester@example.com",
      "Sample Tester",
    );

    expect(result).toEqual({ ok: true, userId: USER_ID });
    expect(supabaseAdmin.inviteUserByEmail).toHaveBeenCalledWith(
      "sample.tester@example.com",
      { data: { full_name: "Sample Tester" } },
    );
  });

  test("returns Supabase's error code when the invitation fails", async () => {
    supabaseAdmin.inviteUserByEmail.mockResolvedValue({
      data: { user: null },
      error: { code: "email_exists", message: "sample.tester@example.com" },
    });

    const result = await adminModule.sendInvitation(
      "sample.tester@example.com",
      "Sample Tester",
    );

    expect(result).toEqual({ ok: false, errorCode: "email_exists" });
  });
});

describe("blockSignIn and unblockSignIn", () => {
  test("blockSignIn blocks the sign-in for one hundred years", async () => {
    supabaseAdmin.updateUserById.mockResolvedValue({ error: null });

    await adminModule.blockSignIn(USER_ID);

    expect(supabaseAdmin.updateUserById).toHaveBeenCalledWith(USER_ID, {
      ban_duration: "876000h",
    });
  });

  test("unblockSignIn removes the block", async () => {
    supabaseAdmin.updateUserById.mockResolvedValue({ error: null });

    await adminModule.unblockSignIn(USER_ID);

    expect(supabaseAdmin.updateUserById).toHaveBeenCalledWith(USER_ID, {
      ban_duration: "none",
    });
  });

  test("a failure reports the error code, never the message", async () => {
    supabaseAdmin.updateUserById.mockResolvedValue({
      error: {
        code: "user_not_found",
        message: "No user sample.tester@example.com",
      },
    });

    await expect(adminModule.blockSignIn(USER_ID)).rejects.toThrow(
      "Could not block the sign-in (user_not_found)",
    );
  });
});

describe("removeAuthenticatorApps", () => {
  test("removes every authenticator app the person has", async () => {
    supabaseAdmin.listFactors.mockResolvedValue({
      data: { factors: [{ id: "factor-1" }, { id: "factor-2" }] },
      error: null,
    });
    supabaseAdmin.deleteFactor.mockResolvedValue({ error: null });

    await adminModule.removeAuthenticatorApps(USER_ID);

    expect(supabaseAdmin.deleteFactor).toHaveBeenCalledTimes(2);
    expect(supabaseAdmin.deleteFactor).toHaveBeenCalledWith({
      userId: USER_ID,
      id: "factor-1",
    });
  });

  test("does nothing when the person has no app", async () => {
    supabaseAdmin.listFactors.mockResolvedValue({
      data: { factors: [] },
      error: null,
    });

    await adminModule.removeAuthenticatorApps(USER_ID);

    expect(supabaseAdmin.deleteFactor).not.toHaveBeenCalled();
  });
});

describe("removeInvitedSignIn", () => {
  test("refuses an account that has ever signed in", async () => {
    supabaseAdmin.getUserById.mockResolvedValue({
      data: { user: { id: USER_ID, last_sign_in_at: "2026-12-01T09:00:00Z" } },
      error: null,
    });

    await expect(adminModule.removeInvitedSignIn(USER_ID)).rejects.toThrow(
      "Refused to remove a sign-in that has been used",
    );
    expect(supabaseAdmin.deleteUser).not.toHaveBeenCalled();
  });

  test("deletes a sign-in that was never used", async () => {
    supabaseAdmin.getUserById.mockResolvedValue({
      data: { user: { id: USER_ID, last_sign_in_at: null } },
      error: null,
    });
    supabaseAdmin.deleteUser.mockResolvedValue({ error: null });

    await adminModule.removeInvitedSignIn(USER_ID);

    expect(supabaseAdmin.deleteUser).toHaveBeenCalledWith(USER_ID);
  });
});
