import { spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ignored = new Set(['node_modules', '.git', 'dist', '.wrangler', 'data', '.preview', '.github', 'deploy']);

function ignoredPath(relative) {
  return relative.split('/').some((part) => ignored.has(part));
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) console.error(`${command} ${args.join(' ')} failed (${result.status})`);
  return result.status === 0;
}

function composeUp() {
  const started = Date.now();
  console.log(`[watch] rebuilding test stack...`);
  const ok = run('docker', ['compose', 'up', '-d', '--build', '--remove-orphans']);
  console.log(ok ? `[watch] test stack updated in ${((Date.now() - started) / 1000).toFixed(1)}s` : '[watch] update failed');
}

composeUp();

let timer;
watch(root, { recursive: true }, (_event, filename) => {
  if (!filename || ignoredPath(filename)) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    console.log(`[watch] change: ${filename}`);
    composeUp();
  }, 700);
});

process.on('SIGTERM', () => process.exit(0));
process.on('SIGINT', () => process.exit(0));

console.log('[watch] waiting for changes...');
