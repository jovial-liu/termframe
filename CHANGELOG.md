# Changelog

## 0.4.0 — 2026-08-20

- Show the wrapped command's exit code in SVG and HTML headers.
- Include `exitCode` in JSON output for automation.

## 0.3.0 — 2026-08-20

- Render piped stdin directly with `cat output.txt | termframe render`.
- Accept `-` as an explicit stdin input.

## 0.2.0 — 2026-08-20

- Add a composite GitHub Action for CI artifacts.
- Include the action manifest in the package and release.

## 0.1.0 — 2026-08-20

- Capture a command and render its output as standalone SVG, HTML, or JSON.
- Preserve common ANSI colors and terminal styling.
- Redact common token-shaped output before rendering.
- Write failure artifacts before returning the wrapped command's exit code.
