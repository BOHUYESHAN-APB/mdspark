# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project follows Semantic Versioning.

## [1.0.0] - 2026-03-24

### Added
- Desktop-first publishing workflow with Electron runtime and web-compatible development mode.
- Platform-specific publish actions for WeChat, Bilibili, Zhihu, Juejin rich text, and Juejin Markdown.
- Unified export pipeline for long images, PDF, Word, and platform copy output.
- Four-layer document theme system: basic, markdown, code, and font themes.
- Theme presets, font pairing controls, and project-level typography persistence.
- Debug export entry for last copied platform payload (`htmlForAdapt`, `adaptedHtml`, `html`).
- Independent rich-text route for Juejin with first-use guidance.

### Changed
- Refactored preview/export flow to use an isolated export document model instead of direct preview capture.
- Split platform behavior so WeChat, Bilibili, Zhihu, and Juejin no longer share one generic copy path.
- Reduced Zhihu output structure toward a markdown-like minimal HTML model.
- Tightened WeChat heading scale toward `24 / 22 / 18 / 16`.
- Reworked settings panel density and top toolbar grouping for a more production-like UI.

### Fixed
- Fixed clipboard overwrite issues in desktop mode by using unified clipboard payload writes.
- Fixed multiple structure pollution issues in Zhihu export, including nested paragraph/image downgrade errors.
- Fixed theme/font priority conflicts between theme defaults, project settings, and manual overrides.
- Fixed several platform-specific unwanted bold style injections.

### Known Issues
- Theme-specific light/dark switching is not fully implemented yet. Day/night mode behavior across all themes is still incomplete.
- Zhihu image delivery is not solved yet; current strategy still prioritizes clean text structure over image retention.
- Mermaid vendor chunk remains large in production builds.

### Latest repository log excerpt
- `e45c220 chore: prepare public release`
