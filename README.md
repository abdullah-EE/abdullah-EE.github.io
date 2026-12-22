# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

In First Flight, an illustrated robot assembles a rocket on a cliff under Saturn. Tap the robot to switch the parts on its rack and repeat the assembly. Launch and scroll to follow both machines to Contact.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step. To test video seeking locally, use an HTTP server that supports byte ranges.

## Inside

- `index.html` contains the story, project descriptions and replay controls. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `orbit.js` coordinates the robot poses, ignition and flight. A launch requested during assembly waits for the robot to release the rocket. `saturn.js` draws the ring system and moves the atmospheric bands across the planet.
- `main.js` drives the shared animation clock, text effects, synthesized sound, project navigation and motion preferences. The [RealSim write-up](https://abdullah-ee.github.io/#realsim) describes the separate simulation workspace.
- `site.css` handles responsive layout. The pause control and system motion preference can stop autoplay. Play animation starts motion explicitly. Sound is opt-in.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The twilight landscape was generated for this site.

The SO-101 replay renders 176 saved poses from a local MuJoCo training run (seed 42). The [Rovo Labs model and controller](https://github.com/Rovo-Labs/so-arm101-pick-place/tree/f27633c80eb6d852049fafb7c72a9584ec944ba7) are covered by the [Apache license](assets/SO101-LICENSE.txt). These renders use new lighting, colours and a custom platform. The About section and [SO-101 study](https://abdullah-ee.github.io/#so101) load the same MP4 on demand. The study shows the recorded cube height alongside playback time.

The [physical arm](https://abdullah-ee.github.io/#junction) video shows Team ABA’s workbench at Junction. The continuous, muted excerpt plays at 3× speed. The separate SO-101 comparison uses the twelve held-out layouts in [layouts.csv](layouts.csv). Positions are in metres.

The original robot and rocket are drawn at runtime in `machines.js`. The poses use joint geometry and known part coordinates. The SO-101 study simulation replay is available in About and Selected work. The archived G1 renders have their own [model license](assets/G1-LICENSE.txt).
