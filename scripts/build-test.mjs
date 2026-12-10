import { spawnSync } from 'node:child_process';

const version = String(process.argv[2] ?? '').trim();
if (!/^\d+\.\d+\.\d+-test\.\d+$/.test(version)) {
  console.error('Usage: npm run build:test -- <version>-test.<number>');
  process.exit(1);
}
const { error, status } = spawnSync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, STARMAP_EDITION: 'public', STARMAP_PUBLIC_VERSION: version },
});
if (error) console.error(error);
process.exit(status ?? 1);
