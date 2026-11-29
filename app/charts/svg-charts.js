// Pure inline SVG chart renderers for NORDATLAS (zero external dependencies).

function escapeXml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderSparklineSvg(values, color = '#1B4F8A') {
  const w = 112;
  const h = 30;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i / Math.max(1, values.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `${pad},${h - pad} ${line} ${w - pad},${h - pad}`;
  const last = pts[pts.length - 1];
  return `<svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <polygon points="${area}" fill="${color}" fill-opacity="0.12"></polygon>
    <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>
    <circle cx="${last[0]}" cy="${last[1]}" r="2.7" fill="${color}"></circle>
  </svg>`;
}

function computeNiceBounds(arr, targetSteps = 4) {
  const lo = Math.min(...arr);
  const hi = Math.max(...arr);
  const anchorZero = lo >= 0 && lo < hi * 0.45;
  const rawMin = anchorZero ? 0 : lo;
  const span = hi - rawMin || Math.abs(hi) || 1;
  const rawStep = span / targetSteps;
  const pow = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / pow;
  const mult = norm <= 1 ? 1 : norm <= 2 ? 2 : (norm <= 2.5 && pow >= 10) ? 2.5 : norm <= 4 ? 4 : norm <= 5 ? 5 : 10;
  const step = mult * pow;
  const min = anchorZero ? 0 : Math.floor(lo / step) * step;
  let max = Math.ceil(hi / step) * step;
  if (max === min) max = min + step;
  const intervals = Math.round((max - min) / step);
  if (intervals < targetSteps) max = min + step * targetSteps;
  return { min, max, step, intervals: Math.round((max - min) / step) };
}

export function renderDualSeriesChartSvg(years, primary, secondary, options = {}) {
  const w = options.width || 680;
  const h = options.height || 236;
  const dualAxis = Boolean(options.dualAxis && secondary);
  const padL = 52;
  const padR = dualAxis ? 58 : 76;
  const padT = 20;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const pVals = primary.values;
  const sVals = secondary ? secondary.values : null;

  const pBounds = dualAxis || !sVals ? computeNiceBounds(pVals, 4) : computeNiceBounds([...pVals, ...sVals], 4);
  const sBounds = dualAxis && sVals ? computeNiceBounds(sVals, pBounds.intervals) : pBounds;

  const xOf = (i) => padL + (i / Math.max(1, years.length - 1)) * plotW;
  const yOf = (v, b) => padT + plotH - ((v - b.min) / (b.max - b.min)) * plotH;

  const pPts = pVals.map((v, i) => [xOf(i), yOf(v, pBounds), v]);
  const sPts = sVals ? sVals.map((v, i) => [xOf(i), yOf(v, sBounds), v]) : null;

  const gridCount = pBounds.intervals;
  let gridHtml = '';
  for (let g = 0; g <= gridCount; g++) {
    const frac = g / gridCount;
    const y = padT + plotH - frac * plotH;
    const lv = pBounds.min + g * pBounds.step;
    const labelL = primary.formatTick ? primary.formatTick(lv) : (Number.isInteger(lv) ? lv.toFixed(0) : lv.toFixed(1));
    gridHtml += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#E6E1D6" stroke-width="1"></line>`;
    gridHtml += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="svg-axis-label">${escapeXml(labelL)}</text>`;
    if (dualAxis && sBounds) {
      const rv = sBounds.min + g * ((sBounds.max - sBounds.min) / gridCount);
      const labelR = secondary.formatTick ? secondary.formatTick(rv) : (Number.isInteger(rv) ? rv.toFixed(0) : rv.toFixed(1));
      gridHtml += `<text x="${w - padR + 8}" y="${(y + 4).toFixed(1)}" text-anchor="start" class="svg-axis-label" fill="${secondary.color}">${escapeXml(labelR)}</text>`;
    }
  }

  // Zero reference line if crossing zero
  let zeroLine = '';
  if (pBounds.min < 0 && pBounds.max > 0) {
    const zy = yOf(0, pBounds);
    zeroLine = `<line x1="${padL}" y1="${zy.toFixed(1)}" x2="${w - padR}" y2="${zy.toFixed(1)}" stroke="#9BA6B2" stroke-width="1.2" stroke-dasharray="3 3"></line>`;
  }

  const pLine = pPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const pBaseY = pBounds.min < 0 && pBounds.max > 0 ? yOf(0, pBounds) : padT + plotH;
  const pArea = `${pPts[0][0].toFixed(1)},${pBaseY.toFixed(1)} ${pLine} ${pPts[pPts.length - 1][0].toFixed(1)},${pBaseY.toFixed(1)}`;
  const sLine = sPts ? sPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ') : '';

  const selIdx = typeof options.selectedIndex === 'number'
    ? Math.max(0, Math.min(years.length - 1, options.selectedIndex))
    : years.length - 1;
  const selX = xOf(selIdx);

  let xLabels = '';
  const step = years.length > 7 ? 2 : 1;
  years.forEach((yr, i) => {
    if (i % step === 0 || i === years.length - 1) {
      const isSel = i === selIdx;
      xLabels += `<text x="${xOf(i).toFixed(1)}" y="${h - 10}" text-anchor="middle" class="svg-axis-label${isSel ? ' is-active' : ''}">${yr}</text>`;
    }
  });

  // Direct end-value callouts (works on both single-axis and dual-axis charts!)
  const pLast = pPts[pPts.length - 1];
  let endLabels = '';
  if (!dualAxis) {
    let pEndY = pLast[1];
    let sEndY = sPts ? sPts[sPts.length - 1][1] : -999;
    if (sPts && Math.abs(pEndY - sEndY) < 18) {
      if (pEndY <= sEndY) {
        pEndY -= 9;
        sEndY += 9;
      } else {
        pEndY += 9;
        sEndY -= 9;
      }
    }
    endLabels += `<text x="${(pLast[0] + 7).toFixed(1)}" y="${(pEndY + 4).toFixed(1)}" class="svg-end-label" fill="${primary.color}">${escapeXml(primary.endLabel || pLast[2])}</text>`;
    if (sPts) {
      const sLast = sPts[sPts.length - 1];
      endLabels += `<text x="${(sLast[0] + 7).toFixed(1)}" y="${(sEndY + 4).toFixed(1)}" class="svg-end-label" fill="${secondary.color}">${escapeXml(secondary.endLabel || sLast[2])}</text>`;
    }
  } else {
    const pTxt = primary.endLabel || String(pLast[2]);
    const pLblY = Math.max(padT + 11, pLast[1] - 9);
    endLabels += `<text x="${(pLast[0] - 8).toFixed(1)}" y="${pLblY.toFixed(1)}" text-anchor="end" class="svg-end-label svg-halo" fill="${primary.color}">${escapeXml(pTxt)}</text>`;
    if (sPts) {
      const sLast = sPts[sPts.length - 1];
      const sPrev = sPts[Math.max(0, sPts.length - 2)];
      const falling = sLast[1] > sPrev[1];
      const sTxt = (secondary.endLabel || String(sLast[2])).replace(' CO2e', '');
      const sLblY = falling
        ? Math.min(padT + plotH - 5, sLast[1] + 16)
        : Math.max(padT + 11, sLast[1] - 9);
      endLabels += `<text x="${(sLast[0] - 8).toFixed(1)}" y="${sLblY.toFixed(1)}" text-anchor="end" class="svg-end-label svg-halo" fill="${secondary.color}">${escapeXml(sTxt)}</text>`;
    }
  }

  let pointsHtml = '';
  pPts.forEach(([x, y], i) => {
    const r = i === selIdx ? 5 : 3.2;
    pointsHtml += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${i === selIdx ? '#FFFFFF' : primary.color}" stroke="${primary.color}" stroke-width="${i === selIdx ? 2.6 : 1.2}" data-year-index="${i}" class="chart-hit-dot"></circle>`;
  });
  if (sPts) {
    sPts.forEach(([x, y], i) => {
      const r = i === selIdx ? 4.8 : 3;
      pointsHtml += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${i === selIdx ? '#FFFFFF' : secondary.color}" stroke="${secondary.color}" stroke-width="${i === selIdx ? 2.4 : 1.2}" data-year-index="${i}" class="chart-hit-dot"></circle>`;
    });
  }

  // Clickable vertical columns for effortless year selection
  const colW = plotW / Math.max(1, years.length);
  let hitZones = '';
  years.forEach((yr, i) => {
    const cx = xOf(i);
    hitZones += `<rect x="${(cx - colW / 2).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${plotH}" fill="transparent" class="chart-hit-zone" data-year-index="${i}"><title>${yr}</title></rect>`;
  });

  return `<svg class="main-chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(options.ariaLabel || primary.label)}">
    ${gridHtml}
    ${zeroLine}
    <line x1="${selX.toFixed(1)}" y1="${padT}" x2="${selX.toFixed(1)}" y2="${padT + plotH}" stroke="#0F1E2E" stroke-opacity="0.25" stroke-width="1.2" stroke-dasharray="3 3"></line>
    <polygon points="${pArea}" fill="${primary.color}" fill-opacity="0.10"></polygon>
    <polyline points="${pLine}" fill="none" stroke="${primary.color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${sLine ? `<polyline points="${sLine}" fill="none" stroke="${secondary.color}" stroke-width="2.4" stroke-dasharray="7 4" stroke-linecap="round" stroke-linejoin="round"></polyline>` : ''}
    ${pointsHtml}
    ${endLabels}
    ${xLabels}
    ${hitZones}
  </svg>`;
}

