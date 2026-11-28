// Statistical transformations, formatting helpers, and offline CSV/JSON Blob exporters.

export const NOK_PER_USD = 10.56;

export function computeIndexSeries(values) {
  if (!values.length) return [];
  const base = values[0];
  if (!base) return values.map(() => 100);
  return values.map((v) => Number(((v / base) * 100).toFixed(1)));
}

export function computeYoYSeries(values) {
  return values.map((v, idx) => (idx === 0 ? 0 : Number((v - values[idx - 1]).toFixed(2))));
}

export function computeCpiAdjustedNok(amount, startYear, endYear, years, cpiAnnual) {
  const sIdx = years.indexOf(startYear);
  const eIdx = years.indexOf(endYear);
  if (sIdx === -1 || eIdx === -1) {
    return { adjusted: amount, cumulativePct: 0, factor: 1 };
  }
  let factor = 1;
  if (eIdx >= sIdx) {
    for (let i = sIdx + 1; i <= eIdx; i++) {
      factor *= 1 + cpiAnnual[i] / 100;
    }
  } else {
    for (let i = eIdx + 1; i <= sIdx; i++) {
      factor /= 1 + cpiAnnual[i] / 100;
    }
  }
  const adjusted = amount * factor;
  const cumulativePct = (factor - 1) * 100;
  return { adjusted, cumulativePct, factor };
}

export function formatStatValue(value, series, mode = 'actual', currency = 'NOK') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (mode === 'index') return value.toFixed(1);
  if (mode === 'yoy') {
    const sign = value > 0 ? '+' : '';
    const suffix = series.unit === '%' ? ' pp' : series.unit === 'NOK' ? ` ${currency}` : ` ${series.unit}`;
    const num = series.currencyConvertible && currency === 'USD' ? value / NOK_PER_USD : value;
    return `${sign}${num.toLocaleString('en-US', { maximumFractionDigits: series.decimals })}${suffix}`;
  }
  if (series.currencyConvertible) {
    const scaled = currency === 'USD' ? value / NOK_PER_USD : value;
    const prefix = currency === 'USD' ? '$' : 'NOK ';
    return `${prefix}${Math.round(scaled).toLocaleString('en-US')}`;
  }
  if (series.unit === '%') return `${value.toFixed(series.decimals)}%`;
  if (series.unit === 'k') return `${value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k`;
  return `${value.toLocaleString('en-US', { minimumFractionDigits: series.decimals, maximumFractionDigits: series.decimals })} ${series.unit}`;
}

function triggerBlobDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(filename, headers, rows) {
  const escapeCell = (cell) => {
    const str = String(cell ?? '');
    return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
  };
  const lines = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))];
  triggerBlobDownload(filename, lines.join('\n') + '\n', 'text/csv;charset=utf-8');
}

export function downloadJson(filename, payload) {
  triggerBlobDownload(filename, JSON.stringify(payload, null, 2) + '\n', 'application/json;charset=utf-8');
}
