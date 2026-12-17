import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
// Jenkins appends --ci. Node's built-in runner needs no CI-specific switches.
const files = ['test', 'tests']
  .flatMap((dir) =>
    readdirSync(dir)
      .filter((n) => n.endsWith('.test.mjs') || n.endsWith('.test.js'))
      .map((n) => dir + '/' + n),
  )
  .sort();
const run = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
process.exitCode = run.status ?? 1;
