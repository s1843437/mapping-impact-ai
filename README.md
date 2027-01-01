# Mapping the Impact of AI

Data-driven storytelling website developed for the Data Visualization course at the University of Genoa (Scuola di Scienze MFN), published via GitHub Pages.

- **Live website:** https://s1843437.github.io/mapping-impact-ai/
- **Repository:** https://github.com/s1843437/mapping-impact-ai

## Overview

The project explores the adoption, governance, and impact of Artificial Intelligence across public administrations and organizations, combining interactive charts, a dedicated view on Italy's central PA (AgID 2025), and a map of Italian AI companies.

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
    ├── fonti/                      # Official source documents (AgID 2025 report PDF)
    └── grafici/
        └── ia_pa_centrale.json     # Processed JSON data for central PA charts
```

## Data Sources

- **AgID (Agenzia per l'Italia Digitale):** L'Intelligenza Artificiale nella Pubblica Amministrazione – Rapporto 2025 (`dati/fonti/AGID_Ricognizione_Progetti_AI_Rapporto_2025_V_2_2_10giu25.pdf`).
- **European Commission – JRC:** GenAI4PA and PSTW Selected Cases datasets / documentation referenced in course notes.
- **Institutional references & portals:** Istat, Eurostat, EU AI Act Service Desk, United Nations, OECD.AI, Stanford HAI AI Index, Hugging Face Anthropic Economic Index, Our World in Data.
- **Italian AI companies map:** Records, metadata, and notes in `dati/aziende_ia_italia.json`.

## Data Preprocessing & Limitations

- **Where visualization data lives:** `data.json`, `dati/grafici/ia_pa_centrale.json`, and `dati/aziende_ia_italia.json`.
- **Preprocessing workflow:** Data extraction and structuring from the AgID 2025 report PDF (`AGID_Ricognizione_Progetti_AI_Rapporto_2025_V_2_2_10giu25.pdf`) into JSON files were assisted by Gemini (via chat/notebook), with no automated preprocessing script included in this repository.
- **Limitations:** Chat-assisted extraction limits automated reproducibility from raw files; any placeholder or partially verified values must be checked against the primary sources and disclosed in the website's Methodology section.

## Running Locally

Because the pages load JSON files via `fetch()`, serve the repository over HTTP rather than opening files directly via `file://`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

## Author & Sharing

- **Author:** Enrica Bongio (individual project)
- **Repository status:** Aligned with the local export and shared as required for the course.
