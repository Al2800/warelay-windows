import { spawn } from "node:child_process";
import { isWindows } from "../utils/platform.js";

const SESSION = "warelay-relay";

export async function spawnRelayTmux(
  cmd = "pnpm warelay relay --verbose",
  attach = true,
  restart = true,
) {
  // Windows does not support tmux - run the relay directly
  if (isWindows()) {
    console.warn(
      "⚠️  Note: tmux is not available on Windows. Running relay directly in current terminal.",
    );
    console.warn(
      "💡 Consider using Windows Terminal with multiple tabs or 'pm2' for process management.",
    );
    console.warn(
      "   For background execution, you can also use 'pm2': npm install -g pm2 && pm2 start 'pnpm warelay relay --verbose'",
    );
    console.log("");

    // Run the command directly in the current shell
    await new Promise<void>((resolve, reject) => {
      const child = spawn(cmd, {
        stdio: "inherit",
        shell: true,
      });
      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`Command exited with code ${code}`));
      });
    });

    return SESSION;
  }

  // Unix/Linux/macOS: use tmux as normal
  if (restart) {
    await killSession(SESSION);
    await new Promise<void>((resolve, reject) => {
      const child = spawn("tmux", ["new", "-d", "-s", SESSION, cmd], {
        stdio: "inherit",
        shell: false,
      });
      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`tmux exited with code ${code}`));
      });
    });
  }

  if (attach) {
    await new Promise<void>((resolve, reject) => {
      const child = spawn("tmux", ["attach-session", "-t", SESSION], {
        stdio: "inherit",
        shell: false,
      });
      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`tmux attach exited with code ${code}`));
      });
    });
  }

  return SESSION;
}

async function killSession(name: string) {
  await new Promise<void>((resolve) => {
    const child = spawn("tmux", ["kill-session", "-t", name], {
      stdio: "ignore",
    });
    child.on("exit", () => resolve());
    child.on("error", () => resolve());
  });
}
