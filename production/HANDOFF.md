# Production handoff

- Baseline: v8, merge commit `5d54ee1e4c13a63857b78c480cf31c64ad5a81b4`. Existing static app and runtime files left unchanged.
- Added project rules, project-specific routing, six production skills, selected upstream skills and design/asset specs. Three.js is the target for the next slice; the current renderer remains in place until a verified replacement.
- Environment: Blender 4.3.2 and Node 24 available in prior check. A GLB with skin and animation was successfully exported. Draco library unavailable. CUDA GPU and PyTorch not detected. MPFB2 not installed or tested. Direct git clone failed certificate verification previously; GitHub connector can fetch text.
- Tests: existing automated suite passed locally (1 test file, no failures; test matches GitHub main); no new graphics, FPS measurements or physical mobile-device test in this documentation change.
- Next: obtain licensed human base mesh, author a dressed and rigged full-body GLB, load into isolated Three.js character-select scene, verify animation and visual quality in browser on desktop and mobile-size viewport.
- No source photos uploaded. No gameplay or site deployment changes.
