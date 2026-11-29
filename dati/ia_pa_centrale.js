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

  function calcLeftMargin(labels, minMargin = 180, maxMargin = 340) {
    if (!Array.isArray(labels) || labels.length === 0) return minMargin;
    const longest = Math.max(...labels.map((s) => String(s || "").length));
    const estimated = Math.round(longest * 7.2 + 24);
    return Math.max(minMargin, Math.min(maxMargin, estimated));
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
        .map((item) => {
          const suffisso = item.voce.includes("(%)") ? "%" : "";
          return `${item.voce}: ${item.valore}${suffisso}`;
        })
        .join(" · ");
      righe.push(`<strong>Sintesi campione:</strong> ${sintesiCampione}`);
    }

    ul.innerHTML = righe.map((r) => `<li>${r}</li>`).join("");
  }

  function renderCampioneOrganizzazioni(campione) {
    const container = document.getElementById("chart-campione-organizzazioni");
    if (!container || !Array.isArray(campione)) return;

    const coinvolte = campione.find((d) => d.voce === "Organizzazioni coinvolte");
    const rispondenti = campione.find((d) => d.voce === "Organizzazioni rispondenti");
    const tasso = campione.find((d) => d.voce === "Tasso di risposta (%)");

    const items = [coinvolte, rispondenti].filter(Boolean);
    if (items.length === 0) return;

    const colors = ["#002677", "#007C58"];
    const width = 760;
    const height = 270;
    const margin = { top: 24, right: 30, bottom: 52, left: 55 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const maxVal = Math.max(...items.map((d) => Number(d.valore) || 0), 10);

    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}` });

    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const tickVal = Math.round((maxVal / ticks) * i);
      const y = margin.top + plotH - (tickVal / maxVal) * plotH;

      svg.appendChild(
        svgEl("line", {
          x1: margin.left,
          y1: y,
          x2: width - margin.right,
          y2: y,
          stroke: "#e2e8f0",
          "stroke-width": "1"
        })
      );

      const tickTxt = svgEl("text", {
        x: margin.left - 10,
        y: y + 4,
        "text-anchor": "end",
        "font-size": "11",
        fill: "#555555"
      });
      tickTxt.textContent = `${tickVal}`;
      svg.appendChild(tickTxt);
    }

    const slotW = plotW / items.length;
    const barW = Math.min(120, slotW * 0.45);

    items.forEach((d, idx) => {
      const val = Number(d.valore) || 0;
      const h = (val / maxVal) * plotH;
      const x = margin.left + idx * slotW + (slotW - barW) / 2;
      const y = margin.top + plotH - h;
      const col = colors[idx % colors.length];

      const rect = svgEl("rect", {
        x,
        y,
        width: barW,
        height: Math.max(h, 2),
        rx: 4,
        fill: col
      });

      const extraInfo =
        d.voce === "Organizzazioni rispondenti" && tasso
          ? ` (${tasso.valore}% delle organizzazioni coinvolte)`
          : "";

      rect.addEventListener("mouseenter", (e) => showTip(e, `${d.voce}: ${val}${extraInfo}`));
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
      svg.appendChild(rect);

      const valTxt = svgEl("text", {
        x: x + barW / 2,
        y: y - 7,
        "text-anchor": "middle",
        "font-size": "12",
        "font-weight": "600",
        fill: "#002677"
      });
      valTxt.textContent =
        d.voce === "Organizzazioni rispondenti" && tasso
          ? `${val} (${tasso.valore}%)`
          : `${val}`;
      svg.appendChild(valTxt);

      const catTxt = svgEl("text", {
        x: x + barW / 2,
        y: height - 18,
        "text-anchor": "middle",
        "font-size": "12",
        fill: "#2b2b2b"
      });
      catTxt.textContent =
        d.voce === "Organizzazioni rispondenti" ? "Rispondenti (di cui)" : d.voce;
      svg.appendChild(catTxt);
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderCampioneEntiAI(campione) {
    const container = document.getElementById("chart-campione-enti-ai");
    if (!container || !Array.isArray(campione)) return;

    const entiAI = campione.find((d) => d.voce === "Enti con iniziative AI");
    if (!entiAI) return;

    const val = Number(entiAI.valore) || 0;
    const width = 760;
    const height = 130;
    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}` });

    const card = svgEl("rect", {
      x: 16,
      y: 14,
      width: width - 32,
      height: height - 28,
      rx: 6,
      fill: "#f4f6f9",
      stroke: "#d1d8e0",
      "stroke-width": "1"
    });
    card.addEventListener("mouseenter", (e) => showTip(e, `${entiAI.voce}: ${val}`));
    card.addEventListener("mousemove", moveTip);
    card.addEventListener("mouseleave", hideTip);
    svg.appendChild(card);

    const accent = svgEl("rect", {
      x: 16,
      y: 14,
      width: 8,
      height: height - 28,
      rx: 3,
      fill: "#007C58"
    });
    svg.appendChild(accent);

    const numTxt = svgEl("text", {
      x: 48,
      y: 76,
      "font-size": "34",
      "font-weight": "700",
      fill: "#007C58"
    });
    numTxt.textContent = `${val}`;
    svg.appendChild(numTxt);

    const titleTxt = svgEl("text", {
      x: 125,
      y: 62,
      "font-size": "15",
      "font-weight": "600",
      fill: "#002677"
    });
    titleTxt.textContent = entiAI.voce;
    svg.appendChild(titleTxt);

    const subTxt = svgEl("text", {
      x: 125,
      y: 84,
      "font-size": "12",
      fill: "#555555"
    });
    subTxt.textContent = "Dato distinto relativo alle amministrazioni con almeno un'iniziativa AI";
    svg.appendChild(subTxt);

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderPieChart(containerId, items, options = {}) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items) || items.length === 0) return;

    const unit = options.unit ?? "";
    const colors = options.colors || ["#007C58", "#002677", "#2b6cb0", "#68a691", "#4a5568", "#718096"];
    const totalVal =
      options.total ??
      (items.reduce((acc, d) => acc + (Number(d.valore) || 0), 0) || 1);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    items.forEach((d, idx) => {
      const val = Number(d.valore) || 0;
      const pct = Math.round((val / totalVal) * 100);
      const item = document.createElement("span");
      item.className = "legend-item";

      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.backgroundColor = colors[idx % colors.length];

      const txt = document.createElement("span");
      txt.textContent = `${d.voce}: ${val}${unit} (${pct}%)`;

      item.appendChild(swatch);
      item.appendChild(txt);
      legend.appendChild(item);
    });

    const width = 760;
    const rowStep = 28;
    const summaryStartY = 72;
    const minHeightForRows = summaryStartY + items.length * rowStep + 24;
    const height = Math.max(270, minHeightForRows);
    const cx = 155;
    const cy = Math.min(135, height / 2);
    const r = 98;
    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}` });

    let startAngle = -Math.PI / 2;

    items.forEach((d, idx) => {
      const val = Number(d.valore) || 0;
      const sliceAngle = (val / totalVal) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;
      const largeArc = sliceAngle > Math.PI ? 1 : 0;

      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);

      const pathData = [
        `M ${cx} ${cy}`,
        `L ${x1} ${y1}`,
        `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
        "Z"
      ].join(" ");

      const pct = Math.round((val / totalVal) * 100);
      const slice = svgEl("path", {
        d: pathData,
        fill: colors[idx % colors.length],
        stroke: "#ffffff",
        "stroke-width": "2"
      });
      slice.addEventListener("mouseenter", (e) =>
        showTip(e, `${d.voce}: ${val}${unit} (${pct}%)`)
      );
      slice.addEventListener("mousemove", moveTip);
      slice.addEventListener("mouseleave", hideTip);
      svg.appendChild(slice);

      if (pct >= 8) {
        const midAngle = startAngle + sliceAngle / 2;
        const lx = cx + r * 0.62 * Math.cos(midAngle);
        const ly = cy + r * 0.62 * Math.sin(midAngle);
        const lbl = svgEl("text", {
          x: lx,
          y: ly + 4,
          "text-anchor": "middle",
          "font-size": "11.5",
          "font-weight": "600",
          fill: "#ffffff"
        });
        lbl.textContent = `${pct}%`;
        svg.appendChild(lbl);
      }

      startAngle = endAngle;
    });

    const summaryTitle = svgEl("text", {
      x: 295,
      y: 44,
      "font-size": "14",
      "font-weight": "700",
      fill: "#002677"
    });
    summaryTitle.textContent = options.summaryTitle || `Totale: ${totalVal}${unit}`;
    svg.appendChild(summaryTitle);

    items.forEach((d, idx) => {
      const val = Number(d.valore) || 0;
      const pct = Math.round((val / totalVal) * 100);
      const rowY = summaryStartY + idx * rowStep;

      svg.appendChild(
        svgEl("rect", {
          x: 295,
          y: rowY - 11,
          width: 13,
          height: 13,
          rx: 3,
          fill: colors[idx % colors.length]
        })
      );

      const rowTxt = svgEl("text", {
        x: 316,
        y: rowY,
        "font-size": "12",
        fill: "#2b2b2b"
      });
      rowTxt.textContent = `${d.voce}: ${val}${unit} (${pct}%)`;
      svg.appendChild(rowTxt);
    });

    container.innerHTML = "";
    container.appendChild(legend);
    container.appendChild(svg);
  }

  function renderCampioneProgettiPie(campione) {
    const container = document.getElementById("chart-campione-progetti");
    if (!container || !Array.isArray(campione)) return;

    const totale = campione.find((d) => d.voce === "Progetti censiti totali");
    const infra = campione.find((d) => d.voce === "Progetti su infrastrutture sociali e sostenibili");
    const altri = campione.find((d) => d.voce === "Progetti in altri ambiti");

    const fette = [infra, altri].filter(Boolean);
    if (fette.length === 0) return;

    const totalVal = totale
      ? Number(totale.valore) || 1
      : fette.reduce((acc, d) => acc + (Number(d.valore) || 0), 0) || 1;

    renderPieChart("chart-campione-progetti", fette, {
      unit: "",
      total: totalVal,
      colors: ["#007C58", "#002677"],
      summaryTitle: `Totale progetti censiti: ${totalVal}`
    });
  }

  function renderAiActStackedChart(containerId, items62, items63) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const rows = [
      {
        codice: "6.2 Rischio inaccettabile",
        items: Array.isArray(items62) ? items62 : []
      },
      {
        codice: "6.3 Alto rischio",
        items: Array.isArray(items63) ? items63 : []
      }
    ].filter((r) => r.items.length > 0);

    if (rows.length === 0) return;

    const palette = [
      "#002677",
      "#007C58",
      "#2b6cb0",
      "#68a691",
      "#4a5568",
      "#3182ce",
      "#2c7a7b",
      "#718096"
    ];

    const allVoci = [];
    rows.forEach((r) => {
      r.items.forEach((d) => {
        if (!allVoci.includes(d.voce)) allVoci.push(d.voce);
      });
    });

    const colorMap = new Map();
    allVoci.forEach((voce, idx) => {
      colorMap.set(voce, palette[idx % palette.length]);
    });

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    allVoci.forEach((voce) => {
      const col = colorMap.get(voce);
      const item = document.createElement("span");
      item.className = "legend-item";

      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.backgroundColor = col;

      const txt = document.createElement("span");
      txt.textContent = voce;

      item.appendChild(swatch);
      item.appendChild(txt);
      legend.appendChild(item);
    });

    const width = 760;
    const rowH = 66;
    const marginTop = 14;
    const marginBottom = 26;
    const marginLeft = calcLeftMargin(rows.map((r) => r.codice), 165, 220);
    const marginRight = 24;
    const barH = 34;
    const plotW = width - marginLeft - marginRight;
    const height = marginTop + marginBottom + rows.length * rowH;

    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}` });

    [0, 25, 50, 75, 100].forEach((tick) => {
      const x = marginLeft + (tick / 100) * plotW;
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
      tickTxt.textContent = `${tick}%`;
      svg.appendChild(tickTxt);
    });

    rows.forEach((row, rIdx) => {
      const y = marginTop + rIdx * rowH;
      const barY = y + (rowH - barH) / 2;

      const lbl = svgEl("text", {
        x: marginLeft - 10,
        y: barY + 21,
        "text-anchor": "end",
        "font-size": "12",
        "font-weight": "600",
        fill: "#2b2b2b"
      });
      lbl.textContent = row.codice;
      svg.appendChild(lbl);

      const rowTotal =
        row.items.reduce((acc, d) => acc + (Number(d.valore) || 0), 0) || 100;
      let curX = marginLeft;

      row.items.forEach((d) => {
        const val = Number(d.valore) || 0;
        const segW = (val / rowTotal) * plotW;
        const col = colorMap.get(d.voce);

        const rect = svgEl("rect", {
          x: curX,
          y: barY,
          width: segW,
          height: barH,
          fill: col,
          stroke: "#ffffff",
          "stroke-width": "1.5"
        });
        rect.addEventListener("mouseenter", (e) =>
          showTip(e, `${row.codice} — ${d.voce}: ${val}%`)
        );
        rect.addEventListener("mousemove", moveTip);
        rect.addEventListener("mouseleave", hideTip);
        svg.appendChild(rect);

        if (segW >= 34) {
          const txt = svgEl("text", {
            x: curX + segW / 2,
            y: barY + 21,
            "text-anchor": "middle",
            "font-size": "11.5",
            "font-weight": "600",
            fill: "#ffffff"
          });
          txt.textContent = `${val}%`;
          svg.appendChild(txt);
        }

        curX += segW;
      });
    });

    container.innerHTML = "";
    container.appendChild(legend);
    container.appendChild(svg);
  }

  function renderWaffleChart(containerId, items, highlightVoce, nota) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items) || items.length === 0) return;

    const target = items.find((d) => d.voce === highlightVoce) || items[0];
    const pct = Math.max(0, Math.min(100, Math.round(Number(target.valore) || 0)));

    const wrapper = document.createElement("div");
    wrapper.className = "waffle-wrapper";

    const grid = document.createElement("div");
    grid.className = "waffle-grid";

    for (let i = 0; i < 100; i++) {
      const cell = document.createElement("div");
      cell.className = `waffle-cell ${i < pct ? "filled" : ""}`;
      cell.addEventListener("mouseenter", (e) =>
        showTip(e, `${target.voce}: ${pct}% (${i < pct ? "Incluso" : "Non incluso"} — 1% per cella)`)
      );
      cell.addEventListener("mousemove", moveTip);
      cell.addEventListener("mouseleave", hideTip);
      grid.appendChild(cell);
    }

    const kpi = document.createElement("div");
    kpi.className = "waffle-kpi";

    const numEl = document.createElement("div");
    numEl.className = "waffle-number";
    numEl.textContent = `${pct}%`;

    const titleEl = document.createElement("div");
    const strongEl = document.createElement("strong");
    strongEl.textContent = target.voce;
    titleEl.appendChild(strongEl);

    const descEl = document.createElement("p");
    descEl.className = "chart-desc";
    descEl.textContent =
      nota || items.map((d) => `${d.voce}: ${d.valore}%`).join(" · ");

    kpi.appendChild(numEl);
    kpi.appendChild(titleEl);
    kpi.appendChild(descEl);

    wrapper.appendChild(grid);
    wrapper.appendChild(kpi);

    container.innerHTML = "";
    container.appendChild(wrapper);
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
      renderCampioneOrganizzazioni(data.metadati_indagine.campione);
      renderCampioneEntiAI(data.metadati_indagine.campione);
      renderCampioneProgettiPie(data.metadati_indagine.campione);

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
      renderStacked100Chart("chart-modello-impatto", g1.modello_impatto_percentuale);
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
      renderWaffleChart(
        "chart-qualita-dati",
        g2.qualita_dati_iso_iec_25012_percentuale,
        "Conformità Totale",
        "Quota con conformità totale allo standard ISO/IEC 25012 rispetto a conformità parziale e non conformità."
      );

      const g3 = data.procurement_e_finanziamenti;
      renderHorizontalBarChart("chart-valori-economici", g3.valori_medi_economici, {
        unit: " mln €",
        fill: "#002677"
      });
      renderStacked100Chart("chart-capex-opex", g3.ripartizione_costi_percentuale);
      renderPieChart("chart-finanziamenti", g3.fonti_finanziamento_percentuale, {
        unit: "%",
        summaryTitle: "Fonti di finanziamento (quote rilevate)"
      });

      const g4 = data.stakeholder_e_competenze;
      renderStacked100Chart("chart-realizzazione", g4.modalita_realizzazione_percentuale);

      const g5 = data.impatto_e_kpi;
      renderWaffleChart(
        "chart-kpi",
        g5.presenza_kpi_impatto_percentuale,
        "Sì",
        "Quota di progetti dotati di KPI formalizzati per misurare l'impatto (78% senza KPI)."
      );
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
      renderAiActStackedChart(
        "chart-ai-act-combinato",
        g6.ai_act_rischio_inaccettabile_percentuale,
        g6.ai_act_alto_rischio_percentuale
      );
    })
    .catch((err) => {
      console.error(err);
      document.querySelectorAll(".chart-container").forEach((box) => {
        box.innerHTML = "<p>Impossibile caricare i dati del grafico. Verifica il percorso del JSON e il server locale.</p>";
      });
    });
});
