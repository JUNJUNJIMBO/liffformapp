# Home 3D character (walk)

## Stack

- **expo-gl** (`GLView`) — included in **Expo Go** (SDK 58)
- **three@0.166** + **expo-three** `Renderer` — WebGL bridge without a DOM canvas
- **Procedural primitives only** (spheres / cylinders / tori) — no GLTF/GLB

Home (`OrbitCharacter`) drives a calm patrol path with walk-cycle limb motion, idle breathe, look-around, and tap react. Outfit / palette come from `CharacterContext` via `resolveCharacter3DColors`. Create / dress-up keep using `IdleCharacter` / `CharacterStage` (2D), and equipped ids still flow to Home 3D materials.

## Expo Go vs development build

| Capability | Expo Go | Dev / production build |
| --- | --- | --- |
| Procedural 3D walk (this feature) | ✅ Supported | ✅ |
| `expo-gl` WebGL context | ✅ | ✅ |
| GLTF / textured GLB characters | ⚠️ Unreliable (Blob / buffer limits) | Prefer here if upgrading to authored assets |
| Share Extension / some native modules | ❌ | ✅ (see [SHARE.md](./SHARE.md)) |

Prefer **Expo Go** for day-to-day checks of the walking toy. If you later swap the procedural rig for a skinned GLB, plan on a **development build** and Metro `assetExts` for `.glb`.

## Reduce Motion

OS Reduce Motion forces `calm`: soft torso breathe + blink only (no patrol / walk / look / tap hop).

## Files

- `src/lib/character3d/*` — rig build, colors, animation
- `src/components/character3d/CharacterGLCanvas.tsx` — GL scene
- `src/components/home/OrbitCharacter.tsx` — behavior + Home integration