export function renderDivergingBarChartSvg(years, values, options = {}) {
  const w = options.width || 680;
  const h = options.height || 268;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxAbs = Math.max(...values.map((v) => Math.abs(v)), 0.1) * 1.18;
  const zeroY = padT + plotH / 2;
  const barSlot = plotW / Math.max(1, years.length);
  const barW = Math.min(34, barSlot * 0.62);

  let bars = '';
  years.forEach((yr, i) => {
    const v = values[i];
    const cx = padL + barSlot * i + barSlot / 2;
    const barH = (Math.abs(v) / maxAbs) * (plotH / 2);
    const y = v >= 0 ? zeroY - barH : zeroY;
    const fill = v >= 0 ? '#0E7C6B' : '#B83B2A';
    const isSel = i === options.selectedIndex;
    const lblY = v >= 0 ? y - 5 : y + barH + 12;
    bars += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, barH).toFixed(1)}" rx="3" fill="${fill}" fill-opacity="${isSel ? '1' : '0.82'}" stroke="${isSel ? '#0F1E2E' : 'none'}" stroke-width="1.8" data-year-index="${i}" class="chart-hit-dot"></rect>`;
    bars += `<text x="${cx.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="middle" class="svg-bar-val">${v > 0 ? '+' : ''}${v.toFixed(1)}</text>`;
    bars += `<text x="${cx.toFixed(1)}" y="${h - 10}" text-anchor="middle" class="svg-axis-label${isSel ? ' is-active' : ''}">${yr}</text>`;
  });

  return `<svg class="main-chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Year-over-year change bar chart">
    <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="#E6E1D6"></line>
    <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#E6E1D6"></line>
    <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${w - padR}" y2="${zeroY.toFixed(1)}" stroke="#4A5B6C" stroke-width="1.3"></line>
    <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" class="svg-axis-label">+${maxAbs.toFixed(1)}</text>
    <text x="${padL - 8}" y="${(zeroY + 4).toFixed(1)}" text-anchor="end" class="svg-axis-label">0</text>
    <text x="${padL - 8}" y="${padT + plotH + 4}" text-anchor="end" class="svg-axis-label">-${maxAbs.toFixed(1)}</text>
    ${bars}
  </svg>`;
}

