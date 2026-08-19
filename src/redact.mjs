const TOKEN_PATTERNS = [
  /\bghp_[A-Za-z0-9_]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bsk-[A-Za-z0-9_-]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  /\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+\/-]{16,}/gi
];
const ASSIGNMENT = /\b(?:[A-Z][A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD|PRIVATE)|TOKEN|SECRET|PASSWORD)\b\s*[=:]\s*[^\s'"`]+/gi;

export function redact(value) {
  let result = String(value);
  for (const pattern of TOKEN_PATTERNS) result = result.replace(pattern, '<redacted>');
  return result.replace(ASSIGNMENT, (match) => `${match.slice(0, match.search(/[=:]/) + 1)}<redacted>`);
}
