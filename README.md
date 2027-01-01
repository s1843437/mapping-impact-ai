# Mapping the Impact of AI

Data-driven storytelling website developed for the Data Visualization course (Università di Genova — Scuola di Scienze MFN), published via GitHub Pages[cite: 3, 4, 6, 7].

- **Live website:** https://s1843437.github.io/mapping-impact-ai/
- **Repository:** https://github.com/s1843437/mapping-impact-ai

## Project Overview

The website explores the adoption, governance, and impact of Artificial Intelligence across public administrations and organizations, combining interactive charts, a dedicated view on Italy's central PA (AgID 2025), and a map of Italian AI companies[cite: 1, 3, 4, 5, 6, 7].

## Repository Structure

```text
mapping-impact-ai/
├── index.html                      # Main page (hero/framing, overview, comparison & distributions)
├── style.css                       # Shared stylesheet (UniGe palette, typography, SVG/chart rules)
├── charts.js                       # Client-side rendering logic for main visualizations
├── data.json                       # Structured dataset for main visualizations
├── README.md                       # Reproducibility, setup, and data documentation
├── comics.jpg                      # Project illustration
├── Proposal_bongio.pdf             # Project proposal document
├── website_setup_bongio.pdf        # Website setup assignment document
└── dati/
    ├── ia_pa_centrale.html         # Dedicated page for AgID 2025 central PA data
    ├── ia_pa_centrale.js           # Rendering functions and metadata loader for central PA view
    ├── mappa_aziende.html          # Interactive map of Italian AI companies
    ├── aziende_ia_italia.json      # Dataset of Italian AI companies (metadata, notes, records)
    ├── fonti/                      # Official source documents (e.g., AgID 2025 report PDF)
    └── grafici/
        └── ia_pa_centrale.json     # Processed JSON data for central PA charts
