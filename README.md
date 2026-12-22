# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

The painted robot tosses a cube into [Work](https://abdullah-ee.github.io/#work). The four category panels link to twelve projects. The [Robotics demos](https://abdullah-ee.github.io/#machine) put the hardware and simulation experiments side by side.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step. To test video seeking locally, use an HTTP server that supports byte ranges.

## Inside

- `index.html` contains the story, project descriptions and replay controls. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `portfolio.css` handles layout, motion preferences and the orbital title. The ridge painting and technical illustration were generated for this site.
- `catch.js` rotates the forearm, wrist and helmet using painted pivots in the original 1672 by 941 image. The cube follows a ballistic arc between grip positions. `portfolio.js` handles navigation, the handoff, sound and the LiDAR example. `saturn.js` draws Saturn. `replay.js` loads visible videos.
- Click All projects and switch among the four category panels. Open a project, use the arrow keys and press Escape. Ctrl/Command + K returns to Work. Try moving the wall in RealSim beyond 4.36 m to check that the recorded distance takes precedence. [Replay notes](lidar-replay.txt) document the recorded test.
- [First Flight](https://abdullah-ee.github.io/flight.html) preserves the previous rocket assembly as a standalone demo. The demo is separate from the homepage rendering loop.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The twilight landscape was generated for this site.

The SO-101 replay renders 176 saved poses from a local MuJoCo training run (seed 42). The [Rovo Labs model and controller](https://github.com/Rovo-Labs/so-arm101-pick-place/tree/f27633c80eb6d852049fafb7c72a9584ec944ba7) are covered by the [Apache license](assets/SO101-LICENSE.txt). These renders use new lighting, colours and a custom platform. The demo comparison and [SO-101 study](https://abdullah-ee.github.io/#so101) load the same MP4 on demand. The study shows the recorded cube height alongside playback time.

The [physical arm](https://abdullah-ee.github.io/#junction) video shows two complete transfers at Team ABA’s workbench at 2× speed. The [stove demo](https://abdullah-ee.github.io/#stove) shows the control panel at 1.5× speed. Both excerpts are silent. The separate SO-101 comparison uses the twelve held-out layouts in [layouts.csv](layouts.csv). Positions are in metres.

In First Flight, `landscape.js` composites the observatory, moving Saturn, hardware, reflections and atmospheric light into one Canvas at the top of the page. `machines.js` paints reusable surfaces in joint coordinates and articulates the robot. The tank, controller, side booster and nose share their grip coordinates with the robot. On replay, the rack positions change. Check the power lights and folding struts after installation. In `orbit.js` scroll changes the target position. The visible flight canvases keep their own animation clock so the pilot can brake, return upright and maintain thrust after scrolling stops. To check this, scroll quickly through the panorama, stop in the middle for two seconds, then reverse. With motion paused, the same scene should stay still.

The archived G1 renders have their own [model license](assets/G1-LICENSE.txt).
