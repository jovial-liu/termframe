import test from 'node:test';
import assert from 'node:assert/strict';
import { renderHtml, renderJson, renderSvg } from '../src/render.mjs';
import { redact } from '../src/redact.mjs';

test('renders ANSI colors into a standalone SVG', () => {
  const svg = renderSvg('\u001b[32mok\u001b[0m <safe>', { title: 'build' });
  assert.match(svg, /<svg/);
  assert.match(svg, /#7ee787/);
  assert.match(svg, /&lt;safe&gt;/);
  assert.match(svg, /build/);
});

test('shows the wrapped command exit code in the frame', () => {
  const svg = renderSvg('failed', { title: 'CI', exitCode: 7 });
  assert.match(svg, /exit 7/);
  assert.match(svg, /#ff7b72/);
  assert.equal(JSON.parse(renderJson('failed', { exitCode: 7 })).exitCode, 7);
});

test('renders HTML and JSON without leaking token-shaped output', () => {
  const output = 'TOKEN=super-secret ghp_1234567890123456789012345678901234567890';
  assert.doesNotMatch(renderHtml(output), /super-secret|ghp_/);
  assert.deepEqual(JSON.parse(renderJson(output)).lines, ['TOKEN=<redacted> <redacted>']);
  assert.equal(redact(output), 'TOKEN=<redacted> <redacted>');
});
