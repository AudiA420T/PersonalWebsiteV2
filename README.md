# PersonalWebsiteV2

Clint's Shop: a personal site built as a 3D workshop around an Audi RS6 Avant GT.
The props in the shop lead to work experience, hobbies, personal life and contact details.

## Layout

- `site/` is exactly what gets deployed: `site/index.html` (the page, scene and game in one file) and `site/images/` (project photos, loaded only when a panel shows them).
- `src/main.js` is the scene and interaction code.
- `src/head` is the page shell: styles, menus and the loading screen.
- `src/assets/` holds the optimised car model, company logos, contact icons and the locker photo.
- `scripts/` holds the build, test and deploy commands.

## View

Open `site/index.html` in a browser.

## Build

```bash
npm install
```

```bash
sh scripts/build
```

## Test

A headless browser check of hovers, clicks and panels (uses a Playwright-installed Chromium):

```bash
node scripts/test.mjs
```

## Deploy

Uploads the page to the S3 bucket behind CloudFront. Needs the AWS CLI, signed in.

```bash
BUCKET=my-bucket DISTRIBUTION_ID=E123ABC sh scripts/deploy
```

The page is uploaded gzipped, because it is over the 10 MB size up to which CloudFront compresses by itself.
Set `SITE_KEY=default.html` if the distribution's root object is not `index.html`.

## Credits

Car model: [RS6 by MattDoesBlender](https://sketchfab.com/3d-models/unpacked-exmods-audi-rs6gt-avant-59b8492b5cd24723b39787bcb13b6bc3),
licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), modified.
The model may not be used commercially, and changes to it are shared under the same licence.
