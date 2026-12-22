# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

The cube in the opening illustration links to [Inside the robot](https://abdullah-ee.github.io/#machine). Five parts of a fictional machine connect separate engineering projects. Selected work and [all twelve projects](https://abdullah-ee.github.io/#all) offer direct access to the evidence.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step. To test video seeking locally, use an HTTP server that supports byte ranges.

## Inside

- `index.html` contains the story, project descriptions and replay controls. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `portfolio.css` layers the exploded drawing and lays out the reading view. The landscape and technical illustration were generated for this site.
- `portfolio.js` manages scroll progress, keyboard navigation, motion preferences, the sky and the single-beam LiDAR example. `saturn.js` draws the moving gas bands and rings. `replay.js` loads visible videos.
- To check navigation, follow the cube, select a part, open its project and press Escape. Check that the drawing stays on the selected part. Use Ctrl/Command + K to reach all projects. In RealSim, move the wall beyond 4.36 m to check that the recorded distance takes precedence. Try the arrow keys in the slider and project navigation separately.
- [First Flight](https://abdullah-ee.github.io/flight.html) preserves the previous rocket assembly as a standalone demo. The demo is separate from the homepage rendering loop.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The twilight landscape was generated for this site.

The SO-101 replay renders 176 saved poses from a local MuJoCo training run (seed 42). The [Rovo Labs model and controller](https://github.com/Rovo-Labs/so-arm101-pick-place/tree/f27633c80eb6d852049fafb7c72a9584ec944ba7) are covered by the [Apache license](assets/SO101-LICENSE.txt). These renders use new lighting, colours and a custom platform. The robot walkthrough and [SO-101 study](https://abdullah-ee.github.io/#so101) load the same MP4 on demand. The study shows the recorded cube height alongside playback time.

The [physical arm](https://abdullah-ee.github.io/#junction) video shows two complete transfers at Team ABA’s workbench at 2× speed. The [stove demo](https://abdullah-ee.github.io/#stove) shows the control panel at 1.5× speed. Both excerpts are silent. The separate SO-101 comparison uses the twelve held-out layouts in [layouts.csv](layouts.csv). Positions are in metres.

In First Flight, `landscape.js` composites the observatory, moving Saturn, hardware, reflections and atmospheric light into one Canvas at the top of the page. `machines.js` paints reusable surfaces in joint coordinates and articulates the robot. The tank, controller, side booster and nose share their grip coordinates with the robot. On replay, the rack positions change. Check the power lights and folding struts after installation. In `orbit.js` scroll changes the target position. The visible flight canvases keep their own animation clock so the pilot can brake, return upright and maintain thrust after scrolling stops. To check this, scroll quickly through the panorama, stop in the middle for two seconds, then reverse. With motion paused, the same scene should stay still.

The archived G1 renders have their own [model license](assets/G1-LICENSE.txt).
