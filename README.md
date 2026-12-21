# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

The map follows my route from Doha to Espoo. At dusk, a Unitree G1 fits the nose cone to AA–01 and tracks it as it climbs. Tap the platform to replay the assembly, or watch the launch before continuing to About.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step. To test video seeking locally, use an HTTP server that supports byte ranges.

## Inside

- `index.html` contains the story, project descriptions and replay controls. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `orbit.js` coordinates the robot poses, deck ignition and flight. A launch requested during assembly waits for the robot to release the rocket. `globe.js` projects the [Three.js Earth map](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg) onto the rotating sphere and plots Doha and Espoo at their geographic coordinates.
- `main.js` drives the shared animation clock, text effects, synthesized sound, project navigation and motion preferences. The [RealSim write-up](https://abdullah-ee.github.io/#realsim) describes the separate simulation workspace.
- `site.css` handles responsive layout. The pause control and system motion preference can stop autoplay. Play animation starts motion explicitly. Sound is opt-in.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The twilight landscape was generated for this site.

The SO-101 replay renders 176 saved poses from a local MuJoCo training run (seed 42). The [Rovo Labs model and controller](https://github.com/Rovo-Labs/so-arm101-pick-place/tree/f27633c80eb6d852049fafb7c72a9584ec944ba7) are covered by the [Apache license](assets/SO101-LICENSE.txt). These renders use new lighting, colours and a custom platform. The About section and [Reflex](https://abdullah-ee.github.io/#so101) load the same MP4 on demand. Reflex shows the recorded cube height alongside playback time.

The homepage is an illustration using 113 poses rendered from the [Unitree G1](https://www.unitree.com/g1/) model, a custom rocket and launch platform. See the [model license](assets/G1-LICENSE.txt). The Reflex simulation replay is available in About and Selected work.
