# PRISM DRIFT · 2.0

A procedural 3D endless-runner built with three.js. Pilot a custom-built ship through a neon asteroid corridor, collect shifting crystals, and survive an escalating obstacle field.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create and preview a production build with:

```bash
npm run build
npm run preview
```

Run static checks with `npm run lint`.

## Controls

| Key | Action |
|---|---|
| `A` / `D` or `←` / `→` | Strafe left / right |
| `W` / `S` or `↑` / `↓` | Pitch up / down |
| `Space` | Boost |
| `P` or `Esc` | Pause / resume |

## How to play

Choose **Tour** for five sectors (4,600 m) or **Endless** for repeating sectors. Casual, Arcade and Expert change the pace. Each mode and difficulty has its own local record. Press Launch. The first three gems come straight down the center.

Earn one point per five meters. Gems award 100 points times your chain, up to ×5. Collect again within four seconds to keep it alive. The central arc counts down. Every fifth gem grants one non-stacking shield. Unshielded damage breaks your chain. Dodge beams vertically and steer around rock formations.

Boost drains the battery. Release Space to recharge. An empty battery needs 25% before boost resumes. Gems restore 10% and each sector refills the battery. In Hangar, pick Vector for balance, Swift for agility or Atlas for longer boost and easier collection. Paint changes the live ship preview. Settings control sound, shadows, camera response, shake, field of view and resolution.

Run `npm test` with Node 22+ to check swept pickups, beam collisions, combos, energy and mode transitions. The rules live in `src/systems/Run.js`, sector and ship tuning in `src/utils/Config.js`, and the moving octagonal gates in `src/scene/Track.js`.

## Screenshots and GIFs

Capture the menu, an active run, the pause overlay, and the game-over panel at 1920×1080. Save images under `docs/media/` and replace this section with Markdown image links. A short GIF should show a crystal collection, an obstacle dodge, and the difficulty ramp.

## Architecture

The application follows a rendering → simulation → gameplay → interface flow. `src/main.js` is the composition root. `core/` owns the renderer, frame loop, and state transitions. `scene/` constructs the world, lighting, environment, and chase camera. `entities/` contains independently updateable game objects. `systems/` handles input, motion, spawning, collision events, particles, and sound. `graphics/` centralizes materials, procedural textures, color conversion, and shader source. `ui/` builds the HTML menu and HUD, while the second canvas provides lightweight 2D overlays. `utils/` stores tunable parameters and reusable math and tween helpers.

### Rendering pipeline

```mermaid
flowchart TD
  A[Input events] --> B[Gameplay state]
  B --> C[Entity transforms and simulation]
  C --> D[Scene graph]
  D --> E[View and projection matrices]
  E --> F[Frustum clipping and culling]
  F --> G[Rasterization and fragment shading]
  G --> H[Depth test and color output]
  H --> I[WebGL canvas]
  B --> J[2D HUD canvas and HTML interface]
  J --> I
```

### Project structure

```mermaid
graph TD
  A[prism-drift] --> B[src]
  A --> C[public]
  B --> D[core]
  B --> E[scene]
  B --> F[entities]
  B --> G[systems]
  B --> H[graphics]
  B --> I[ui]
  B --> J[utils]
  B --> K[styles]
  C --> L[favicon.svg]
```

### Game loop

```mermaid
flowchart TD
  A[requestAnimationFrame] --> B[Measure delta time]
  B --> C[Check game state]
  C --> D{Playing?}
  D -->|Yes| E[Effects, input and physics]
  E --> F[Spawn entities]
  F --> G[Collision events]
  G --> H[Update HUD and camera]
  D -->|No| I[Keep simulation frozen]
  H --> J[Render 3D scene]
  I --> J
  J --> A
```

### State machine

```mermaid
stateDiagram-v2
  [*] --> MENU
  MENU --> PLAYING: Start
  PLAYING --> PAUSED: P / Esc
  PAUSED --> PLAYING: Resume
  PLAYING --> GAME_OVER: Health reaches zero
  GAME_OVER --> PLAYING: Restart
  PAUSED --> MENU: Return to menu
  GAME_OVER --> MENU: Return to menu
```

### Scene graph

```mermaid
graph TD
  A[THREE.Scene] --> B[Lights]
  A --> C[Environment]
  A --> D[Player and entities]
  A --> E[Camera]
  B --> F[Directional shadow light]
  B --> G[Ambient and hemisphere]
  D --> H[Asteroids]
  D --> I[Crystals and point lights]
  D --> J[Laser barriers]
```

### System data flow

```mermaid
flowchart LR
  A[Input] --> B[Physics]
  B --> C[Spawner]
  C --> D[Collision]
  D --> E[Score and health]
  E --> F[HUD]
  D --> G[Audio and particles]
```

## Curriculum coverage

