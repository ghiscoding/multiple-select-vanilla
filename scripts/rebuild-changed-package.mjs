import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const packageName = process.env.LERNA_PACKAGE_NAME;
const changedFiles = process.env.LERNA_FILE_CHANGES;

if (!packageName || !changedFiles) {
  throw new Error('Lerna watch must set LERNA_PACKAGE_NAME and LERNA_FILE_CHANGES.');
}

const pnpmArgs = ['-r', '--filter', packageName, 'build:watch', `--files=${changedFiles}`];
const pnpmCliPath = process.env.npm_execpath;
const command = pnpmCliPath ? process.execPath : process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const args = pnpmCliPath ? [pnpmCliPath, ...pnpmArgs] : pnpmArgs;
const rootDir = fileURLToPath(new URL('../', import.meta.url));
const child = spawn(command, args, {
  cwd: rootDir,
  stdio: 'inherit',
  shell: !pnpmCliPath && process.platform === 'win32',
});

child.on('error', (error) => {
  throw error;
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exitCode = code ?? 1;
  }
});
