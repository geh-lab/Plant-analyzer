import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { displayNumber } from '@/utils/resultData';
import { chartFont } from '@/utils/distributionPlot';
import { heatmapColour, heatmapPalette, heatmapText, orientHeatmap, wrapHeatmapText } from './heatmapData.js';
import './heatmap.css';

const ink = '#17242f';
const muted = '#465865';
const lineHeight = 16;
const detailHeight = 14;

function makeLayout(grid, fontFamily, available, title, axisTitle, legendTitle) {
  const ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  function measure(text, size = 12, weight = 400) {
    if (!ctx) return Array.from(text).length * size;
    ctx.font = weight + ' ' + size + 'px ' + fontFamily;
    return ctx.measureText(text).width;
  }
  const wrap = (text, width, size, weight) => wrapHeatmapText(text, width, s => measure(s, size, weight));
  const compact = available < 560;
  const pad = compact ? 12 : 22;
  const widthLimit = compact ? 115 : 175;
  const rowLabelWidth = grid.rows.reduce((width, r) => Math.max(width, Math.min(widthLimit,
    Math.ceil(Math.max(measure(r.label, 12, 600), measure(r.detail, 11))) + 12)), 62);
  const rowAxisWidth = Math.max(rowLabelWidth, Math.min(widthLimit, Math.ceil(measure(axisTitle, 12, 600)) + 12));
  const matrixX = pad + rowAxisWidth;
  let minCellWidth = 56;
  for (const row of grid.rows) for (const column of grid.columns) {
    const { value } = grid.cell(row, column);
    if (value !== null) minCellWidth = Math.max(minCellWidth, Math.ceil(measure(displayNumber(value), 12, 500)) + 12);
  }
  const fitWidth = Math.floor((available - matrixX - pad) / grid.columns.length);
  const cellWidth = Math.max(minCellWidth, Math.min(128, fitWidth));
  const matrixWidth = cellWidth * grid.columns.length;
  const width = Math.max(Math.min(available, 320), matrixX + matrixWidth + pad);

  function labels(item, space) {
    const names = wrap(item.label, space, 12, 600);
    const details = item.detail ? wrap(item.detail, space, 11, 400) : [];
    return { names, details, textHeight: names.length * lineHeight + details.length * detailHeight };
  }
  // Keep the heading and scale visible at the left edge even when the matrix scrolls horizontally.
  const visibleWidth = Math.min(width, available);
  const titleLines = wrap(title, visibleWidth - 2 * pad, 18, 600);
  const titleY = pad + 15;
  const legendLines = wrap(legendTitle, visibleWidth - 2 * pad, 12, 500);
  const legendY = titleY + (titleLines.length - 1) * 23 + 24;
  const barY = legendY + (legendLines.length - 1) * 16 + 8;
  const axisY = barY + 41;
  const columns = grid.columns.map((c, i) => ({item:c, ...labels(c, cellWidth - 10), x:matrixX + i * cellWidth}));
  const axisLines = wrap(axisTitle, rowAxisWidth - 8, 12, 600);
  const topHeight = columns.reduce((h, col) => Math.max(h, col.textHeight), axisLines.length * lineHeight);
  const matrixY = axisY + topHeight + 5;
  let y = matrixY;
  const rows = grid.rows.map(row => {
    const label = labels(row, rowAxisWidth - 10);
    const height = Math.max(32, label.textHeight + 8);
    const band = {item:row, ...label, y, height};
    y += height;
    return band;
  });
  return {
    width, height: y + pad, pad, columns, rows, titleY, titleLines, legendLines, legendY, barY,
    matrixX, matrixY, matrixWidth, matrixHeight:y - matrixY, cellWidth, axisLines
  };
}

function Lines({ lines, x, y, step, ...props }) {
  if (!lines.length) return null;
  return <text x={x} y={y} {...props}>{lines.map((line, i) =>
    <tspan key={i} x={x} dy={i ? step : 0}>{line}</tspan>
  )}</text>;
}

