import { findBinary } from "../utils/platform.js";
import { defaultRuntime, type RuntimeEnv } from "../runtime.js";

export async function ensureBinary(
  name: string,
  runtime: RuntimeEnv = defaultRuntime,
): Promise<void> {
  const found = await findBinary(name);

  if (!found) {
    runtime.error(`Missing required binary: ${name}. Please install it.`);
    runtime.exit(1);
  }
}
