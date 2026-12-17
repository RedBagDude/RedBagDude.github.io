# Portfolio — Jonathan Martínez

Personal portfolio site (static, no runtime build), published with GitHub Pages at
**https://redbagdude.github.io**.

## Structure

```
.
├── index.html                    # page markup only
├── assets/
│   ├── css/
│   │   ├── tailwind.input.css    # Tailwind entry (@tailwind base/components/utilities)
│   │   ├── tailwind.css          # COMPILED Tailwind output (committed — this is what ships)
│   │   └── styles.css            # custom CSS (viewport sizing, marquee, code card, cursor)
│   ├── js/
│   │   ├── tailwind-config.js    # design tokens (single source of truth for the theme)
│   │   └── main.js               # behaviour: header height, mobile menu, typewriter, marquee,
│   │                             #   A* visualizer, code-card overflow, contact form
│   └── img/
│       ├── proyecto-osorio-lab.png
│       ├── proyecto-minem-observatory.png
│       ├── proyecto-devaudit.png
│       └── favicon.svg
├── tailwind.config.js            # build-time config (content globs + plugins)
├── package.json                  # only devDependencies for compiling the CSS
└── README.md
```

## Running locally

Nothing to build to *view* it — open `index.html`, or serve the folder:

```bash
python -m http.server 8000     # http://localhost:8000
```

## Editing styles

Tailwind is **compiled to `assets/css/tailwind.css`** and committed, so the site does not
depend on `cdn.tailwindcss.com` at runtime. After adding or changing any class in
`index.html` or `assets/js/main.js`:

```bash
npm install          # once (tailwindcss 3 + @tailwindcss/forms + container-queries)
npm run css:build    # regenerates assets/css/tailwind.css
```

`index.html` loads assets in this order: Google Fonts → `tailwind.css` → `styles.css`.
The compiled file must stay **after** the Material Symbols stylesheet, because that one
declares `.material-symbols-outlined { font-size: 24px }` and the utilities (`text-title-lg`, …)
have to win over it.

Asset URLs carry a `?v=N` query string; bump it when replacing CSS/JS/images so browsers
and the Pages CDN pick up the new copy immediately.

## Contact form

Static hosting cannot send email by itself, so the form POSTs (fetch, JSON) to
**FormSubmit** → `https://formsubmit.co/ajax/jonathanml060506@gmail.com`, which forwards
the fields as an email with the sender as reply-to.

- Activation: the first submission triggers a one-time "Activate Form" email to that
  address; until it is clicked FormSubmit answers `success:false` and the form shows the
  provider's message plus a direct `mailto:` fallback.
- Anti-spam: hidden `_honey` honeypot field; `_captcha=false`.
- Errors (network, provider down, validation) are shown inline in the `#contact-status`
  box together with the email address as fallback.

## Notes

- `main.js` is a plain IIFE loaded at the end of `<body>`; no modules, no bundler.
- Only the Osorio Lab project card links out (external, new tab); the other two cards are
  static `<article>` elements that keep the hover styling.
- The A* visualizer builds its 240 cells from JS; their utility classes live in `main.js`,
  which is why the CSS has to be rebuilt from a config that includes that file.

## Deploying

Push to `main`; GitHub Pages rebuilds from the repository root.
