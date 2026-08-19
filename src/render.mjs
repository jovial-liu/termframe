import { redact } from './redact.mjs';

const DARK = { background: '#10131a', foreground: '#e6edf3', muted: '#7d8590', chrome: '#1f2633', red: '#ff7b72', green: '#7ee787', yellow: '#ffa657', blue: '#79c0ff', magenta: '#d2a8ff', cyan: '#a5d6ff' };
const LIGHT = { background: '#f6f8fa', foreground: '#24292f', muted: '#57606a', chrome: '#d0d7de', red: '#cf222e', green: '#1a7f37', yellow: '#9a6700', blue: '#0969da', magenta: '#8250df', cyan: '#0550ae' };
const COLORS = { 30: 'foreground', 31: 'red', 32: 'green', 33: 'yellow', 34: 'blue', 35: 'magenta', 36: 'cyan', 37: 'foreground', 90: 'muted' };

export function renderSvg(input, options = {}) {
  const theme = options.theme === 'light' ? LIGHT : DARK;
  const title = options.title ?? 'terminal';
  const width = Math.max(420, Number(options.width) || 980);
  const exitCode = Number.isInteger(options.exitCode) ? options.exitCode : null;
  const statusColor = exitCode === null ? theme.muted : exitCode === 0 ? theme.green : theme.red;
  const statusText = exitCode === null ? '' : `exit ${exitCode}`;
  const padding = 28;
  const lineHeight = 22;
  const lines = redact(input).replace(/\r/g, '').split('\n').slice(0, 240);
  const height = Math.max(116, padding * 2 + 34 + lines.length * lineHeight);
  const body = lines.map((line, index) => renderLine(line, padding, 78, padding + 56 + index * lineHeight, theme)).join('');
  const dots = [theme.red, theme.yellow, theme.green].map((color, index) => `<circle cx="${padding + index * 18}" cy="${padding + 2}" r="5" fill="${color}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)} terminal output"><rect width="100%" height="100%" rx="14" fill="${theme.background}"/><rect x="0" y="0" width="100%" height="44" rx="14" fill="${theme.chrome}"/><rect x="0" y="30" width="100%" height="14" fill="${theme.chrome}"/>${dots}<text x="${width / 2}" y="${padding + 6}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" fill="${theme.muted}">${escapeXml(title)}</text>${statusText ? `<text x="${width - padding}" y="${padding + 6}" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" fill="${statusColor}">${statusText}</text>` : ''}${body}</svg>`;
}

export function renderHtml(input, options = {}) {
  const title = options.title ?? 'terminal';
  return `<!doctype html><meta charset="utf-8"><title>${escapeXml(title)}</title><style>html,body{margin:0;padding:24px;background:#fff}svg{max-width:100%;height:auto;display:block;margin:auto;box-shadow:0 12px 40px #0002}</style>${renderSvg(input, options)}`;
}

export function renderJson(input, options = {}) {
  const clean = redact(input).replace(/\r/g, '');
  return JSON.stringify({ title: options.title ?? 'terminal', theme: options.theme === 'light' ? 'light' : 'dark', exitCode: Number.isInteger(options.exitCode) ? options.exitCode : null, lines: clean.split('\n') }, null, 2);
}

function renderLine(line, x, charWidth, y, theme) {
  let cursor = x;
  let style = { color: theme.foreground, bold: false };
  let out = '';
  let start = 0;
  const ansi = /\u001b\[([0-9;]*)m/g;
  for (const match of line.matchAll(ansi)) {
    const plain = line.slice(start, match.index);
    if (plain) { out += textNode(plain, cursor, y, style); cursor += plain.length * charWidth; }
    style = applyCodes(style, match[1].split(';').filter(Boolean).map(Number), theme);
    start = match.index + match[0].length;
  }
  const tail = line.slice(start);
  if (tail) out += textNode(tail, cursor, y, style);
  return out;
}

function textNode(value, x, y, style) { return `<text xml:space="preserve" x="${x}" y="${y}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14"${style.bold ? ' font-weight="700"' : ''} fill="${style.color}">${escapeXml(value)}</text>`; }
function applyCodes(style, codes, theme) {
  let next = { ...style };
  for (const code of codes) {
    if (code === 0) next = { color: theme.foreground, bold: false };
    else if (code === 1) next.bold = true;
    else if (COLORS[code]) next.color = theme[COLORS[code]];
  }
  return next;
}
function escapeXml(value) { return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char])); }
