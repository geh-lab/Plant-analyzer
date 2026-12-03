import { numeric } from '../../utils/resultData.js';

// Viridis anchors, from low to high. The SVG legend uses the same sRGB interpolation.
const anchors = ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'];
const channels = anchors.map(hex => [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16)));
const missing = ['#edf0f2', '#35414a'];

function contrastingInk(rgb) {
  const [r, g, b] = rgb.map(channel => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? '#000000' : '#ffffff';
}

const palette = anchors.map((colour, i) => [colour, contrastingInk(channels[i])]);

export { palette as heatmapPalette };

export function heatmapScales(columns, rows) {
  return columns.map(({ key }) => {
    let min = Infinity, max = -Infinity;
    for (const row of rows) {
      const value = numeric(row.values?.[key]);
      if (value !== null) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
    return min === Infinity ? null : { min, max };
  });
}

export function heatmapColour(value, scale) {
  value = numeric(value);
  if (value === null || !scale) return missing;
  const { min, max } = scale;
  if (min === max) return palette[2];
  const range = max - min;
  const fraction = Number.isFinite(range)
    ? (value - min) / range
    : (value / 2 - min / 2) / (max / 2 - min / 2);
  const position = Math.max(0, Math.min(1, fraction)) * (palette.length - 1);
  const left = Math.floor(position);
  if (Number.isInteger(position)) return palette[left];
  const rgb = channels[left].map((channel, i) =>
    Math.round(channel + (channels[left + 1][i] - channel) * (position - left))
  );
  const hex = '#' + rgb.map(channel => channel.toString(16).padStart(2, '0')).join('');
  return [hex, contrastingInk(rgb)];
}

export function orientHeatmap(matrix, swapped) {
  const scales = heatmapScales(matrix.columns, matrix.rows);
  const metrics = matrix.columns.map((metric, i) => ({
    label: heatmapText(metric.label), detail: heatmapText(metric.unit), key: metric.key, scale: scales[i]
  }));
  const samples = matrix.rows.map(row => ({
    label: heatmapText(row.name), detail: heatmapText(row.group), values: row.values
  }));
  return {
    columns: swapped ? samples : metrics,
    rows: swapped ? metrics : samples,
    cell(row, column) {
      const sample = swapped ? column : row;
      const metric = swapped ? row : column;
      return { sample, metric, value: numeric(sample.values?.[metric.key]) };
    },
    hasConstant: scales.some(scale => scale && scale.min === scale.max)
  };
}

// Labels can come from imported instrument files. Keep the downloaded SVG valid XML.
export function heatmapText(input) {
  return Array.from(String(input ?? ''), ch => {
    const code = ch.codePointAt(0);
    return code < 32 || (code >= 0xd800 && code <= 0xdfff) || code === 0xfffe || code === 0xffff ? ' ' : ch;
  }).join('');
}

export function wrapHeatmapText(value, maxWidth, measure) {
  const lines = [];
  let line = '';
  for (const word of heatmapText(value).split(/\s+/).filter(Boolean)) {
    const candidate = line ? line + ' ' + word : word;
    if (measure(candidate) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const ch of word) {
      if (line && measure(line + ch) > maxWidth) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}
