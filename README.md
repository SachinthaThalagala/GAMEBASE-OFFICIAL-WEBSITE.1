# GameBase website

Static site for the GameBase desktop app.

## Stack

- Plain HTML, CSS and JavaScript. No framework and no build step.
- JSON data files rendered by small JS modules.
- Node is only for tools: the local server and image work.

## Commands

```bash
npm install     # once
npm run dev     # local server at http://127.0.0.1:5173
```

## Folder map

```
index.html            page shell
assets/css/main.css   styles
assets/js/main.js     scripts
assets/img/           images, logo, icons
data/                 JSON data files
```

## Images

Raw app screenshots live outside the repo, in `..\Screenshots raw` (next to the project folder).
The script only reads them. It never changes or deletes a raw file.

Naming rule for a raw file: `<what>-<theme>.png`, for example `dashboard-dark.png` or `library-light.png`.
Use `dark` or `light` at the end. Files with another name are skipped and listed.

```bash
npm run images     # builds WebP (480, 960, 1600 wide) + a 960 JPG fallback
```

Output:

```
assets/img/screenshots/   generated images (committed)
data/screenshots.json     image list for the page (alt text is empty until it is written)
```

Alt text is written by hand. Keep the list in `docs/ALT-TEXT.md` and copy it into `data/screenshots.json`.

Site icons come from the real app icon. To rebuild them:

```bash
node scripts/build-icons.mjs     # source: C:\GAMEBASE.0\Main\src-tauri\icons\icon.png
```

## Status

Task 001 (foundation) is done. Sections, download flow and deploy come next.
