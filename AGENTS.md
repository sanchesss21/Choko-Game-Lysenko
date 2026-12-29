# Choko Game — production workflow

- For game-development work, read `.agents/skills/router/SKILL.md` and the relevant project and upstream skills.
- For a substantial new feature, update `production/GDD.md` and `production/UI_SPEC.md` before implementation. Use the sequence biz-sys-analyst, ux-ui-architect, asset-pipeline, core-mechanics, level-world-builder, qa-perf-guard. For a focused fix, open only the affected skills and verify the fix.
- Current release is a static browser app in `docs/`. Target for new 3D work is Three.js with version-pinned dependencies, Blender authoring, animated GLB. Do not silently rewrite or remove the working release. Develop a separate playable slice and show evidence before switching production.
- Keep balance values in versioned JSON or documented configuration. Use metres, Y-up and an explicit forward-axis convention for runtime assets. Validate mesh, bones, clips, bounds, texture budgets and license provenance.
- Keep original family photographs out of source control, public assets, generated archives and external model services unless the user separately authorizes the transfer. Inspect exported textures and metadata. Do not copy branded game assets, music or interfaces.
- Run focused automated tests and actual browser checks, including touch or a mobile viewport. Record measured results, limits and the next action in `production/HANDOFF.md`. Never invent FPS or device tests.
- Preserve original Russian names, audio options, family-friendly winter theme, independent mini-games and the greeting. No unrelated commercial features.
- Keep build output deployable as static files; no Codex, account or installation required for players.
