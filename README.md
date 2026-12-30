# PersonalWebsiteV2

Clint's Shop: a personal site built as a 3D workshop around an Audi RS6 Avant GT.
The props in the shop lead to work experience, hobbies, personal life and contact details.

## View

Open `outputs/RS6.html` in a browser. It is a single self-contained file.

## Build

```bash
cd work
npm install
sh build
```

- `work/main.js` is the scene and interaction code.
- `work/head` is the page shell: styles, menus and the loading screen.
- `work/opt.glb` is the optimised car model.
- `work/build` bundles them into `outputs/RS6.html`.
- `work/claude-test.mjs` is a headless browser check (`node claude-test.mjs`).

## Credits

Car model: [RS6 by MattDoesBlender](https://sketchfab.com/3d-models/unpacked-exmods-audi-rs6gt-avant-59b8492b5cd24723b39787bcb13b6bc3),
licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), modified.
The model may not be used commercially, and changes to it are shared under the same licence.
