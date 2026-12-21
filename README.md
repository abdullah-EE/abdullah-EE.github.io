# Abdullah Al Abbas

[Visit the portfolio](https://abdullah-ee.github.io/)

My engineering projects and research in robotics, electronics and energy harvesting. Launch the rocket to explore the work, or jump straight to a project such as [JuryAI](https://abdullah-ee.github.io/#jury).

## Run locally

Serve this directory over HTTP, for example with `python -m http.server 8000`, then open [localhost](http://localhost:8000/). There is no build step. GitHub Pages serves the root of `main`.

## How it works

- `index.html` contains the portfolio and the inline SVG arm. Each project uses a native disclosure with a shareable fragment.
- `main.js` coordinates canvas particles, synthesized launch audio, individually animated letters and a two-link inverse kinematics illustration. The linked Robot Training Ground studio runs the actual MuJoCo simulation.
- `vehicle.js` builds the AA–01 model with Three.js. Devices without WebGL use a raster render of the same model.
- `site.css` defines the responsive layout. The motion control and system preference can disable animation. Audio starts off.

## Credits

[Three.js](https://threejs.org/) r187 is distributed under the [MIT license](vendor/LICENSE). [Manrope](https://fonts.google.com/specimen/Manrope) uses the [SIL Open Font License](assets/OFL.txt). Latin WOFF2 files are from Fontsource. The orbital backdrop was generated for this site.
