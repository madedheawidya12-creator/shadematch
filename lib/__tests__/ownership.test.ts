import { describe, expect, test } from "vitest";
import { isOwner } from "../ownership";

describe("ownership", () => {
  test("true hanya jika ID pemilik sama dengan user session", () => {
    expect(isOwner("user-1", "user-1")).toBe(true);
    expect(isOwner("user-1", "user-2")).toBe(false);
  });

  test("false untuk nilai null, undefined, atau kosong", () => {
    expect(isOwner(null, "user-1")).toBe(false);
    expect(isOwner("user-1", null)).toBe(false);
    expect(isOwner(undefined, undefined)).toBe(false);
    expect(isOwner("", "")).toBe(false);
    expect(isOwner("user-1", "")).toBe(false);
  });
});
