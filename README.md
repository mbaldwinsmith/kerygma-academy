<p align="center"><img src="public/share.jpg" width="900" alt="Kerygma Academy. Ancient wisdom. Contemporary craft."/></p>
<h1 align="center">Kerygma Academy</h1>
<p align="center"><em>Independent Christian creative studio · Cambridge, England</em></p>
<p align="center">
<img src="https://img.shields.io/badge/edition-Luminous-c89e5c?style=flat-square" alt="Luminous Edition"/>
<img src="https://img.shields.io/badge/Astro-static-232530?style=flat-square" alt="Static Astro site"/>
<img src="https://img.shields.io/badge/works-11-38584d?style=flat-square" alt="11 works"/>
<img src="https://img.shields.io/badge/hosting-GitHub_Pages-76511d?style=flat-square" alt="GitHub Pages"/>
</p>

Kerygma Academy is the creative studio of [Mark Baldwin-Smith](https://mbaldwinsmith.github.io/). A Bible becomes a sky full of stars, thirteen poems grow into a garden, and a pocket-sized rule of life makes space for a moment of silence.

The Luminous Edition brings eleven projects together in four collections. Each case study begins with a question, describes the design and offers a way into the work. Three essays explore attention, Scripture and the space after the last line of a poem.

### Selected works

| Experience | Start here |
| --- | --- |
| [Empyreum](https://www.empyreum.live/) | Follow a figure across Scripture and Tradition. |
| [The Golden Thread](https://thegoldenthread.garden/) | Begin with The Exile and read towards Communion. |
| [Regula](https://mbaldwinsmith.github.io/regula/) | Choose a rhythm of prayer for the day. |

### Local preview

Use Node 24 and npm. From a checkout of main, run the following commands.

```sh
npm ci
npm run build
npm run preview
```

Open the local URL Astro prints. For live editing, use `npm run dev`. The production output in `dist/` expects a web server at the domain root.

### Inside the edition

- [Catalogue and Journal](src/data.js) contains the editorial copy, launch destinations and categories. [Filters](src/filters.js) keeps purpose and collection in shareable URLs.
- [Pages](src/pages/) builds the project and Journal routes, RSS feed, sitemap, accessibility and privacy pages. [Page layout](src/layouts/Page.astro) holds shared metadata and navigation.
- [Halo](src/components/Halo.astro) draws the eight rays around a Chi-Rho and open book. The static artwork survives reduced motion, and the rotating layer has a pause control.
- [Styles](src/style.css) pair Bodoni Moda with Manrope, Cormorant Garamond and IBM Plex Mono. Fonts are served locally. See the [font notices](public/licences/).
- Artwork and interface captures come from Mark’s original projects. The Empyreum plate is from [The Pilgrim’s Library](https://github.com/mbaldwinsmith/mbaldwinsmith.github.io). Project-specific licences and third-party rights continue to apply.

### Verification and publication

Run `npm test` with Python 3 and Linux Chromium available. Tests use the bundled headless browser by default or a Chrome executable specified by the CHROME environment variable. They cover route metadata, local paths, screen widths, motion, filtering, keyboard focus and axe checks. See [review notes](REVIEW.md) for limitations.

The [Pages workflow](.github/workflows/pages.yml) builds the site on every push to main and publishes only the generated dist directory to [Kerygma Academy](https://kerygma.academy/). The custom domain is managed in GitHub Pages settings. A manual run on main can republish the site.
