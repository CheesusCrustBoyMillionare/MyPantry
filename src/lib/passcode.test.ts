import { describe, expect, it } from "vitest";
import { checkPasscode } from "./passcode";

describe("checkPasscode", () => {
  it("accepts only the exact passcode", () => {
    expect(checkPasscode("tomato soup", "tomato soup", true)).toBe("ok");
    expect(checkPasscode("tomato", "tomato soup", true)).toBe("wrong");
    expect(checkPasscode("Tomato soup", "tomato soup", true)).toBe("wrong");
    expect(checkPasscode(null, "tomato soup", true)).toBe("missing");
    expect(checkPasscode("", "tomato soup", true)).toBe("missing");
  });

  it("fails closed in production when no passcode is configured", () => {
    expect(checkPasscode("anything", undefined, true)).toBe("not-configured");
    expect(checkPasscode(null, "", true)).toBe("not-configured");
  });

  it("is optional in local development", () => {
    expect(checkPasscode(null, undefined, false)).toBe("ok");
    expect(checkPasscode("wrong", "right", false)).toBe("wrong");
  });
});
