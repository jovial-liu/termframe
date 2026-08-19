import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

test('renders piped stdin into an SVG artifact', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'termframe-cli-'));
  const output = path.join(dir, 'stdin.svg');
  const child = spawn(process.execPath, [path.resolve('bin/termframe.mjs'), 'render', '--out', output], { stdio: ['pipe', 'ignore', 'pipe'] });
  child.stdin.end('\u001b[32mstdin ok\u001b[0m\n');
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 0);
  const svg = await fs.readFile(output, 'utf8');
  assert.match(svg, /stdin ok/);
  assert.match(svg, /#7ee787/);
});
