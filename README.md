# api-version-header-doctor

[![CI](https://github.com/funnyhcat-dotcom/api-version-header-doctor/actions/workflows/ci.yml/badge.svg)](https://github.com/funnyhcat-dotcom/api-version-header-doctor/actions/workflows/ci.yml)
[![runtime](https://img.shields.io/badge/runtime-node%2018%2B-brightgreen)](https://nodejs.org/)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

`api-version-header-doctor` is a zero-dependency CLI that audits API docs and code for version negotiation headers.

It checks for:

- API versioning policy
- version header or media-type versioning docs
- default version behavior
- `Sunset` / `Deprecation` header guidance
- compatibility and migration policy
- request / response examples
- invalid or unsupported version errors
- cache / `Vary` guidance
- OpenAPI/schema representation
- version format, changelog links, source evidence, and tests in strict mode

## Quick start

```bash
npx api-version-header-doctor . --profile strict --fail-on-warning
```

Or from source:

```bash
npm install
npm run check
node bin/api-version-header-doctor.js examples/good --profile strict
```

## CLI

```text
api-version-header-doctor <repo-dir> [options]

Options:
  --profile <basic|strict>       Audit profile (default: basic)
  --format <text|json|markdown>  Output format (default: text)
  --fail-on-error                Exit non-zero when errors are found
  --fail-on-warning              Exit non-zero on warnings or errors
```

## Why people use it

Version negotiation gets messy when defaults, deprecations, caches, and unsupported versions are undocumented. This tool catches those contract gaps before API users are surprised.

## Exit codes

- `0`: audit completed and passed selected failure mode
- `1`: audit completed but failed `--fail-on-error` or `--fail-on-warning`
- `2`: invalid CLI usage or unreadable directory
