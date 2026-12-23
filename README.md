# Wafa Sghairi, portfolio

React, TypeScript, Vite, Tailwind CSS, Motion, GSAP and Lenis. The character runs on a small custom WebGL2 shader, with no 3D library.

    npm install
    npm run dev       # local development
    npm run build     # type-check, then production build in dist/
    npm run preview   # serve the production build

## Where things are

- `src/content.ts`: every text on the site, in English (`en`) and French (`fr`). Change both when you update a fact.
- `src/lang.tsx`: the language switch. The site opens in French for French browsers and in English otherwise. Add `?lang=fr` or `?lang=en` to a link to choose.
- `public/Wafa-Sghairi-CV.pdf`: the CV behind the View CV and Download CV buttons. Replace the file and keep the name.
- `src/character/`: `engine.ts` decides what she does (gaze, blinks, expressions), `poses.ts` picks what she does (wave, work, drink), `shader.ts` draws it, `rig.json` holds the eyelid curves.
- `src/sections/Stage.tsx`: her desk and the books: one per field of the degree, each linked to a project.
- `public/character.webp`: her artwork. `public/poses/`: the same artwork cut into layers (body, arms, cup, laptop) so each can move by itself; `still.webp` is the picture used where WebGL is missing. The eyes are drawn in `src/character/shader.ts`.
- `src/index.css`: colours for both themes are at the top.

## Free hosting

Upload `dist/` to Netlify Drop or Cloudflare Pages, or publish it with GitHub Pages. Paths are relative, so a subfolder works too.
