# Haeseong Lee | Robotics Research

This repository maintains the academic profile at https://haeseonglee.github.io/.

## Updating the site

- `site/site-data.js`: research profile, publications, project records, awards, and media.
- `site/assets/app.js`: page rendering and interactive features.
- `site/assets/style.css`: presentation and responsive design.
- `site/assets/`: photographs and research visuals.

The static `site/` directory is deployed to the `gh-pages` branch after changes are pushed to `main`. The deployment workflow generates `site/assets/Haeseong_Lee_CV.pdf` from the live CV HTML before publishing. The PDF and the CV preview share the same `site-data.js` and print CSS.

For English versions of Korean-language publications, add `cvTitle`, `cvAuthors`, and `cvVenue` to the original publication object; set `cvTranslation: true` for translations not verified as official metadata. Website publication titles remain unmodified. The browser's Print / Save PDF button also uses the A4 print layout.

The previous al-folio source and published files are retained in the `legacy/al-folio-main-20261228` and `legacy/al-folio-pages-20261228` branches respectively.