function HeaderLabel({ label, x, y, anchor }) {
  const { names, details, item } = label;
  return <g textAnchor={anchor}>
    <title>{[item.label, item.detail].filter(Boolean).join(' · ')}</title>
    <Lines lines={names} x={x} y={y} step={lineHeight} fontSize={12} fontWeight={600}/>
    <Lines lines={details} x={x} y={y + names.length * lineHeight} step={detailHeight} fontSize={11} fill={muted}/>
  </g>;
}

function DataTable({ grid, axisTitle, context, unavailable, en }) {
  return <details className="heatmap-data">
    <summary>{en ? 'Heatmap data table' : '히트맵 원자료 표'}</summary>
    <div className="heatmap-table-scroll" tabIndex={0} role="region" aria-label={context}>
      <table>
        <caption className="heatmap-sr-only">{context}</caption>
        <thead><tr><th scope="col">{axisTitle}</th>{grid.columns.map((col, i) =>
          <th scope="col" key={i}>{col.label}{col.detail && <small>{col.detail}</small>}</th>
        )}</tr></thead>
        <tbody>{grid.rows.map((row, i) => <tr key={i}>
          <th scope="row">{row.label}{row.detail && <small>{row.detail}</small>}</th>
          {grid.columns.map((col, j) => {
            const { value } = grid.cell(row, col);
            return <td key={j}>{value === null ? unavailable : String(value)}</td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export default function HeatmapPlot({ matrix, lang = 'ko', assayTitle, svgRef, swapped = false, fontFamily = chartFont, showValues = true }) {
  const en = lang === 'en';
  const host = useRef(null);
  const id = useId().replace(/[^\w-]/g, '');
  const [available, setAvailable] = useState(680);
  const [inspection, setInspection] = useState(null);
  const grid = useMemo(() => matrix ? orientHeatmap(matrix, swapped) : null, [matrix, swapped]);
  const populated = Boolean(grid?.rows.length && grid.columns.length);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    function resize() {
      if (el.clientWidth > 0) setAvailable(Math.max(210, Math.floor(el.clientWidth)));
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [populated]);
  const title = en ? 'Sample heatmap' : '시료 히트맵';
  const context = [heatmapText(assayTitle), title].filter(Boolean).join(' · ');
  const unavailable = en ? 'Missing' : '결측';
  const axisTitle = swapped ? (en ? 'Metric / unit' : '지표 / 단위') : (en ? 'Sample / treatment' : '시료 / 처리구');
  const scaleLabel = en ? 'Min–max scale within each metric' : '지표별 최솟값–최댓값 척도';
  const legendTitle = grid?.hasConstant ? scaleLabel + (en ? ' · constant = 0.5' : ' · 동일값 = 0.5') : scaleLabel;
  const description = en ? 'Each metric is scaled across samples from 0 (minimum) to 1 (maximum). A constant metric uses 0.5. The data table gives values in the original units.'
    : '각 지표에서 시료 간 최솟값은 0, 최댓값은 1로 표시합니다. 모든 값이 같으면 0.5 색상을 사용합니다. 원자료 표에서 원래 단위의 값을 확인할 수 있습니다.';
  const layout = useMemo(() => populated && makeLayout(grid, fontFamily, available, context, axisTitle, legendTitle),
    [populated, grid, fontFamily, available, context, axisTitle, legendTitle]);
  if (!layout) return <p className="heatmap-empty" role="status">{en ? 'Add samples and at least one metric to display a heatmap.' : '시료와 비교 지표가 있으면 히트맵이 표시됩니다.'}</p>;
  const { width, height, pad, columns, rows, cellWidth, matrixX, matrixY, matrixWidth, matrixHeight, barY } = layout;
  const missingId = 'heat-missing-' + id;
  const gradientId = 'heat-scale-' + id;
  const scaleWidth = Math.min(146, Math.max(92, available - 133));
  const markerX = pad + scaleWidth + 23;
  const inspect = event => {
    const cell = event.target.closest?.('[data-heat-cell]');
    setInspection(cell ? { grid, row:Number(cell.dataset.row), column:Number(cell.dataset.col) } : null);
  };
  const selected = inspection?.grid === grid && inspection.row < rows.length && inspection.column < columns.length
    ? grid.cell(rows[inspection.row].item, columns[inspection.column].item) : null;
  function cellText({ sample, metric, value }) {
    return [sample.label, sample.detail, metric.label, value === null ? unavailable : String(value) + (metric.detail ? ' ' + metric.detail : '')].filter(Boolean).join(' · ');
  }
  return <figure className="heatmap-figure" ref={host}>
    <div className="heatmap-scroll" role="region" tabIndex={0} aria-label={context}>
      <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        lang={lang} fontFamily={fontFamily} fontSize={12} fill={ink} role="img" aria-labelledby={id + '-title'} aria-describedby={id + '-desc'}
        onClick={inspect}>
        <title id={id + '-title'}>{context}</title><desc id={id + '-desc'}>{description}</desc>
        <defs>
          <linearGradient id={gradientId} colorInterpolation="sRGB">
            {heatmapPalette.map(([fill], i) => <stop key={fill} offset={i / (heatmapPalette.length - 1)} stopColor={fill}/>)}
          </linearGradient>
          <pattern id={missingId} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#edf0f2"/>
            <path d="M-1 1l2-2M0 6l6-6M5 7l2-2" fill="none" stroke="#b7c1c8" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width={width} height={height} fill="#ffffff"/>
        <Lines lines={layout.titleLines} x={pad} y={layout.titleY} step={23} fontSize={18} fontWeight={600}/>
        <Lines lines={layout.legendLines} x={pad} y={layout.legendY} step={16} fill={muted} fontSize={12} fontWeight={500}/>
        <rect x={pad} y={barY} width={scaleWidth} height={8} fill={'url(#' + gradientId + ')'}/>
        {[0, 0.5, 1].map((tick, i) => {
          const x = pad + tick * scaleWidth;
          return <g key={tick} fill={muted}><path d={`M${x} ${barY + 8}v3`} stroke={muted}/>
            <text x={x} y={barY + 23} textAnchor={['start', 'middle', 'end'][i]} fontSize={11}>{tick}</text></g>;
        })}
        <rect x={markerX} y={barY - 2} width={13} height={13} fill={'url(#' + missingId + ')'} stroke="#abb7bf" strokeWidth={0.7}/>
        <text x={markerX + 19} y={barY + 9} fill={muted} fontSize={11}>{unavailable}</text>
        <Lines lines={layout.axisLines} x={matrixX - 9} y={matrixY - layout.axisLines.length * lineHeight + 5}
          step={lineHeight} textAnchor="end" fontSize={12} fontWeight={600} fill={muted}/>
        {columns.map((c, i) => <HeaderLabel key={i} label={c} x={c.x + cellWidth / 2} y={matrixY - c.textHeight + 5} anchor="middle"/>)}
        {rows.map((r, i) => <g key={i}>
          <HeaderLabel label={r} x={matrixX - 9} y={r.y + (r.height - r.textHeight) / 2 + 12} anchor="end"/>
          {columns.map((c, j) => {
            const cell = grid.cell(r.item, c.item);
            const [colour, textColour] = heatmapColour(cell.value, cell.metric.scale);
            const fill = cell.value === null ? 'url(#' + missingId + ')' : colour;
            return <g key={j} data-heat-cell="" data-row={i} data-col={j}>
              <title>{cellText(cell)}</title>
              <rect x={c.x} y={r.y} width={cellWidth} height={r.height} fill={fill} stroke="white" strokeWidth={0.9}/>
              {showValues && <text x={c.x + cellWidth / 2} y={r.y + r.height / 2 + 4} textAnchor="middle"
                fontSize={12} fontWeight={500} fill={textColour}>{displayNumber(cell.value)}</text>}
            </g>;
          })}
        </g>)}
        <rect x={matrixX} y={matrixY} width={matrixWidth} height={matrixHeight} fill="none" stroke="#aeb8bd" strokeWidth={0.65} pointerEvents="none"/>
      </svg>
    </div>
    {selected && <output className="heatmap-inspection">{cellText(selected)}</output>}
    <figcaption>{description}</figcaption>
    <DataTable grid={grid} axisTitle={axisTitle} context={context} unavailable={unavailable} en={en}/>
  </figure>;
}
