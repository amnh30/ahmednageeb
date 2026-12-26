# ahmednageeb — portfolio site

My portfolio: one self-contained `index.html` with all CSS and JavaScript
inline, published with GitHub Pages at
https://amnh30.github.io/ahmednageeb/.

The page covers profile, expertise, experience, case studies, certifications,
publications, leadership and contact details, plus links to the CV and to a
Calendly booking page.

## Structure

- `index.html` — the whole site (about 176 KB). Styles and scripts are inline;
  it loads only four images from `assets/img/`.
- `assets/img/` — photos and icons. `ahmed-nageeb-400.jpg` / `.webp` (profile
  photo), `apple-touch-icon.png` and `favicon-32.png` are the files the page
  actually references.
- `assets/img/projects/` — case study images, kept for reference.
- `assets/css/`, `assets/js/`, `assets/scss/`, `assets/vendor/` — leftovers from
  the original template (Bootstrap, AOS, swiper, typed.js, glightbox and
  friends). `index.html` does not load any of them, so they are unused weight in
  the repo.
- `qr-code.png` — QR code pointing at the site.

## Run it

No build step and no dependencies. Open the file directly:

```sh
xdg-open index.html
```

or serve the folder, which is what GitHub Pages does:

```sh
python3 -m http.server 8000
```

Deployment is GitHub Pages from the `main` branch root; pushing to `main`
publishes.

## License

MIT for the page code, see [LICENSE](LICENSE). The text and photographs are mine
and are not covered by it.