export function renderStackedMixBarSvg(segments) {
  const w = 420;
  const h = 28;
  let x = 0;
  const rects = segments.map((seg) => {
    const segW = Math.max(seg.share > 0 ? 4 : 0, (seg.share / 100) * w);
    const out = `<rect x="${x.toFixed(1)}" y="2" width="${segW.toFixed(1)}" height="24" fill="${seg.color}"><title>${escapeXml(seg.label)}: ${seg.twh} TWh (${seg.share}%)</title></rect>`;
    x += segW;
    return out;
  }).join('');
  return `<svg class="mix-bar-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Norway 2025 electricity generation mix">
    <clipPath id="mix-clip"><rect x="0" y="2" width="${w}" height="24" rx="5"></rect></clipPath>
    <g clip-path="url(#mix-clip)">${rects}</g>
  </svg>`;
}

export function renderPopulationPyramidSvg(brackets) {
  const w = 360;
  const h = 144;
  const center = w / 2;
  const labelW = 48;
  const maxBarW = center - labelW / 2 - 36;
  const maxPct = 15;
  const rowH = 19;
  const topY = 20;

  let rows = '';
  brackets.forEach((b, i) => {
    const y = topY + i * rowH;
    const mW = (b.malePct / maxPct) * maxBarW;
    const fW = (b.femalePct / maxPct) * maxBarW;
    const leftEdge = center - labelW / 2;
    const rightEdge = center + labelW / 2;
    rows += `<rect x="${(leftEdge - mW).toFixed(1)}" y="${y}" width="${mW.toFixed(1)}" height="13" rx="2.5" fill="#1B4F8A"></rect>`;
    rows += `<text x="${(leftEdge - mW - 4).toFixed(1)}" y="${y + 10}" text-anchor="end" class="svg-pyr-val">${b.malePct.toFixed(1)}%</text>`;
    rows += `<text x="${center}" y="${y + 10}" text-anchor="middle" class="svg-pyr-age">${escapeXml(b.label)}</text>`;
    rows += `<rect x="${rightEdge.toFixed(1)}" y="${y}" width="${fW.toFixed(1)}" height="13" rx="2.5" fill="#0E7C6B"></rect>`;
    rows += `<text x="${(rightEdge + fW + 4).toFixed(1)}" y="${y + 10}" text-anchor="start" class="svg-pyr-val">${b.femalePct.toFixed(1)}%</text>`;
  });

  return `<svg class="pyramid-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Norway 2025-2026 population age pyramid">
    <text x="${center - labelW / 2 - 4}" y="12" text-anchor="end" class="svg-pyr-head" fill="#1B4F8A">Male 50.4%</text>
    <text x="${center}" y="12" text-anchor="middle" class="svg-pyr-head" fill="#4A5B6C">Age</text>
    <text x="${center + labelW / 2 + 4}" y="12" text-anchor="start" class="svg-pyr-head" fill="#0E7C6B">Female 49.6%</text>
    ${rows}
  </svg>`;
}

