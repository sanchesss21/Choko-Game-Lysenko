---
name: core-mechanics
description: "Implement Choko Game modular loops, controls, game states, scoring, collisions and restart."
---

# core-mechanics

Read the GDD and current tests. Separate state, input, simulation, rendering and audio. Use dt or fixed simulation steps, explicit pause/retry and deterministic collision tests. Store tuning values in configuration. Test three hearts, hit cooldown, persistent obstacle, collectible exactly once, manual and automatic restart. Each mini-game has its own mechanic. Preserve chosen character, volume and valid progress. Avoid duplicate event listeners and abandoned animation loops.
