# Cedonia website

A static site: no build step. Vercel serves the `site/` folder (see `vercel.json`).

- `site/index.html`: homepage, with its own script (preloader, gear, pinned process).
- `site/about.html`, `services.html`, `quality.html`, `contact.html`: inner pages, served as `/about` and so on.
- `site/css/site.css`: all styles.
- `site/js/page.js`: behaviour and motion for the inner pages. `transition.js`: the page-change panel. `equipment.js`: the machine list, shown on the homepage and Services.
- `site/assets/`: video, stills and badges.

The header, footer and closing panel are repeated in each HTML file: change them in all of them.

The contact forms open the visitor's email program, addressed to inquiries@cedonia.ca. They do not send by themselves.

To run it locally, serve `site/` with any static server that supports clean URLs, for example `npx serve site`.

The previous React site is on the `react-v1` branch.
