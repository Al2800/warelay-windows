import { platform } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export type Platform = 'windows' | 'darwin' | 'linux' | 'unknown';

export function getPlatform(): Platform {
  const p = platform();
  if (p === 'win32') return 'windows';
  if (p === 'darwin') return 'darwin';
  if (p === 'linux') return 'linux';
  return 'unknown';
}

export function isWindows(): boolean {
  return getPlatform() === 'windows';
}

export function isMacOS(): boolean {
  return getPlatform() === 'darwin';
}

export function isLinux(): boolean {
  return getPlatform() === 'linux';
}

/**
 * Cross-platform binary existence check
 * Windows: Uses 'where' command
 * Unix: Uses 'which' command
 */
export async function findBinary(name: string): Promise<string | null> {
  const command = isWindows() ? 'where' : 'which';

  try {
    const { stdout } = await execFileAsync(command, [name], {
      timeout: 5000,
      encoding: 'utf8',
    });

    // 'where' on Windows can return multiple paths, take the first one
    const firstPath = stdout.trim().split(/\r?\n/)[0];
    return firstPath || null;
  } catch {
    return null;
  }
}

/**
 * Get appropriate kill signal for platform
 * Windows: Returns 'SIGTERM' (Node translates to TerminateProcess)
 * Unix: Returns requested signal
 */
export function getKillSignal(preferredSignal: NodeJS.Signals = 'SIGKILL'): NodeJS.Signals {
  if (isWindows()) {
    return 'SIGTERM';
  }
  return preferredSignal;
}

/**
 * Get platform-appropriate package manager command
 */
export function getPackageManagerCommand(): string | null {
  if (isWindows()) return 'winget';
  if (isMacOS()) return 'brew';
  if (isLinux()) return 'apt';
  return null;
}

/**
 * Get platform name for user messaging
 */
export function getPlatformName(): string {
  const p = getPlatform();
  return p === 'darwin' ? 'macOS' : p === 'windows' ? 'Windows' : p;
}
