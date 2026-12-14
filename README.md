# PHAROS · SARART

[Open the portfolio](https://sarart.top/) · [中文](https://sarart.top/?lang=zh) · [English](https://sarart.top/?lang=en)

Two interactive projects share this GitHub Pages site.

- [AI Spatial Camera](https://sarart.top/spatial-camera/) explores camera movement in an automotive interface. The local text classifier resolves Chinese control names to camera subjects. A geometric planner selects a view, adapts to the on-screen menu, and keeps the camera outside the vehicle envelope. All controls are simulated.
- [Fifth Avenue 4DGS](https://sarart.top/nyc-4dgs-preview/) opens the New York street reconstruction. Its viewer, service worker and asset manifest remain scoped to that directory. Existing scene links with layout, time, camera parameters or a preview fragment still work.

Both prototypes have a Home button in the upper left, including the immersive vehicle view and the full-screen street preview.

The portfolio renders the lighthouse, island and waves as 3D particles. Click to select a subject or double-click to focus. Drag to orbit, right-drag or Shift-drag to pan, and scroll to zoom. On touchscreens use one finger to rotate or two to zoom and pan. The on-screen controls and arrow keys also move the camera. Escape resets the view. The camera remains interactive while motion is paused or reduced.

The camera viewer uses Three.js, meshoptimizer, Lucide and a [2024 Tesla Model 3](https://sketchfab.com/3d-models/2024-tesla-model-3-fd22be415215453693d67e33aa7812d0) by RBLXSupercars under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Materials, lighting, suspension and camera movement are adapted in the browser. See [camera credits](spatial-camera/credits.txt). The New York cover thumbnail is a frame from the existing Fifth Avenue project's comparison excerpt of *New York City - 5th Ave - VR 360 8K Video*. See the [street project](https://github.com/Peregrineyang23/nyc-4dgs-preview) and [its notices](nyc-4dgs-preview/NOTICE-dashsplat) for source information. Third-party assets retain their respective terms.

