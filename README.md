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

The [physical arm](https://abdullah-ee.github.io/#junction) video shows two complete transfers at Team ABA’s workbench at 2× speed. The [stove demo](https://abdullah-ee.github.io/#stove) shows the control panel at 1.5× speed. Both excerpts are silent. The separate SO-101 comparison uses the twelve held-out layouts in [layouts.csv](layouts.csv). Positions are in metres.

The project index opens from the header or with Ctrl/Command + K. The illustrated shelf groups all 12 case studies by subject. Check a direct link, switch subjects and use Back to verify that the selected project follows the URL.

`landscape.js` composites the observatory, moving Saturn, hardware, reflections and atmospheric light into one Canvas at the top of the page. `machines.js` paints reusable surfaces in joint coordinates and articulates the robot. The tank, controller, side booster and nose share their grip coordinates with the robot. On replay, the rack positions change. Check the power lights and folding struts after installation. In `orbit.js` scroll changes the target position. The visible flight canvases keep their own animation clock so the pilot can brake, return upright and maintain thrust after scrolling stops. To check this, scroll quickly through either panorama, stop in the middle for two seconds, then reverse. With motion paused, the same scene should stay still.

The SO-101 simulation replay is available in About and Selected work. The archived G1 renders have their own [model license](assets/G1-LICENSE.txt).
