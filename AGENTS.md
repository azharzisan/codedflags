# Repository Guidelines

## Project Structure

Read `PRD.md` for the intended public API and `STRUCTURE.md` for the proposed implementation layout. The current repository contains those plans and the root-level `countries.json` dataset. Inspect the JSON when checking field values. It includes updates made after the PRD was written.

When implementing the library, expose public exports through `src/index.ts`, share normalization logic in `src/core/`, and place API methods in `src/methods/`. Keep data maintenance scripts in `scripts/`. Bundle country data for offline use in Node.js and browsers. Flag artwork is outside the MVP.

## Development Commands

There is no package manifest, build script, or test runner yet. From the repository root, use PowerShell to parse the dataset and count its records:

```powershell
$records = Get-Content -Raw countries.json | ConvertFrom-Json
$records.Count
```

When adding package tooling, document the working build, type-check, and test commands in `README.md`.

## Coding Style and Data

Match the dataset's two-space indentation. Follow the proposed TypeScript layout with strict checking, kebab-case module names such as `create-country.ts`, and camelCase fields such as `callingCode`. No formatter or linter is configured. Preserve nullable fields and keep calling codes as strings so the leading plus sign survives.

## Testing Guidelines

Place tests in `tests/` and name them by behavior, for example `find.test.ts`. Check lowercase lookups, unknown codes, list iteration, and filtering. Verify that exclusions leave the dataset intact and that configured instances remain independent. Check alpha-2 and alpha-3 codes for uniqueness. Once packaging exists, test the packed artifact in Node.js and a browser build. No coverage threshold is configured.

## Commits and Pull Requests

Git history is unavailable in this directory. Use a short imperative subject such as `Validate alpha-2 code uniqueness`. In pull requests, describe the affected API behavior or dataset fields, link any relevant issue, and list the checks run. For data updates, identify the source version and explain changed records or missing values.
