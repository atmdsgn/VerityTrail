import { describe, expect, it } from "vitest";
import { validateUpload } from "./upload";

function file(name: string, type = "text/plain", size = 10) {
  return { name, type, size } as File;
}

describe("upload validation", () => {
  it("accepts a text file with rights confirmation", () => {
    expect(validateUpload(file("notice.txt"), true)).toEqual({ valid: true, errors: [] });
  });

  it("rejects unsupported files, oversized files, and missing rights confirmation", () => {
    const result = validateUpload(file("notice.exe", "application/octet-stream", 11 * 1024 * 1024), false);
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });
});
