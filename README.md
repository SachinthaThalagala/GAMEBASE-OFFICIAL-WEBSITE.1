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

## Status

Task 001 (foundation) is done. Sections, download flow and deploy come next.
