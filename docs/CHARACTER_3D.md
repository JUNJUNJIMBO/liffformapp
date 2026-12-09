# Home 3D character (walk)

## Stack

- **expo-gl** (`GLView`) — included in **Expo Go** (SDK 58)
- **three@0.166** + **expo-three** `Renderer` — WebGL bridge without a DOM canvas
- **Procedural primitives only** (spheres / cylinders / tori) — no GLTF/GLB

Home (`OrbitCharacter`) drives a calm patrol path with walk-cycle limb motion, idle breathe, look-around, and tap react. Outfit / palette come from `CharacterContext` via `resolveCharacter3DColors`. Create / dress-up keep using `IdleCharacter` / `CharacterStage` (2D), and equipped ids still flow to Home 3D materials.

## Clothing layers

`buildToyRig` toggles procedural outfit meshes from `equippedOutfitId`:

| Outfit id | Detail |
| --- | --- |
| `outfit-hoodie` | Back hood, kangaroo pocket, draw cords, long sleeves + cuffs |
| `outfit-tee` | Soft collar ring + hem |
| `outfit-formal` | Lapel volumes + collar |
| `outfit-pj` | Piping ring + pocket |
| `outfit-sport` | Side stripes + lighter shoes |
| `outfit-star` | Jacket shell + accent badge |
| `outfit-midnight` | Darker shell + hem, dark shoes |

Accessories (`acc-headphones`, cap, glasses, scarf, watch, badge) stay head/torso/wrist toggles. Shoe sole + upper materials tint with the outfit.

## Face / expression

Calm adult brows + multi-shape mouth (soft / smile / sleep line). Expression is derived from vitality band + behavior via `resolveCharacter3DExpression`:

- `tired` → sleepy (half lids, soft droop)
- tap `react` → brief smile lift
- `joyful` / celebrating / bright idle → soft happy
- otherwise idle soft mouth

Blink continues on all moods. Not an emoji face.

## Expo Go vs development build

| Capability | Expo Go | Dev / production build |
| --- | --- | --- |
| Procedural 3D walk (this feature) | ✅ Supported | ✅ |
| `expo-gl` WebGL context | ✅ | ✅ |
| GLTF / textured GLB characters | ⚠️ Unreliable (Blob / buffer limits) | Prefer here if upgrading to authored assets |
| Share Extension / some native modules | ❌ | ✅ (see [SHARE.md](./SHARE.md)) |

Prefer **Expo Go** for day-to-day checks of the walking toy. If you later swap the procedural rig for a skinned GLB, plan on a **development build** and Metro `assetExts` for `.glb`.

## Reduce Motion

OS Reduce Motion forces `calm`: soft torso breathe + blink only (no patrol / walk / look / tap hop). Brows freeze at rest; mouth still reflects a static sleepy aperture when vitality is tired (appearance, not motion).

## Files

- `src/lib/character3d/*` — rig build, colors, animation, expression
- `src/components/character3d/CharacterGLCanvas.tsx` — GL scene
- `src/components/home/OrbitCharacter.tsx` — behavior + vitality expression + Home integration
