# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

[Work](https://abdullah-ee.github.io/#work) pairs a folding directory with a gallery of all twelve projects. [Robotics](https://abdullah-ee.github.io/#machine) shows the hardware and simulation recordings, followed by an interactive example from the LiDAR replay.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step. To test video seeking locally, use an HTTP server that supports byte ranges.

## Motor controller evidence

The [case study](https://abdullah-ee.github.io/#motor) uses [controller revision ea72b8f](https://github.com/abdullah-EE/industrial-can-sensor-node/tree/ea72b8fb49b63b5a7772836eab9471654a537266). The schematic PDF and unrouted placement render come from KiCad. The plot shows the last 150 µs in the switch simulation CSV. [controller-test.c](controller-test.c) contains the build command and expected result for the software checks. It captures PWM commands with synthetic inputs. Board measurements require separate bench work.

## Inside

- `index.html` contains the story, project descriptions and replay controls. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `portfolio.css` handles layout and motion preferences. The ridge painting and technical illustration were generated for this site.
- The mechanical drawing in `assets/study.svg` and the painting share 1672 × 941 coordinates. In `portfolio.js`, moving the pointer or scrolling reveals the drawing. The category drawing illustrates a linkage. Only the replay in Robotics uses the recorded SO-101 motion.
- Click View projects, choose Browse by field and switch among the four category panels. Open a project, use the arrow keys and press Escape. Ctrl/Command + K opens the searchable index. Search for STM32 and press Enter. The motor project must stay open. The key handler in `work.js` cancels the default Enter action so it cannot click the newly focused Back button. Try moving the wall in RealSim beyond 4.36 m to check that the recorded distance takes precedence. [Replay notes](lidar-replay.txt) document the recorded test.
- [First Flight](https://abdullah-ee.github.io/flight.html) preserves the previous rocket assembly as a standalone demo. The demo is separate from the homepage rendering loop.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The twilight landscape was generated for this site.

The SO-101 replay renders 176 saved poses from a local MuJoCo training run (seed 42). The [Rovo Labs model and controller](https://github.com/Rovo-Labs/so-arm101-pick-place/tree/f27633c80eb6d852049fafb7c72a9584ec944ba7) are covered by the [Apache license](assets/SO101-LICENSE.txt). These renders use new lighting, colours and a custom platform. The demo comparison and [SO-101 study](https://abdullah-ee.github.io/#so101) load the same MP4 on demand. The height graph and the study read the same 176 timestamps from `trace.json`. Scrub the graph to inspect a saved frame. The table reports the separate held-out tests.

The [physical arm](https://abdullah-ee.github.io/#junction) video shows two complete transfers at Team ABA’s workbench at 2× speed. The [stove demo](https://abdullah-ee.github.io/#stove) shows the control panel at 1.5× speed. Both excerpts are silent. The separate SO-101 comparison uses the twelve held-out layouts in [layouts.csv](layouts.csv). Positions are in metres.

In First Flight, `landscape.js` composites the observatory, moving Saturn, hardware, reflections and atmospheric light into one Canvas at the top of the page. `machines.js` paints reusable surfaces in joint coordinates and articulates the robot. The tank, controller, side booster and nose share their grip coordinates with the robot. On replay, the rack positions change. Check the power lights and folding struts after installation. In `orbit.js` scroll changes the target position. The visible flight canvases keep their own animation clock so the pilot can brake, return upright and maintain thrust after scrolling stops. To check this, scroll quickly through the panorama, stop in the middle for two seconds, then reverse. With motion paused, the same scene should stay still.

The archived G1 renders have their own [model license](assets/G1-LICENSE.txt).
