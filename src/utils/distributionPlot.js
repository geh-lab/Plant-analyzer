import { numeric, summarize } from './resultData.js';

function quantile(sorted, fraction) {
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position), upper = Math.ceil(position);
  const share = position - lower;
  const a = sorted[lower], b = sorted[upper];
  if (a === b) return a;
  return a < 0 && b > 0 ? a * (1 - share) + b * share : a + (b - a) * share;
}

// Quartiles use linear interpolation at (n − 1) p. Whiskers stop at observed values.
export function tukeySummary(values) {
  const sorted = values.map(v => numeric(v)).filter(v => v !== null).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const q1 = quantile(sorted, .25), median = quantile(sorted, .5), q3 = quantile(sorted, .75);
  const iqr = q3 - q1;
  const fenceLow = q1 - 1.5 * iqr, fenceHigh = q3 + 1.5 * iqr;
  let first = 0, last = sorted.length - 1;
  while (sorted[first] < fenceLow) first++;
  while (sorted[last] > fenceHigh) last--;
  return { q1, median, q3, whiskerLow: sorted[first], whiskerHigh: sorted[last],
    outliers: sorted.slice(0, first).concat(sorted.slice(last + 1)) };
}

export function distributionData(observations, kind, view, lang = 'ko', errorType = 'se', showPoints = false) {
  const rows = [];
  const groups = new Map();
  const grouped = kind === 'box' || view !== 'sample';
  let low = kind === 'bar' ? 0 : Infinity, high = kind === 'bar' ? 0 : -Infinity;
  for (const item of observations) {
    const value = numeric(item.value);
    if (value === null) continue;
    const group = String(item.group || (lang === 'en' ? 'Unassigned' : '미지정'));
    const sample = { name: xmlLabel(item.name), group, value };
    if (grouped) {
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(sample);
    } else {
      rows.push({ name: sample.name, detail: group, count: 1, mean: value, se: null, error:null, min: value, max: value, samples:[sample] });
    }
    if (!grouped || kind === 'box' || showPoints) {
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  }
  for (const [name, samples] of groups) {
    const values = samples.map(s => s.value);
    const stats = summarize(values);
    const box = kind === 'box' ? tukeySummary(values) : null;
    const error = !box && (errorType === 'se' || errorType === 'sd') ? stats[errorType] : null;
    rows.push({ name: xmlLabel(name), detail: 'n = ' + stats.count, ...stats, box, error, samples });
    if (!box) {
      low = Math.min(low, Math.max(-Number.MAX_VALUE, stats.mean - (error ?? 0)));
      high = Math.max(high, Math.min(Number.MAX_VALUE, stats.mean + (error ?? 0)));
    }
  }
  if (grouped) rows.sort((a,b) => a.name.localeCompare(b.name, lang, { numeric: true }));
  if (!rows.length || (low === 0 && high === 0)) return { rows, grouped, low: 0, high: 1 };
  if (low === high) {
    const padding = Math.max(Math.abs(low) * .05, Number.MIN_VALUE);
    low = Math.max(-Number.MAX_VALUE, low - padding);
    high = Math.min(Number.MAX_VALUE, high + padding);
  }
  return { rows, grouped, low, high };
}

// Tick labels share a decimal exponent when magnitudes are large or small.
// Position values and uncertainty separately to avoid overflowing a raw mean ± SD.
export function valueAxis(low, high, rows = []) {
  const largest = Math.max(Math.abs(low), Math.abs(high));
  const power = largest > 0 ? Math.max(-323, Math.min(308, Math.floor(Math.log10(largest)))) : 0;
  const exponent = power >= 5 || power <= -3 ? power : 0;
  const factor = 10 ** exponent;
  let min = low / factor, max = high / factor;
  for (const row of rows) {
    if (row.error == null) continue;
    min = Math.min(min, row.mean / factor - row.error / factor);
    max = Math.max(max, row.mean / factor + row.error / factor);
  }
  // Values separated by less than the display precision still have distinct tooltips.
  if (max - min < 1e-9 * Math.max(Math.abs(min), Math.abs(max)) || max === min) {
    const pad = Math.max(Math.abs(min) * .02, 1e-12);
    min -= pad;
    max += pad;
  }
  const segment = (max - min) / 5;
  const decade = 10 ** Math.floor(Math.log10(segment));
  const step = ([1, 2, 2.5, 5, 10].find(v => v >= segment / decade) || 10) * decade;
  const first = Math.floor(min / step), last = Math.ceil(max / step);
  const start = first * step, span = (last - first) * step;
  const ticks = Array.from({length:last - first + 1}, (_, i) => {
    const n = Number(((first + i) * step).toPrecision(12));
    return { fraction:i / (last - first), label:String(n === 0 ? 0 : n) };
  });
  return { exponent, ticks, fraction:(value, delta = 0) => (value / factor + delta / factor - start) / span };
}

export function xmlLabel(value) {
  return Array.from(String(value ?? ''), c => {
    const n = c.codePointAt(0);
    if ((n < 32 && n !== 9 && n !== 10 && n !== 13) || (n >= 0xd800 && n <= 0xdfff) || n === 0xfffe || n === 0xffff) return ' ';
    return c;
  }).join('');
}

export const chartFont = 'Arial, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

export function makeLineWrapper(lang, fontFamily = chartFont) {
  const ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  const segments = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(lang, { granularity: 'grapheme' }) : null;
  return function wrap(text, width, size, weight = 400) {
    if (ctx) ctx.font = weight + ' ' + size + 'px ' + fontFamily;
    const pixels = value => ctx ? ctx.measureText(value).width : Array.from(value).length * size;
    const lines = [];
    for (const paragraph of xmlLabel(text).split(/\r\n|[\r\n]/)) {
      let line = '';
      for (const token of paragraph.match(/\S+\s*|\s+/gu) || []) {
        const word = token.trimEnd();
        if (line && word && pixels(line + word) > width) {
          lines.push(line);
          line = '';
        }
        if (!word || pixels(word) <= width) {
          line += token;
          continue;
        }
        const chars = segments ? Array.from(segments.segment(token), c => c.segment) : Array.from(token);
        for (const c of chars) {
          if (line && c.trim() && pixels(line + c) > width) {
            lines.push(line);
            line = '';
          }
          line += c;
        }
      }
      lines.push(line);
    }
    return lines;
  };
}
