# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

Robots, circuits, and a trip from Doha to Espoo. Tap the sky or fire the laser with Space. Use Rocket assist to intercept the flanking drone. The G1 steps under the incoming shot before returning fire. About includes photos from wrestling, Junction and presentations.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step. To test video seeking locally, use an HTTP server that supports byte ranges.

## Inside

- `index.html` contains the story, project descriptions and replay controls. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `orbit.js` draws the robot and rocket scene. The wrist laser and launch have independent timers, so repeated input leaves active actions in progress. `globe.js` projects the [Three.js Earth map](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg) onto the rotating sphere.
- `main.js` drives the shared animation clock, text effects, synthesized sound, project navigation and motion preferences. The [RealSim write-up](https://abdullah-ee.github.io/#realsim) describes the separate simulation workspace.
- `site.css` handles responsive layout. The pause control and system motion preference can stop autoplay. Play animation starts motion explicitly. Sound is opt-in.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The lunar landscape was generated for this site.

The SO-101 replay renders 176 saved poses from a local MuJoCo training run (seed 42). The [Rovo Labs model and controller](https://github.com/Rovo-Labs/so-arm101-pick-place/tree/f27633c80eb6d852049fafb7c72a9584ec944ba7) are covered by the [Apache license](assets/SO101-LICENSE.txt). These renders use new lighting, colours and a custom platform. The About section and [Reflex](https://abdullah-ee.github.io/#so101) load the same MP4 on demand. Reflex shows the recorded cube height alongside playback time.

The homepage shows a fictional drone encounter. The humanoid uses 60 original poses rendered from the [Unitree G1](https://www.unitree.com/g1/) model, with a custom wrist light. See the [model license](assets/G1-LICENSE.txt). This animation is separate from the recorded arm experiment.
