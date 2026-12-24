# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-24

### Added

- Compatible with DeepSeek Harness 0.4.0-alpha.1 (`engines.dsh: ^0.4.0-alpha.1`).
- Solarized mappings for eight color tokens added in DSH 0.4: selected appearance-card fill and border, shared label shimmer, turn-trigger notice background and hover, illustration inset and shadow, and the file-upload progress track.
- Thirteen additional WCAG contrast checks for the new surfaces (88 total).

### Changed

- The theme now covers 180 semantic color tokens (up from 172).
- Kept DSH's black presentation-stage backdrop, built-in near-opaque macOS menu fallback, elevation, shadows, blur, fonts and layout untouched: these are not themed color surfaces.
- Updated both READMEs for the new compatibility range, coverage and token count.

## [1.0.1] - 2026-11-27

### Added

- Real light and dark screenshots (`docs/screenshot-light.png`,
  `docs/screenshot-dark.png`) embedded in both READMEs and the detail page, and
  declared in `screenshots.json` for dsh-market / awesome storefronts.

### Changed

- Ship the screenshots and `screenshots.json` in the package `files` list, so
  the plugin detail page and storefronts keep them after installation.

## [1.0.0] - 2026-11-27

### Added

- Whole-application Solarized light and dark palette for the DeepSeek Harness
  Web client, which is shared by the Desktop app and the Web GUI.
- 172 semantic color-token overrides; the app's own Appearance setting
  (light / dark / system) selects the matching half, and the saved preference is
  never modified by the plugin.
- Higher-contrast Solarized High Contrast accent corrections and a tuned text
  ladder, verified by 73 WCAG contrast checks covering both modes.
- Plugin Manager locale resources in English and Simplified Chinese.
- A plugin index (`docs/index.json`) for Discover / custom plugin indexes,
  hosted on GitHub Pages, plus an icon served from the same index.
- Build and validation tooling: `design/generate.mjs` (palette + contrast
  checks + `client.js`), `scripts/update-index.mjs` (generates the index), and a
  read-only GitHub Actions check workflow.

[Unreleased]: https://github.com/lijiawei255/dsh-plugin-solarized-eyecare/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/lijiawei255/dsh-plugin-solarized-eyecare/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/lijiawei255/dsh-plugin-solarized-eyecare/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/lijiawei255/dsh-plugin-solarized-eyecare/releases/tag/v1.0.0