export function renderCountyCartogramSvg(counties, metricKey, selectedCode, visibleCodes) {
  const tileW = 74;
  const tileH = 34;
  const gap = 4;
  const padX = 10;
  const padY = 8;
  const cols = 4;
  const rows = 8;
  const w = padX * 2 + cols * tileW + (cols - 1) * gap;
  const h = padY * 2 + rows * tileH + (rows - 1) * gap + 16;

  const palette = ['#E4EDF6', '#B9D2EA', '#74A3D2', '#2E6DA8', '#153E6B'];
  const vals = counties.map((c) => c[metricKey]).sort((a, b) => a - b);

  const colorFor = (v) => {
    const rank = vals.findIndex((x) => x >= v);
    const idx = Math.min(palette.length - 1, Math.floor((rank / Math.max(1, vals.length)) * palette.length));
    return { bg: palette[idx], darkText: idx < 3 };
  };

  const formatTileVal = (c) => {
    if (metricKey === 'population') return `${Math.round(c.population / 1000)}k`;
    if (metricKey === 'density') return c.density >= 100 ? Math.round(c.density) : c.density.toFixed(1);
    if (metricKey === 'areaKm2') return `${(c.areaKm2 / 1000).toFixed(1)}k`;
    return `${c.sharePct.toFixed(1)}%`;
  };

  let tiles = '';
  counties.forEach((c) => {
    const x = padX + (c.col - 1) * (tileW + gap);
    const y = padY + c.row * (tileH + gap);
    const isSel = c.code === selectedCode;
    const isDim = visibleCodes && !visibleCodes.has(c.code);
    const { bg, darkText } = colorFor(c[metricKey]);
    const fg = darkText ? '#0F1E2E' : '#FFFFFF';
    const subFg = darkText ? '#314559' : '#D9E8F7';
    tiles += `<g class="carto-tile${isSel ? ' is-selected' : ''}${isDim ? ' is-dim' : ''}" data-county-code="${c.code}" role="button" tabindex="0" aria-label="${escapeXml(c.name)}">
      <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="5.5" fill="${bg}" stroke="${isSel ? '#C85A28' : '#C9C2B4'}" stroke-width="${isSel ? 2.6 : 1}"></rect>
      <text x="${x + tileW / 2}" y="${y + 15}" text-anchor="middle" class="svg-tile-abbr" fill="${fg}">${escapeXml(c.abbr)}</text>
      <text x="${x + tileW / 2}" y="${y + 28}" text-anchor="middle" class="svg-tile-val" fill="${subFg}">${escapeXml(formatTileVal(c))}</text>
      <title>${escapeXml(c.name)} (${c.code}) — Pop: ${c.population.toLocaleString('en-US')}</title>
    </g>`;
  });

  const legendY = h - 7;
  let legend = `<text x="${padX}" y="${legendY}" class="svg-axis-label">Low</text>`;
  palette.forEach((p, idx) => {
    legend += `<rect x="${padX + 26 + idx * 23}" y="${legendY - 9}" width="19" height="9" rx="2" fill="${p}" stroke="#C9C2B4" stroke-width="0.6"></rect>`;
  });
  legend += `<text x="${padX + 26 + palette.length * 23 + 6}" y="${legendY}" class="svg-axis-label">High (quintiles)</text>`;

  const northMark = `<g transform="translate(${padX + 4}, ${padY + 4})" aria-hidden="true">
    <text x="0" y="13" class="svg-north-title">NORWAY</text>
    <text x="0" y="26" class="svg-north-sub">15 Fylker (2024+)</text>
    <text x="0" y="38" class="svg-north-sub">Click tile to inspect</text>
  </g>`;

  return `<svg class="cartogram-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Interactive 15-county cartogram of Norway">
    ${northMark}
    ${tiles}
    ${legend}
  </svg>`;
}
