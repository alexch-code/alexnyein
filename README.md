# C-Chat Studio

The public studio portfolio runs on GitHub Pages from the root of the main branch.
It uses static HTML, CSS, and browser JavaScript modules. No install or build step is required.

## Local preview

From this directory, run `python3 -m http.server 8080` and open
[the local homepage](http://localhost:8080/). Keep relative paths intact so
the same files work under the GitHub Pages project path.

## Editing the site

- Edit `index.html` for the homepage, services, About section, and contact links.
- Edit `studio/main.js` for the project gallery, case studies, and project metrics. Keep the summary results in the homepage in sync.
- Edit the plan and individual service lists in `studio/quotes.js` to change rates and inclusions. The store and audit are one-time charges. Custom dashboards and AI chatbots are scoped separately and do not enter the fixed-price subtotal.
- The package descriptions cover services delivered on client accounts. This static site does not run a bot or connect to any social platform. The quote builder opens an email draft or copies the request locally. It does not send email, collect payment, store leads, or give access to client software.
- `studio/style.css` contains layouts and brand colors. `studio/cc.svg` is the icon. Use `studio/wordmark.svg` on dark backgrounds and `studio/wordmark-on-light.svg` on light backgrounds.
- `studio/earth.js` draws the globe with WebGL 2. A local still covers unsupported devices. `studio/sculpture.js` animates the original portfolio point clouds. Both honor reduced motion and the pause control.

Use only approved public media and demo data in this repository.
The Diamonds Flash portfolio uses existing photos, video, and screenshots from
`media/`. Each service card uses a silent five-second kinetic typography loop (720 × 480, 30 fps) with a matching WebP poster. Keep both files under the same base name in `studio/services/`. Cards pause when out of view or behind a dialog. Visitors with reduced motion see posters until they enable motion. Dashboard previews use illustrative figures managed in `studio/main.js`.

## Credits

Night lights from [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/).
Clouds adapted for browser rendering from [Solar System Scope](https://www.solarsystemscope.com/textures/)
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Geist, Geist Mono, and Noto Sans Myanmar are distributed with their OFL licenses in `studio/fonts/`.
