# Tribhuj · brand site

React + Vite, GSAP (ScrollTrigger, SplitText) and Lenis smooth scroll.
Deploys to GitHub Pages on every push to `main` (`.github/workflows/deploy.yml`).

## Editing content

Every word and image lives in **`src/content.js`**. Anything in `[ square brackets ]` is a placeholder.

**Adding photos:** put the file in `public/images/`, then set `src: "images/your-file.jpg"`
on the matching item in `src/content.js`. While `src` is `null` the site shows a labelled placeholder.

Design tokens (colours, type scale, spacing, motion curves) are at the top of `src/index.css`.

## Run locally

    npm install
    npm run dev
