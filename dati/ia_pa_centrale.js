document.addEventListener("DOMContentLoaded", () => {
  const DATA_URL = "grafici/ia_pa_centrale.json";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const tooltip = document.getElementById("tooltip");

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }

  function showTip(evt, html) {
    if (!tooltip) return;
    tooltip.innerHTML = html;
    tooltip.hidden = false;
    moveTip(evt);
  }

  function moveTip(evt) {
    if (!tooltip || tooltip.hidden) return;
    tooltip.style.left = `${evt.pageX + 12}px`;
    tooltip.style.top = `${evt.pageY - 28}px`;
  }

  function hideTip() {
    if (!tooltip) return;
    tooltip.hidden = true;
  }

  function renderMetadati(meta) {
    const ul = document.getElementById("lista-metadati-indagine");
    if (!ul || !meta) return;

    const righe = [
      `<strong>Ente promotore:</strong> ${meta.ente}`,
      `<strong>Documento:</strong> ${meta.documento} (${meta.anno_pubblicazione})`,
      `<strong>Periodo di rilevazione:</strong> dal ${meta.periodo_rilevazione.inizio} al ${meta.periodo_rilevazione.fine}`,
      `<strong>Collaborazioni:</strong> ${meta.collaborazioni.join("; ")}`
    ];

    if (Array.isArray(meta.campione) && meta.campione.length > 0) {
      const sintesiCampione = meta.campione
        .map((item) => `${item.voce}: ${item.valore}`)
        .join(" · ");
      righe.push(`<strong>Campione e progetti:</strong> ${sintesiCampione}`);
    }

    ul.innerHTML = righe.map((r) => `<li>${r}</li>`).join("");
  }

  function renderHorizontalBarChart(containerId, items, options = {}) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items) || items.length === 0) return;

    const unit = options.unit ?? "%";
    const barClass = options.barClass ?? "bar-primary";
    const maxVal = options.maxVal ?? Math.max(...items.map((d) => d.valore), 1);

    const width = 860;
    const rowHeight = 34;
    const marginTop = 16;
    const marginBottom = 28;
    const marginLeft = 320;
    const marginRight = 70;
    const innerWidth = width - marginLeft - marginRight;
    const height = marginTop + marginBottom + items.length * rowHeight;

    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      class: "chart-svg"
    });

    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const val = (maxVal / ticks) * i;
      const x = marginLeft + (innerWidth / ticks) * i;

      svg.appendChild(
        svgEl("line", {
          x1: x,
          y1: marginTop,
          x2: x,
          y2: height - marginBottom,
          class: "grid-line"
        })
      );

      const tickLabel = svgEl("text", {
        x: x,
        y: height - 8,
        class: "axis-label axis-label-center"
      });
      tickLabel.textContent = Number.isInteger(val) ? `${val}${unit}` : `${val.toFixed(1)}${unit}`;
      svg.appendChild(tickLabel);
    }

    items.forEach((item, idx) => {
      const y = marginTop + idx * rowHeight;
      const barHeight = 20;
      const barY = y + (rowHeight - barHeight) / 2;
      const barWidth = Math.max(2, (item.valore / maxVal) * innerWidth);

      const label = svgEl("text", {
        x: marginLeft - 10,
        y: barY + barHeight / 2 + 4,
        class: "bar-category-label"
      });
      label.textContent = item.voce;
      svg.appendChild(label);

      const rect = svgEl("rect", {
        x: marginLeft,
        y: barY,
        width: barWidth,
        height: barHeight,
        rx: 3,
        class: `chart-bar ${barClass}`
      });

      rect.addEventListener("mouseenter", (e) =>
        showTip(e, `<strong>${item.voce}</strong><br>Valore: ${item.valore}${unit}`)
      );
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
      svg.appendChild(rect);

      const valText = svgEl("text", {
        x: marginLeft + barWidth + 8,
        y: barY + barHeight / 2 + 4,
        class: "bar-value-label"
      });
      valText.textContent = `${item.valore}${unit}`;
      svg.appendChild(valText);
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderStacked100Chart(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items) || items.length === 0) return;

    const total = items.reduce((acc, d) => acc + d.valore, 0) || 100;
    const width = 860;
    const height = 140;
    const marginLeft = 20;
    const marginRight = 20;
    const barY = 20;
    const barHeight = 36;
    const innerWidth = width - marginLeft - marginRight;
    const paletteClasses = ["seg-unige-blue", "seg-unige-green", "seg-unige-amber", "seg-unige-slate"];

    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      class: "chart-svg"
    });

    let currentX = marginLeft;
    items.forEach((item, idx) => {
      const segW = (item.valore / total) * innerWidth;
      const cls = paletteClasses[idx % paletteClasses.length];

      const rect = svgEl("rect", {
        x: currentX,
        y: barY,
        width: segW,
        height: barHeight,
        class: `stacked-segment ${cls}`
      });

      rect.addEventListener("mouseenter", (e) =>
        showTip(e, `<strong>${item.voce}</strong><br>Quota: ${item.valore}%`)
      );
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
      svg.appendChild(rect);

      if (segW > 48) {
        const txt = svgEl("text", {
          x: currentX + segW / 2,
          y: barY + barHeight / 2 + 5,
          class: "stacked-value-label"
        });
        txt.textContent = `${item.valore}%`;
        svg.appendChild(txt);
      }

      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const legendX = marginLeft + col * 410;
      const legendY = 82 + row * 24;

      svg.appendChild(
        svgEl("rect", {
          x: legendX,
          y: legendY - 10,
          width: 12,
          height: 12,
          rx: 2,
          class: `stacked-segment ${cls}`
        })
      );
      const legText = svgEl("text", {
        x: legendX + 18,
        y: legendY,
        class: "legend-label"
      });
      legText.textContent = `${item.voce} (${item.valore}%)`;
      svg.appendChild(legText);

      currentX += segW;
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  fetch(DATA_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Errore HTTP ${res.status} nel caricamento di ${DATA_URL}`);
      return res.json();
    })
    .then((data) => {
      renderMetadati(data.metadati_indagine);
      renderHorizontalBarChart("chart-campione", data.metadati_indagine.campione, {
        unit: "",
        barClass: "bar-primary"
      });

      const g1 = data.enti_e_progetti;
      renderHorizontalBarChart("chart-classificazione-ipa", g1.classificazione_enti_ipa_percentuale, {
        unit: "%",
        maxVal: 100
      });
      renderHorizontalBarChart("chart-ambiti-settoriali", g1.ambiti_settoriali_enti_conteggio, {
        unit: "",
        barClass: "bar-secondary"
      });
      renderHorizontalBarChart("chart-obiettivi", g1.obiettivi_principali_percentuale, {
        unit: "%",
        maxVal: 100
      });
      renderStacked100Chart("chart-stato-progetti", g1.stato_progetti_percentuale);
      renderStacked100Chart("chart-estensione-geo", g1.estensione_geografica_percentuale);
      renderHorizontalBarChart("chart-modello-impatto", g1.modello_impatto_percentuale, {
        unit: "%",
        maxVal: 100,
        barClass: "bar-secondary"
      });
      renderHorizontalBarChart("chart-cofog", g1.distribuzione_cofog_conteggio, {
        unit: ""
      });

      const g2 = data.tecnologie_e_dati;
      renderHorizontalBarChart("chart-ambiti-applicativi", g2.ambiti_applicativi_percentuale, {
        unit: "%",
        maxVal: 100
      });
      renderHorizontalBarChart("chart-campi-ia", g2.campi_ia_percentuale, {
        unit: "%",
        maxVal: 100,
        barClass: "bar-secondary"
      });
      renderHorizontalBarChart("chart-fonti-dati", g2.fonti_dati_addestramento_percentuale, {
        unit: "%",
        maxVal: 100
      });
      renderStacked100Chart("chart-qualita-dati", g2.qualita_dati_iso_iec_25012_percentuale);

      const g3 = data.procurement_e_finanziamenti;
      renderHorizontalBarChart("chart-valori-economici", g3.valori_medi_economici, {
        unit: " mln €",
        barClass: "bar-secondary"
      });
      renderStacked100Chart("chart-capex-opex", g3.ripartizione_costi_percentuale);
      renderHorizontalBarChart("chart-finanziamenti", g3.fonti_finanziamento_percentuale, {
        unit: "%",
        maxVal: 100
      });

      const g4 = data.stakeholder_e_competenze;
      renderStacked100Chart("chart-realizzazione", g4.modalita_realizzazione_percentuale);

      const g5 = data.impatto_e_kpi;
      renderStacked100Chart("chart-kpi", g5.presenza_kpi_impatto_percentuale);
      renderHorizontalBarChart("chart-impatti-servizi", g5.impatti_attesi_servizi_percentuale, {
        unit: "%",
        maxVal: 100,
        barClass: "bar-secondary"
      });
      renderHorizontalBarChart("chart-impatti-amministrazione", g5.impatti_attesi_amministrazione_percentuale, {
        unit: "%",
        maxVal: 100
      });

      const g6 = data.criticita_e_ai_act;
      renderHorizontalBarChart("chart-criticita", g6.criticita_riscontrate_percentuale, {
        unit: "%",
        maxVal: 100,
        barClass: "bar-secondary"
      });
      renderHorizontalBarChart("chart-ai-act-inaccettabile", g6.ai_act_rischio_inaccettabile_percentuale, {
        unit: "%",
        maxVal: 100
      });
      renderHorizontalBarChart("chart-ai-act-alto-rischio", g6.ai_act_alto_rischio_percentuale, {
        unit: "%",
        maxVal: 100
      });
    })
    .catch((err) => {
      console.error("Errore nel caricamento dei dati AgID 2025:", err);
    });
});
