# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

Robots, circuits, and a trip from Doha to Espoo. Tap the sky or fire the cannon with Space. Use Launch rocket for a new takeoff. About includes photos from wrestling, Junction and presentations.

## Local preview

Run `python -m http.server 8000` from this directory, then visit [localhost](http://localhost:8000/). GitHub Pages serves the root of `main`. There is no build step.

## Inside

- `index.html` contains the story, project descriptions and SVG arm. Each project has a permanent link, for instance [JuryAI](https://abdullah-ee.github.io/#jury).
- `orbit.js` draws a low-resolution canvas scene with an articulated mech, rockets, drones, bolts and debris. `scenes.js` draws a different loop for each project.
- `main.js` drives the shared animation clock, text effects, synthesized sound, project navigation and two-link inverse kinematics illustration. The full MuJoCo simulation is in the [training studio](https://robot-training-ground.vercel.app/).
- `site.css` handles responsive layout. The pause control and system motion preference can stop autoplay. Play animation starts motion explicitly. Sound is opt-in.

[Manrope](assets/OFL.txt) is distributed under the SIL Open Font License. Latin WOFF2 files come from Fontsource. The lunar background was generated for this site.
