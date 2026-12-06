# Architecture

Static site, no production build, served by GitHub Pages from the root of `main`. Development and tests run in Docker ([ADR-001](adr/ADR-001-docker-first.md)).

```
index.html ─┬─ css/app.css
            ├─ data/meta.js        reference Kubernetes version
            ├─ data/scenes.js      window.buildScenes(H): scenes per lesson/step (language-neutral)
            ├─ i18n/labels.js      window.TXT.en.lbl: short diagram labels (always loaded)
            ├─ js/term/lessons.js  ┐
            ├─ js/term/files.js    ├─ simulated terminal (data → window.K8STERM_DATA; engine → window.K8STERM)
            ├─ js/term/engine.js   ┘
            ├─ js/geometry.js      isometric projection, colours, icons, scene helpers
            └─ js/boot.js          loads in order (ADR-003):
                 ├─ i18n/en.js           UI texts, lessons, captions (the site is English-only)
                 ├─ js/content.js         builds the lesson list L
                 ├─ js/renderer.js        paint(): diff-based SVG rendering, links, packets, camera, anti-overlap
                 └─ js/ui.js            routing (#lesson-step, #sim/…), panels, search, progress, theme, CC BY credit, terminal wiring
```

Simulators ([ADR-004](adr/ADR-004-simulation-engine.md)) live in `js/sim/` and are loaded on demand (`window.K8S_load`) when the route `#sim/<id>` opens:

- `engine.js` (`window.K8SSIM`): shared clock: speed, pause, step, seek, exact rewind, user actions. No DOM.
- `nodefail.js` (`window.K8SSIM_NODEFAIL`): node failure model (state and rules only).
- `ui.js` (`window.SIMUI`): the screen, drawn with the same `paint()` as the lessons.

Classic scripts share top-level declarations, so **the order of `<script>` tags matters** ([ADR-002](adr/ADR-002-file-structure.md)).

## Flow of a step

1. `hashchange` → `show()` reads `#<lesson>-<step>`.
2. The step's `s()` builds the entities. `paint()` diffs them against what is on screen and animates.
3. The same scene, built in English, goes to `K8STERM.step()`, which derives a deterministic fake cluster state (pods, nodes, Services, PVCs…) and answers commands.

## State kept in the browser (`localStorage`)

`k8s-theme`, `k8s-done` (lessons completed).

## Quality gates

`make test`: unit tests (`tests/unit`), end-to-end (`tests/e2e`: every step without console errors or overlapping links, terminal, views, layout). CI runs the same container (`.github/workflows/test.yml`).