| Week | Topic | Implementation | Demonstration |
|---|---|---|---|
| 1 | Graphics pipeline | `README.md`, `core/Renderer.js`, `core/Game.js` | Pipeline diagram maps input and simulation through transforms, clipping, rasterization, depth test, and output. |
| 2 | 2D primitives | `ui/HUD.js`, `src/styles/main.css`, `core/Game.js` | HUD, pause text, bars, and interface are drawn with HTML/CSS and a 2D canvas overlay. |
| 3 | 2D/3D transforms and matrices | `entities/Player.js`, `utils/MathUtils.js`, `scene/CameraRig.js` | Ship transform stack, vector operations, and camera view/projection transforms. |
| 4 | Rasterization / scan conversion | `graphics/ProceduralTextures.js`, `README.md` | Canvas paths, fills, gradients, and circles are rasterized into texture pixels before GPU sampling. |
| 5 | Styles | `graphics/Materials.js`, `styles/main.css` | Shared material palette and centralized interface styling. |
| 6 | Correction / anti-aliasing | `core/Renderer.js` | Antialiasing, DPR clamp, sRGB output, and ACES tone mapping. |
| 7 | OpenGL technique | `core/Renderer.js`, `README.md` | three.js `WebGLRenderer` submits buffers, shaders, uniforms, and draw calls to the browser's WebGL implementation, which maps onto the platform graphics driver/OpenGL-family pipeline. |
| 9 | 3D transforms and arbitrary-axis rotation | `entities/Asteroid.js`, `entities/Player.js` | Asteroids rotate around normalized arbitrary axes; the ship banks during strafing. |
| 10 | 3D sections / clipping | `core/Renderer.js`, `scene/SceneBuilder.js`, `entities/Barrier.js` | Perspective frustum clips geometry; the camera far plane and renderer frustum culling remove off-screen work. Barrier shader uses depth-tested transparent surfaces. |
| 11 | Buttons | `ui/Menu.js`, `ui/GameOver.js` | Launch, hangar, guide, resume, restart, and menu buttons have hover states. |
| 12 | Geometry, surfaces, lighting | `entities/Player.js`, `entities/Asteroid.js`, `scene/Lights.js` | Indexed custom `BufferGeometry`, computed vertex normals, procedural icosahedral surfaces, and mixed lights. |
| 13 | Shadows | `scene/Lights.js`, `core/Renderer.js`, `entities/Player.js`, `entities/Asteroid.js` | Tuned directional shadow camera, shadow map, caster flags, receiving corridor, and PCF soft filtering. |
| 14 | Hidden surfaces and color models | `core/Renderer.js`, `graphics/ColorUtils.js`, `entities/Crystal.js`, `ui/HUD.js` | WebGL depth buffer performs hidden-surface removal; HSL crystal colors and HSV conversion utility drive color feedback. |
| 15 | Lighting, textures, animation | `scene/Lights.js`, `graphics/ProceduralTextures.js`, `graphics/Shaders.js`, `utils/Tween.js`, `systems/ParticleSystem.js` | Multi-light scene, canvas textures, animated scan shader, pulsing point lights, easing, camera shake, and particle bursts. |

## Gameplay systems

- **Input:** `InputSystem` maps keyboard events to a small immutable-style state snapshot. Input is disabled outside active play.
- **Physics:** `PhysicsSystem` advances elapsed time and scales forward speed and spawn frequency. Player movement is clamped to corridor bounds.
- **Spawner:** `SpawnerSystem` creates crystals, irregular asteroids, and barriers ahead of the ship. Expired objects release their geometry and cloned materials.
- **Collision:** `CollisionSystem` uses swept depth checks, sphere distances, box-shaped laser bounds and a hit cooldown. Collectibles add score; hazards reduce health.
- **Audio:** `AudioSystem` synthesizes a low thruster tone and short collect/hit effects through WebAudio. Audio starts after the first user gesture.

## Graphics techniques used

The renderer uses antialiasing, a device-pixel-ratio cap, ACES filmic tone mapping, sRGB output, and PCF soft shadows. The scene combines directional, ambient, hemisphere, and crystal point lights. Asteroid and nebula textures are generated at runtime with canvas gradients and primitives. Crystals cycle through HSL hues; HSV-to-RGB conversion is also available in `ColorUtils.js`. The WebGL depth buffer resolves hidden surfaces, while the camera's view frustum clips geometry outside the visible volume. A custom GLSL scan shader animates laser barriers. Tweens provide easing for effects, and `ParticleSystem` emits fading point bursts when crystals are collected.

## Extending the project

To add an entity, create a class under `src/entities/` with a constructor that adds its renderable object to the scene, an `update(delta, speed, elapsed)` method, a `kind` field, and a `dispose(scene)` method. Register its spawn probability in `SpawnerSystem.spawn()`. If it can collide, provide a `radius` and add the corresponding event handling in `Game.handleCollision()`. Put new tunable values in `utils/Config.js`, add shared materials to `graphics/Materials.js`, and update the curriculum map if the new feature demonstrates a course topic.

## License

Released under the MIT License. See `LICENSE`.

## Credits

Built with [three.js](https://threejs.org/) and [Vite](https://vite.dev/). All game geometry, textures, shader effects, and audio are generated at runtime. The project is intended for educational use in an undergraduate computer graphics course.
