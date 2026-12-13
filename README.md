# Anish Prakash · Portfolio

**Live:** [anishprakash.github.io](https://anishprakash.github.io)

My personal portfolio: low-latency systems, quantitative development and applied AI.
Designed as a Roman engraving told in manhwa panels, with every illustration drawn live in `<canvas>`.

## Highlights

- **Scroll-driven intro:** walk down a colonnade toward a temple, zoom into my name, and watch it split open.
- **Creatio:** the hands from Michelangelo's *Creation of Adam* meet in 3D. *Veni · Vidi · Vici.*
- **Nine animated project figures:** a balance scale for the order book, the Colosseum for the code judge, an aqueduct for HNSW search, a lighthouse for threat scanning, a city gate for typosquat detection, a mosaic for the QOI codec, a loom for Pāṇini's grammar graph, a treasury gate for on-device PII scrubbing, and the rostra for the AMA copilot.
- **Smart Cane scene:** a walker whose cane sees, tracks, buzzes and reroutes.
- **Contact:** a pre-written email that opens in Gmail, Outlook or your own mail app.

## Built with

HTML, CSS and vanilla JavaScript (Canvas 2D). No framework, no build step, no dependencies.
Fonts are self-hosted. Hosted on GitHub Pages.

## Run locally

```bash
git clone https://github.com/AnishPrakash/AnishPrakash.github.io.git
cd AnishPrakash.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

```
index.html     page content
styles.css     layout, palette, panels
main.js        scroll scenes, canvas illustrations, contact letter
assets/        fonts, images, résumé / CV / cover letter
```

## Credits

- *The Creation of Adam* (detail), Michelangelo, c. 1512. Public domain.
- Fonts: Cinzel, Cormorant Garamond and IBM Plex Mono, under the SIL Open Font License 1.1.

© 2026 Anish Prakash