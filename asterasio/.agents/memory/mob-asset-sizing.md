---
name: Mob asset sizing
description: Durable rules for mob asset selection and rendering scale in florr.io.
---

The supplied mob SVGs are authoritative for their visual proportions. Render them with a uniform scale derived from the existing mob size, preserving each asset's native width-to-height ratio. Do not change gameplay or visual size values outside the existing rarity multiplier.

`centipede`, `desert centipede`, and `evil centipede` are valid mob assets and must remain available to `/spawn`; their legacy SVGs are not part of the removable old-mob set.

**Why:** The Parts integration initially removed valid centipedes and stretched non-square SVG artboards into squares, producing visibly distorted mobs and an incorrect `/spawn` catalog.

**How to apply:** When changing mob definitions or the renderer, verify the three centipede names and keep all asset scaling uniform. Use the existing `mob.radius` and rarity scaling rather than introducing per-renderer size changes.