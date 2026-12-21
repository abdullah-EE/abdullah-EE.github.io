# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

Robots, circuits, and a trip from Doha to Espoo. Tap the sky or fire the cannon with Space. Use Launch rocket for a new takeoff. About includes photos from wrestling, Junction and presentations.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step.

## Inside

- `index.html` contains the story, project descriptions and SVG arm. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `orbit.js` draws the robot and rocket scene. The cannon and launch have independent timers, so repeated input leaves active actions in progress. `planet.js` projects rotating cloud bands onto the planet.
- `main.js` drives the shared animation clock, text effects, synthesized sound, project navigation and two-link inverse kinematics illustration. The [RealSim write-up](https://abdullah-ee.github.io/#realsim) describes the separate simulation workspace.
- `site.css` handles responsive layout. The pause control and system motion preference can stop autoplay. Play animation starts motion explicitly. Sound is opt-in.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The lunar background and robot artwork were generated for this site.
