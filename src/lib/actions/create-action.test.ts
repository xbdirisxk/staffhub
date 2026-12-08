import { describe, expect, test, vi } from "vitest";
import { z } from "zod";

import { ActionError } from "./action-error";
import { createAction } from "./create-action";

const nameSchema = z.object({ name: z.string().min(1, "Enter a name") });

describe("createAction", () => {
  test("returns the handler's data when the input is valid", async () => {
    const action = createAction(nameSchema, async ({ name }) => {
      return { greeting: `Hello, ${name}` };
    });

    const result = await action({ name: "Test Person" });

    expect(result).toEqual({
      ok: true,
      data: { greeting: "Hello, Test Person" },
    });
  });

  test("returns field messages and skips the handler when the input is invalid", async () => {
    let handlerRan = false;
    const action = createAction(nameSchema, async () => {
      handlerRan = true;
      return null;
    });

    const result = await action({ name: "" });

    expect(result).toEqual({
      ok: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors: { name: ["Enter a name"] },
    });
    expect(handlerRan).toBe(false);
  });

  test("passes on the message of an ActionError", async () => {
    const action = createAction(nameSchema, async () => {
      throw new ActionError("Email or password is incorrect.");
    });

    const result = await action({ name: "Test Person" });

    expect(result).toEqual({
      ok: false,
      error: "Email or password is incorrect.",
      fieldErrors: {},
    });
  });

  test("passes on the field messages of an ActionError", async () => {
    const action = createAction(nameSchema, async () => {
      throw new ActionError("Check the highlighted field and try again.", {
        code: ["That code is not right."],
      });
    });

    const result = await action({ name: "Test Person" });

    expect(result).toEqual({
      ok: false,
      error: "Check the highlighted field and try again.",
      fieldErrors: { code: ["That code is not right."] },
    });
  });

  test("hides the details of an unexpected error", async () => {
    // The helper logs unexpected errors. Keep the test output clean.
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const action = createAction(nameSchema, async () => {
      throw new Error("database password is hunter2");
    });

    const result = await action({ name: "Test Person" });

    expect(result).toEqual({
      ok: false,
      error: "Something went wrong. Please try again.",
      fieldErrors: {},
    });
    // The log names the kind of error and nothing else.
    expect(logged).toHaveBeenCalledWith("Server action failed: Error");
    expect(JSON.stringify(logged.mock.calls)).not.toContain("hunter2");
    logged.mockRestore();
  });
});
