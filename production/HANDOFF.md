# Production handoff

- Baseline: v8, merge commit `5d54ee1e4c13a63857b78c480cf31c64ad5a81b4`. Existing static app and runtime files left unchanged.
- Added project rules, project-specific routing, six production skills, selected upstream skills and design/asset specs. Three.js is the target for the next slice; the current renderer remains in place until a verified replacement.
- Environment: Blender 4.3.2 and Node 24 available in prior check. A GLB with skin and animation was successfully exported. Draco library unavailable. CUDA GPU and PyTorch not detected. MPFB2 not installed or tested. Direct git clone failed certificate verification previously; GitHub connector can fetch text.
- Tests: existing automated suite passed locally (1 test file, no failures; test matches GitHub main); no new graphics, FPS measurements or physical mobile-device test in this documentation change.
- Next: obtain licensed human base mesh, author a dressed and rigged full-body GLB, load into isolated Three.js character-select scene, verify animation and visual quality in browser on desktop and mobile-size viewport.
- No source photos uploaded. No gameplay or site deployment changes.


## Independent winter studio slice

- Preview: https://choko-winter-studio-3d.neighborlychestnut33.chatgpt.site (owner-private; existing public game unchanged).
- Site source commit: 50cc6d5e2e0128d6f14b4081d97c1ee6d3608d81. Production deployment succeeded.
- Three.js r180 bundled locally, character authored in Blender 4.3.2 from MakeHuman CC0 anatomical mesh, skeleton, weights and male morph. Original clothes, cap, goggles, and PBR materials. 3 animation clips: Idle, Greet, Stride. Node GLTFLoader test: 163 bones, 18 skinned meshes, 64,628 triangles, 2,345,384 bytes GLB. AnimationMixer changed upper-arm quaternion by 1.42 radians. Blender full-body render inspected; clothing and glove classifications revised.
- Scene: PBR environment, key/fill/rim lighting, shadow map, orbit interaction, mobile-aware framing, snow particles and original winter surroundings. No family photos or photo textures. Prototype character is generic and not a likeness. No physics/gameplay added to this studio scene.
- Limits: managed local preview relay unavailable. Automated browser rejected authentication origin of private Site. Actual WebGL render and mobile performance remain unverified; the deploy and GLB loading tests passed. No FPS claim.
- Next: review scene in the user's browser, refine garment geometry/facial textures and retarget production animations; then adapt to family models and integrate into the original game.
