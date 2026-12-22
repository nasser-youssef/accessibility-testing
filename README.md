# Accessibility testing with axe-core

![axe-core](https://img.shields.io/badge/axe--core-0D1117?style=flat-square) ![JavaScript](https://img.shields.io/badge/JavaScript-0D1117?style=flat-square&logo=javascript&logoColor=00E5FF) ![WCAG](https://img.shields.io/badge/WCAG-0D1117?style=flat-square) ![pages](https://img.shields.io/badge/pages-3-0D1117?style=flat-square) ![serious](https://img.shields.io/badge/serious_violations-0-0D1117?style=flat-square)

An axe-core audit of the public demo shop, run headlessly in CI. It fails the build on any serious or critical violation and reports everything else.

## What it runs

Three pages, the ones every customer touches:

| Page | Violations | Serious or critical |
| --- | --- | --- |
| Login | 2 | 0 |
| Product list | 3 | 0 |
| Cart | 3 | 0 |

Full machine-readable output is in `report.json`, regenerated on every run.

## What it found

**Every page - no level-one heading (moderate).** The pages use a styled `<div>` for their title instead of an `<h1>`. A screen reader user gets no page heading, and heading navigation skips the page entirely. Fix: make the page title an `<h1>` and keep the existing class on it.

**Every page - content outside landmarks (moderate).** Content sits outside `<main>`, `<header>`, `<nav>` and `<footer>`, so landmark navigation cannot reach it. Fix: wrap the primary content in `<main>` and the header and footer in their own landmarks.

**Product list and cart - inappropriate ARIA role (minor).** A role is applied to an element that does not support it. Fix: remove the role or move it to a suitable element; the element's native semantics already carry the meaning.

None of the three is serious or critical, which is why the pipeline is green. The two moderate findings are worth fixing anyway: heading and landmark structure is what a screen reader user navigates by.

## Run it

```bash
npm install
node audit.js
```

The exit code is non-zero when a serious or critical violation appears, so the same command gates a pipeline. Chrome must be present; `audit.js` points at `/usr/bin/google-chrome`, which is where the GitHub runner keeps it.

## Scope

Automated checks catch roughly a third of accessibility problems. This suite covers what a machine can prove: structure, roles, names, contrast on the pages it visits. Keyboard-only journeys, screen reader announcements and reading order still need a person, and the audit does not claim otherwise.
