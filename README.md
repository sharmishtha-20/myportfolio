# My world

A portfolio with a floating 3D sky, a draggable portrait, a project grid, a scrolling gallery and a glowing signature.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. Open this folder in Antigravity, then in its terminal:

    npm install
    npm run dev

Open the address it prints. The page updates as you save.

## Make it yours

Everything you need to change is in **`src/config.js`**: name, initials, bio, email, links, projects, gallery and floating objects.

| You want to | Do this |
| --- | --- |
| Add a photo | Put it in `public/images/`, then write `"/images/photo.jpg"` in the config |
| Float a cut-out picture | Use a transparent PNG: `{ image: "/images/cat.png", size: 2.4, says: "meow" }` |
| Float a 3D model | Put a `.glb` in `public/models/`: `{ model: "/models/shoe.glb", size: 2 }` (not Draco-compressed) |
| Send a project to another site | Add `link: "https://…"` to that project |
| Change fonts, spacing or page colours | `src/style.css`, starting at the top |
| Change object colours | the `mat` list at the top of `src/shapes.js` |
| Change the sky colour | the two `vec3(…)` colours in `makeSky` in `src/scene.js` |

The chrome initials support Latin letters and numbers. 12–18 floating objects look best.

## Put it online

`npm run build` makes a `dist` folder that any static host can serve (Vercel, Netlify, Cloudflare Pages).

## Credits

Inspired by the layout of zzmax.icu. All code, 3D objects and placeholder art here are original; no files from that site are used.
Fonts: Host Grotesk and Yellowtail (Fontsource), Helvetiker (licence in `src/fonts`).
