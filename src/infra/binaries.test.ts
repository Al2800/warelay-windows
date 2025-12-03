import { describe, expect, it, vi, beforeEach } from "vitest";

import type { RuntimeEnv } from "../runtime.js";
import { ensureBinary } from "./binaries.js";

// Mock the platform module
vi.mock("../utils/platform.js", () => ({
  findBinary: vi.fn(),
}));

import { findBinary } from "../utils/platform.js";
const mockFindBinary = findBinary as ReturnType<typeof vi.fn>;

describe("ensureBinary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("passes through when binary exists", async () => {
    mockFindBinary.mockResolvedValue("/usr/bin/node");
    const runtime: RuntimeEnv = {
      log: vi.fn(),
      error: vi.fn(),
      exit: vi.fn(),
    };
    await ensureBinary("node", runtime);
    expect(findBinary).toHaveBeenCalledWith("node");
    expect(runtime.error).not.toHaveBeenCalled();
    expect(runtime.exit).not.toHaveBeenCalled();
  });

  it("logs and exits when missing", async () => {
    mockFindBinary.mockResolvedValue(null);
    const error = vi.fn();
    const exit = vi.fn(() => {
      throw new Error("exit");
    });
    await expect(
      ensureBinary("ghost", { log: vi.fn(), error, exit }),
    ).rejects.toThrow("exit");
    expect(error).toHaveBeenCalledWith(
      "Missing required binary: ghost. Please install it.",
    );
    expect(exit).toHaveBeenCalledWith(1);
  });
});
