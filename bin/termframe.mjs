#!/usr/bin/env node
import fs from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { renderHtml, renderJson, renderSvg } from '../src/render.mjs';

const args = process.argv.slice(2);
if (args[0] === '--version' || args[0] === '-v') { console.log('0.4.0'); process.exit(0); }
const command = ['--help', '-h', 'help'].includes(args[0]) ? args.shift() : (args[0] && !args[0].startsWith('-') ? args.shift() : 'run');
if (['--help', '-h', 'help'].includes(command)) { printHelp(); process.exit(0); }
if (!['run', 'render'].includes(command)) { console.error(`Unknown command: ${command}. Run "termframe --help".`); process.exit(2); }

let out = 'termframe.svg';
let format = 'svg';
let title = 'terminal';
let theme = 'dark';
let width = 980;
const separator = args.indexOf('--');
const commandArgs = separator >= 0 ? args.splice(separator + 1) : [];
if (separator >= 0) args.splice(separator, 1);
let input;
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === '--out') out = args[++index] ?? out;
  else if (arg === '--format') format = args[++index] ?? format;
  else if (arg === '--title') title = args[++index] ?? title;
  else if (arg === '--theme') theme = args[++index] ?? theme;
  else if (arg === '--width') width = Number(args[++index]);
  else if (!arg.startsWith('-')) input = arg;
}
if (!['svg', 'html', 'json'].includes(format) || !['dark', 'light'].includes(theme) || !Number.isFinite(width) || width < 420) { console.error('Invalid format, theme, or width. Run "termframe --help".'); process.exit(2); }

try {
  let output = '';
  let exitCode = 0;
  if (command === 'render') {
    if (!input && process.stdin.isTTY) throw new Error('render requires a text file or piped input');
    output = input && input !== '-' ? await fs.readFile(input, 'utf8') : await readStdin();
  } else {
    if (!commandArgs.length) throw new Error('run requires a command after --, for example: termframe run -- npm test');
    const child = spawn(commandArgs[0], commandArgs.slice(1), { env: safeEnvironment(), stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = ''; let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    const result = await new Promise((resolve) => {
      child.on('error', (error) => resolve({ error }));
      child.on('close', (code, signal) => resolve({ code: code ?? 1, signal }));
    });
    output = [stdout, stderr].filter(Boolean).join(stdout && stderr ? '\n' : '');
    exitCode = result.error ? 1 : result.code;
  }
  const renderOptions = { title, theme, width, exitCode: command === 'run' ? exitCode : undefined };
  const rendered = format === 'html' ? renderHtml(output, renderOptions) : format === 'json' ? renderJson(output, renderOptions) : renderSvg(output, renderOptions);
  await fs.writeFile(out, rendered);
  console.error(`termframe: wrote ${out}`);
  process.exitCode = exitCode;
} catch (error) { console.error(`termframe: ${error.message}`); process.exitCode = 2; }

function safeEnvironment() {
  const env = { TERM: process.env.TERM ?? 'xterm-256color', PATH: process.env.PATH ?? '', LANG: process.env.LANG ?? 'C.UTF-8', TERMFRAME: '1' };
  for (const key of ['HOME', 'TMPDIR', 'TEMP', 'SystemRoot', 'ComSpec', 'PATHEXT']) if (process.env[key]) env[key] = process.env[key];
  return env;
}

async function readStdin() {
  let value = '';
  for await (const chunk of process.stdin) value += chunk;
  return value;
}

function printHelp() { console.log(`termframe 0.4.0

Turn terminal output into a shareable SVG or HTML frame without taking a screenshot.

Usage:
  termframe run [options] -- <command> [args...]
  termframe render [options] [text-file|-]

Options:
  --out <file>       Output file (default: termframe.svg)
  --format svg|html|json
  --title <text>     Window title
  --theme dark|light (default: dark)
  --width <pixels>   SVG width (default: 980)

Examples:
  termframe run --title "npm test" --out test.svg -- npm test
  termframe render --format html output.txt --out output.html
`); }
