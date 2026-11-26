# Three.js Core Concepts: Geometry, Material, Mesh, Texture, Scene, Camera, Renderer

## Geometry
The shape data — a set of vertices (points in 3D space) and how they connect to form faces. Geometry defines *what form* an object has (a cube, sphere, custom shape) but has no color, texture, or appearance information.

## Material
Defines how a surface looks and reacts to light — color, shininess, transparency, whether it's affected by lighting at all. The material doesn't know anything about shape; it just describes surface properties.

Examples: `MeshBasicMaterial` (unlit, flat color), `MeshStandardMaterial` (realistic, responds to light)

## Mesh
The actual object you put in your scene. It's the combination of geometry (shape) + material (appearance) into a single renderable entity. You can also position, rotate, and scale a mesh.

Think of it like: geometry = the sculpture's form, material = the paint/finish, mesh = the finished, displayed piece.

## Texture
An image (or procedurally generated data) applied to a material's surface to add detail — like a photo wrapped onto a 3D shape — without needing extra geometry. Textures can control color (`map`), bumpiness (`normalMap`/`bumpMap`), shininess (`roughnessMap`), and more. They're loaded and then assigned to a material property.

The texture is just image data; the material is what tells Three.js *how* to use that image (as base color, as a bump map, as roughness, etc.) and how it should respond to lighting.

## Scene
The container that holds everything — meshes, lights, cameras (as objects, though the camera itself isn't rendered). Think of it as the "world" or stage.

## Camera
Defines the viewpoint you're rendering from. `PerspectiveCamera` (mimics human eye, realistic depth) is most common; `OrthographicCamera` (no perspective distortion, used for 2D-style or CAD views) is the other main type.

## Renderer
Takes the scene + camera and actually draws pixels to the screen (usually onto a `<canvas>`), using WebGL under the hood.

## Light
Materials like `MeshStandardMaterial` need light sources to be visible at all (unlike `MeshBasicMaterial`, which ignores lighting).

Types:
- `AmbientLight` — uniform, no direction/shadows
- `DirectionalLight` — sun-like, parallel rays
- `PointLight` — bulb-like, radiates from a point
- `SpotLight` — cone-shaped

## Object3D
The base class that `Mesh`, `Light`, `Camera`, and `Group` all inherit from. It's what gives every object `.position`, `.rotation`, `.scale`, and parent/child relationships — this is what forms the **scene graph**.

## Group
A way to bundle multiple objects so they can be moved/rotated/scaled together as one unit.

## Animation Loop
Three.js doesn't auto-update the screen — you need a render loop that re-draws every frame, typically via `requestAnimationFrame`.

## Raycaster
Used for detecting mouse clicks/hovers on 3D objects — casts an invisible ray from the camera through the mouse position to see what it intersects.

## Controls (e.g., OrbitControls)
Not built into core Three.js but part of the standard examples — lets users rotate/zoom/pan the camera with mouse/touch input.

## UV Mapping
The coordinate system (U, V instead of X, Y) that tells Three.js how a 2D texture image wraps onto a 3D geometry's surface. Built-in geometries have UVs generated automatically; custom geometries need them defined manually.

## BufferGeometry
The modern, efficient way geometry data is actually stored under the hood (typed arrays for vertex positions, normals, UVs). All built-in geometries are `BufferGeometry` now — you'll see this if you ever build custom geometry from scratch.

## How It All Fits Together

```
Scene
 ├─ Mesh (Geometry + Material, possibly with Texture)
 ├─ Light
 ├─ Group
 │   └─ Mesh, Mesh, ...
 └─ Camera (viewpoint)

Renderer draws (Scene + Camera) → Canvas, every frame via the Animation Loop
```
