# Security

`termframe` does not make network requests or upload artifacts. It passes only a small allowlist of environment variables to child commands and redacts common token patterns before rendering.

Redaction is best-effort. Do not treat a generated frame as proof that sensitive data is safe to publish.
