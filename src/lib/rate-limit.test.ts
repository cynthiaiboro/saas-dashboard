import { beforeEach, describe, expect, it } from "vitest";
import { __clearAllRateLimits, checkRateLimit, resetRateLimit } from "./rate-limit";

const OPTIONS = { max: 3, windowMs: 1000 };

beforeEach(() => {
  __clearAllRateLimits();
});

describe("checkRateLimit", () => {
  it("allows attempts up to the max", () => {
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(true);
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(true);
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(true);
  });

  it("blocks once the max is exceeded within the window", () => {
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(false);
  });

  it("tracks keys independently", () => {
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    expect(checkRateLimit("b", OPTIONS, 0).allowed).toBe(true);
  });

  it("resets once the window has passed", () => {
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(false);
    expect(checkRateLimit("a", OPTIONS, 1001).allowed).toBe(true);
  });
});

describe("resetRateLimit", () => {
  it("clears a key's count immediately", () => {
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    checkRateLimit("a", OPTIONS, 0);
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(false);

    resetRateLimit("a");
    expect(checkRateLimit("a", OPTIONS, 0).allowed).toBe(true);
  });
});
