# Portfolio — Jonathan Martínez

Personal portfolio site (static, no build step), published with GitHub Pages at
**https://redbagdude.github.io**.

## Structure

```
.
├── index.html              # page markup only
├── assets/
│   ├── css/
│   │   └── styles.css      # custom CSS (viewport sizing, marquee, code card, cursor)
│   ├── js/
│   │   ├── tailwind-config.js   # Tailwind theme (design tokens) — must load right after the CDN
│   │   └── main.js              # behaviour: header height, mobile menu, typewriter,
│   │                            #   marquee loop, code card overflow, grid animation, form
│   └── img/
│       ├── proyecto-osorio-lab.png
│       ├── proyecto-minem-observatory.png
│       └── proyecto-devaudit.png
└── README.md
```

## Running locally

No tooling required — open `index.html` in a browser. A local server is optional:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Notes

- Styling is Tailwind via the Play CDN (`cdn.tailwindcss.com`), configured in
  `assets/js/tailwind-config.js`. The custom `<link rel="stylesheet">` for
  `assets/css/styles.css` comes after it.
- `main.js` is a plain IIFE loaded at the end of `<body>`; no modules, no bundler.
- Only the Osorio Lab project card links out (external, new tab); the other two
  cards are static `<article>` elements that keep the hover styling.

## Deploying

Push to `main`; GitHub Pages rebuilds from the repository root.
