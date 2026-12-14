# PHAROS · SARART

[Open the portfolio](https://sarart.top/) · [中文](https://sarart.top/?lang=zh) · [English](https://sarart.top/?lang=en)

Two interactive projects share this GitHub Pages site.

- [AI Spatial Camera](https://sarart.top/spatial-camera/) explores camera movement in an automotive interface. The local text classifier resolves Chinese control names to camera subjects. A geometric planner selects a view, adapts to the on-screen menu, and keeps the camera outside the vehicle envelope. All controls are simulated.
- [Fifth Avenue 4DGS](https://sarart.top/nyc-4dgs-preview/) opens the New York street reconstruction. Its viewer, service worker and asset manifest remain scoped to that directory. Existing scene links with layout, time, camera parameters or a preview fragment still work.

Click **PHAROS** in the upper left to return from either prototype, including the immersive vehicle view and the full-screen street preview.

The home camera glides along a new random path on each visit. The lighthouse, car and skyline each have their own orbit, elevation and distance range. Each frame projects the solid parts of the active sculpture into the space between the title, header and project cards. The skyline has four staggered districts, a diagonal suspension bridge and a WebGL depth pass to keep nearby walls from showing lights behind them.

The PHAROS title is an independent 3D particle sculpture. Click the letters to scatter the points. Each point curls back toward its own stroke. A shared wind field carries loose sparks off the letter edges, sculptures and wave crests. Each gust varies in direction, strength and acceleration. It travels across the scene, so the three layers respond at slightly different times. The main letter strokes stay anchored. Sea spray follows the waves as it drifts.

Click or tap the scene to cycle from lighthouse to car to the New York skyline and back. Each transition lasts 4.78 seconds. The camera tracks the falling particles, arcs low across the splash and lifts away as the next form rises. Droplets and expanding wave fronts share the ocean surface. The shot begins at the current camera position and returns to the default composition. You can also press Enter after focusing the scene. Double-click to focus, drag to orbit, right-drag or Shift-drag to pan, and scroll to zoom. On touchscreens use one finger to rotate or two to zoom and pan. Manual controls suspend the automatic path. Escape or 30 seconds of inactivity returns the camera to the automatic composition, keeping the current sculpture. The pause button also stops automatic camera movement. Reduced motion switches directly between shapes.

The camera viewer uses Three.js, meshoptimizer, Lucide and a [2024 Tesla Model 3](https://sketchfab.com/3d-models/2024-tesla-model-3-fd22be415215453693d67e33aa7812d0) by RBLXSupercars under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Materials, lighting, suspension and camera movement are adapted in the browser. The home page uses 71,700 sampled points from this model’s exterior and trim in `sedan.bin`, recolored for the particle animation. The New York skyline is a stylized procedural composition. See [camera credits](spatial-camera/credits.txt). The New York cover thumbnail is a frame from the existing Fifth Avenue project's comparison excerpt of *New York City - 5th Ave - VR 360 8K Video*. See the [street project](https://github.com/Peregrineyang23/nyc-4dgs-preview) and [its notices](nyc-4dgs-preview/NOTICE-dashsplat) for source information. Third-party assets retain their respective terms.

