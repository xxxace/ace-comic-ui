# AcConfigProvider

- **Status**: alpha
- **Category**: core

## When to Use
- Wrap application root (or scoped theme subtree) to control light/dark theme, comic preset, motion preference, z-index base, Teleport target, and optional `soundAdapter`.

## When NOT to Use
- Do not use it to attempt runtime renaming of static `.ac-*` CSS prefixes (ADR-0002).

## Keyboard & Accessibility
- Propagates `data-theme`, `data-ac-preset`, and `dir` cleanly so scoped portals stay themed and accessible.

## Design Tokens
- `--ac-color-surface`
- `--ac-color-ink`
