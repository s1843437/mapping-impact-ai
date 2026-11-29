document.addEventListener("DOMContentLoaded", () => {
  const DATA_URL = "grafici/ia_pa_centrale.json";
  const SVG_NS = "http://www.w3.org/2000/svg";

  const tooltip = document.createElement("div");
  tooltip.className = "chart-tooltip";
  document.body.appendChild(tooltip);

  const showTip = (evt, text) => {
    tooltip.textContent = text;
    tooltip.style.opacity = "1";
    tooltip.style.left = `${evt.clientX + 12}px`;
    tooltip.style.top = `${evt.clientY - 28}px`;
  };

  const moveTip = (evt) => {
    tooltip.style.left = `${evt.clientX + 12}px`;
    tooltip.style.top = `${evt.clientY - 28}px`;
  };

  const hideTip = () => {
    tooltip.style.opacity = "0";
  };

  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  };

  function renderMetadati(meta) {
    const ul = document.getElementById("lista-metadati-indagine");
    if (!ul || !meta) return;

    const righe = [
      `<strong>Ente promotore:</strong> ${meta.ente}`,
      `<strong>Documento:</strong> ${meta.documento} (${meta.anno_pubblicazione})`,
      `<strong>Periodo di rilevazione:</strong> dal ${meta.periodo_rilevazione.inizio} al ${meta.periodo_rilevazione.fine}`,
      `<strong>Collaborazioni:</strong> ${meta.collaborazioni.join("; ")}`
    ];
/*
    if (Array.isArray(meta.campione) && meta.campione.length > 0) {
      const sintesiCampione = meta.campione
        .map((item) => `${item.voce}: ${item.valore}`)
        .join(" · ");
      righe.push(`<strong>Campione e progetti:</strong> ${sintesiCampione}`);
    }*/

    ul.innerHTML = righe.map((r) => `<li>${r}</li>`).join("");
  }

  function calcLeftMargin(labels, minMargin = 180, maxMargin = 340) {
    if (!Array.isArray(labels) || labels.length === 0) return minMargin;
    const longest = Math.max(...labels.map((s) => String(s || "").length));
    const estimated = Math.round(longest * 7.2 + 24);
    return Math.max(minMargin, Math.min(maxMargin, estimated));
  }

  function renderHorizontalBarChart(containerId, items, options = {}) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items) || items.length === 0) return;

    const unit = options.unit ?? "%";
    const fillCol = options.fill ?? "#007C58";
    const maxVal = options.maxVal ?? Math.max(...items.map((d) => Number(d.valore) || 0), 1);

    const width = 760;
    const rowH = 38;
    const marginTop = 14;
    const marginBottom = 28;
    const marginLeft = calcLeftMargin(items.map((d) => d.voce));
    const marginRight = 75;
    const plotW = width - marginLeft - marginRight;
    const height = marginTop + marginBottom + items.length * rowH;

    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}` });

    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = (maxVal / ticks) * i;
      const x = marginLeft + (plotW / ticks) * i;

      svg.appendChild(
        svgEl("line", {
          x1: x,
          y1: marginTop,
          x2: x,
          y2: height - marginBottom,
          stroke: "#e2e8f0",
          "stroke-width": "1"
        })
      );

      const tickTxt = svgEl("text", {
        x,
        y: height - 8,
        "text-anchor": "middle",
        "font-size": "11",
        fill: "#555555"
      });
      tickTxt.textContent = Number.isInteger(val) ? `${val}${unit}` : `${val.toFixed(1)}${unit}`;
      svg.appendChild(tickTxt);
    }

    items.forEach((d, idx) => {
      const val = Number(d.valore) || 0;
      const y = marginTop + idx * rowH;
      const barH = 22;
      const barY = y + (rowH - barH) / 2;
      const barW = Math.max(2, (val / maxVal) * plotW);

      const lbl = svgEl("text", {
        x: marginLeft - 10,
        y: barY + 15,
        "text-anchor": "end",
        "font-size": "12",
        fill: "#2b2b2b"
      });
      lbl.textContent = d.voce;
      svg.appendChild(lbl);

      const rect = svgEl("rect", {
        x: marginLeft,
        y: barY,
        width: barW,
        height: barH,
        rx: 4,
        fill: fillCol
      });
      rect.addEventListener("mouseenter", (e) => showTip(e, `${d.voce}: ${val}${unit}`));
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
      svg.appendChild(rect);

      const valTxt = svgEl("text", {
        x: marginLeft + barW + 8,
        y: barY + 15,
        "font-size": "12",
        "font-weight": "600",
        fill: "#002677"
      });
      valTxt.textContent = `${val}${unit}`;
      svg.appendChild(valTxt);
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderStacked100Chart(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items) || items.length === 0) return;

    const palette = ["#002677", "#007C58", "#2b6cb0", "#68a691"];
    const total = items.reduce((acc, d) => acc + (Number(d.valore) || 0), 0) || 100;

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    items.forEach((item, idx) => {
      const col = palette[idx % palette.length];
      const span = document.createElement("span");
      span.className = "legend-item";

      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.backgroundColor = col;

      const label = document.createElement("span");
      label.textContent = `${item.voce} (${item.valore}%)`;

      span.appendChild(swatch);
      span.appendChild(label);
      legend.appendChild(span);
    });

    const width = 760;
    const height = 74;
    const marginLeft = 10;
    const marginRight = 10;
    const barY = 14;
    const barH = 34;
    const plotW = width - marginLeft - marginRight;

    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}` });

    let curX = marginLeft;
    items.forEach((item, idx) => {
      const val = Number(item.valore) || 0;
      const segW = (val / total) * plotW;
      const col = palette[idx % palette.length];

      const rect = svgEl("rect", {
        x: curX,
        y: barY,
        width: segW,
        height: barH,
        fill: col,
        stroke: "#ffffff",
        "stroke-width": "1.5"
      });
      rect.addEventListener("mouseenter", (e) => showTip(e, `${item.voce}: ${val}%`));
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
      svg.appendChild(rect);

      if (segW > 42) {
        const txt = svgEl("text", {
          x: curX + segW / 2,
          y: barY + 21,
          "text-anchor": "middle",
          "font-size": "12",
          "font-weight": "600",
          fill: "#ffffff"
        });
        txt.textContent = `${val}%`;
        svg.appendChild(txt);
      }

      curX += segW;
    });

    container.innerHTML = "";
    container.appendChild(legend);
    container.appendChild(svg);
  }

  fetch(DATA_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Impossibile caricare ${DATA_URL} (HTTP ${res.status})`);
      return res.json();
    })
    .then((data) => {
      renderMetadati(data.metadati_indagine);
      renderHorizontalBarChart("chart-campione", data.metadati_indagine.campione, {
        unit: "",
        fill: "#007C58"
      });

      const g1 = data.enti_e_progetti;
      renderHorizontalBarChart("chart-classificazione-ipa", g1.classificazione_enti_ipa_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });
      renderHorizontalBarChart("chart-ambiti-settoriali", g1.ambiti_settoriali_enti_conteggio, {
        unit: "",
        fill: "#002677"
      });
      renderHorizontalBarChart("chart-obiettivi", g1.obiettivi_principali_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });
      renderStacked100Chart("chart-stato-progetti", g1.stato_progetti_percentuale);
      renderStacked100Chart("chart-estensione-geo", g1.estensione_geografica_percentuale);
      renderHorizontalBarChart("chart-modello-impatto", g1.modello_impatto_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#002677"
      });
      renderHorizontalBarChart("chart-cofog", g1.distribuzione_cofog_conteggio, {
        unit: "",
        fill: "#007C58"
      });

      const g2 = data.tecnologie_e_dati;
      renderHorizontalBarChart("chart-ambiti-applicativi", g2.ambiti_applicativi_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });
      renderHorizontalBarChart("chart-campi-ia", g2.campi_ia_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#002677"
      });
      renderHorizontalBarChart("chart-fonti-dati", g2.fonti_dati_addestramento_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });
      renderStacked100Chart("chart-qualita-dati", g2.qualita_dati_iso_iec_25012_percentuale);

      const g3 = data.procurement_e_finanziamenti;
      renderHorizontalBarChart("chart-valori-economici", g3.valori_medi_economici, {
        unit: " mln €",
        fill: "#002677"
      });
      renderStacked100Chart("chart-capex-opex", g3.ripartizione_costi_percentuale);
      renderHorizontalBarChart("chart-finanziamenti", g3.fonti_finanziamento_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });

      const g4 = data.stakeholder_e_competenze;
      renderStacked100Chart("chart-realizzazione", g4.modalita_realizzazione_percentuale);

      const g5 = data.impatto_e_kpi;
      renderStacked100Chart("chart-kpi", g5.presenza_kpi_impatto_percentuale);
      renderHorizontalBarChart("chart-impatti-servizi", g5.impatti_attesi_servizi_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#002677"
      });
      renderHorizontalBarChart("chart-impatti-amministrazione", g5.impatti_attesi_amministrazione_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });

      const g6 = data.criticita_e_ai_act;
      renderHorizontalBarChart("chart-criticita", g6.criticita_riscontrate_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#002677"
      });
      renderHorizontalBarChart("chart-ai-act-inaccettabile", g6.ai_act_rischio_inaccettabile_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });
      renderHorizontalBarChart("chart-ai-act-alto-rischio", g6.ai_act_alto_rischio_percentuale, {
        unit: "%",
        maxVal: 100,
        fill: "#007C58"
      });
    })
    .catch((err) => {
      console.error(err);
      document.querySelectorAll(".chart-container").forEach((box) => {
        box.innerHTML = "<p>Impossibile caricare i dati del grafico. Verifica il percorso del JSON e il server locale.</p>";
      });
    });
});
