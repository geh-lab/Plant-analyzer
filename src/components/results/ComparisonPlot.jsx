import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SegmentedControl } from 'glisse';
import { ChartNoAxesCombined, Download } from 'lucide-react';
import StudioSelect from '@/components/StudioSelect';
import { displayNumber as fmt, downloadCsv, numeric, summarize } from '@/utils/resultData';
import { chartFont } from '@/utils/distributionPlot';
import DistributionPlot from './DistributionPlot';
import HeatmapPlot from './HeatmapPlot';
import FigureSettings from './FigureSettings';
import { downloadPlot } from './exportPlot';
import ResultActions from './ResultActions';
import { useSegmentScroll } from './useSegmentScroll';

const types = [
  { id: 'bar', names: ['막대그래프', 'Bar chart'], short: ['막대', 'Bar'] },
  { id: 'point', names: ['점그래프', 'Dot plot'], short: ['점', 'Dot'] },
  { id: 'box', names: ['박스플롯', 'Box plot'], short: ['박스', 'Box'] },
  { id: 'heatmap', names: ['히트맵', 'Heatmap'], short: ['히트맵', 'Heat map'] }
];

// These diagrammatic marks identify the chart type; measured data is plotted below.
function ChartKindPreview({ kind }) {
  return <svg className="ra-chart-preview" viewBox="0 0 54 34" aria-hidden="true" focusable="false" fill="currentColor">
    {kind === 'bar' && <>
      <path d="M5 2v30" stroke="currentColor" opacity=".4"/>
      {[25,38,17].map((width,i)=><rect key={width} x="6" y={4+i*10} width={width} height="6" rx="1.5"/>)}
    </>}
    {kind === 'point' && [18,37,24].map((x,i)=><g key={x} transform={'translate('+x+' '+(6+i*11)+')'}>
      <path d="M-10 0h20M-10-2v4m20-4v4" stroke="currentColor" fill="none"/><circle r="3.5"/>
    </g>)}
    {kind === 'box' && [[5,13,22,31,43],[12,23,30,36,49]].map(([min,q1,median,q3,max],i)=><g key={min} transform={'translate(0 '+(9+i*16)+')'} stroke="currentColor">
      <path d={`M${min} -3v6m0-3H${q1}M${q3} 0H${max}m0-3v6`} fill="none"/>
      <rect x={q1} y="-5" width={q3-q1} height="10" fillOpacity=".25"/><path d={`M${median} -5v10`} strokeWidth="2"/>
    </g>)}
    {kind === 'heatmap' && [.24,.55,.88,.43,.7,.35,.55,1,.47,.84,.22,.58].map((opacity,i)=><rect key={i}
      x={3+i%4*12} y={2+Math.floor(i/4)*10.5} width="10" height="8.5" rx="1.2" opacity={opacity}/>)}
  </svg>;
}

export default function ComparisonPlot({ observations, matrix, unit, lang, metric, fileName, matrixFileName, assayTitle, metricControl, filters, onPreview, previewing }) {
  const en = lang === 'en';
  const t = (ko, eng) => en ? eng : ko;
  const [params, setParams] = useSearchParams();
  const chart = types.find(type => type.id === params.get('chart'))?.id || 'bar';
  const heatmap = chart === 'heatmap';
  const view = params.get('view') === 'sample' ? 'sample' : 'group';
  const font = params.get('font') === 'times' ? 'times' : 'arial';
  const fontFamily = font === 'times' ? '"Times New Roman", "AppleMyungjo", "Batang", serif' : chartFont;
  const errorType = ['none', 'sd'].includes(params.get('error')) ? params.get('error') : 'se';
  const swapped = params.get('axes') === 'swapped';
  const showValues = params.get('values') !== 'off';
  const showPoints = params.get('points') === '1';
  const [hiddenColumns, setHiddenColumns] = useState(() => new Set());
  const plotColumns = matrix.columns.filter(c => !hiddenColumns.has(c.variableId ?? c.key));
  const plotMatrix = { ...matrix, columns: plotColumns };
  const scrollHandlers = useSegmentScroll();
  const svgRef = useRef(null);
  const groups = new Map();
  const valid = [];
  for (const reading of observations) {
    const value = numeric(reading.value);
    if (value === null) continue;
    valid.push(value);
    if (!groups.has(reading.group)) groups.set(reading.group, []);
    groups.get(reading.group).push(value);
  }
  const byGroup = Array.from(groups, ([name, values]) => ({ name, ...summarize(values) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang, { numeric: true }));
  const stats = summarize(valid);
  const cellCount = matrix.rows.length * plotColumns.length;
  const filled = matrix.rows.reduce((sum, row) =>
    sum + plotColumns.filter(c => numeric(row.values[c.key]) !== null).length, 0);
  const showChart = heatmap ? cellCount > 0 : valid.length > 0;

  const kpis = heatmap ? [
    [t('시료 행', 'Sample rows'), matrix.rows.length], [t('비교 항목', 'Variables'), plotColumns.length],
    [t('유효 측정값', 'Valid readings'), filled], [t('결측값', 'Missing values'), cellCount - filled]
  ] : [
    [t('유효 측정값', 'Valid readings'), stats.count], [t('처리구', 'Groups'), groups.size],
    [t('전체 평균', 'Overall mean'), fmt(stats.mean)], [t('전체 표준편차', 'Overall SD'), fmt(stats.sd)]
  ];
  function changeOption(key, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true, preventScrollReset: true });
  }
  function changeColumn(id, checked) {
    setHiddenColumns(previous => {
      const next = new Set(previous);
      if (checked) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function exportCsv() {
    if (heatmap) {
      downloadCsv(matrixFileName + '-heatmap', [
        ['Sample', 'Group', ...plotColumns.map(c => c.label + (c.unit ? ' (' + c.unit + ')' : ''))],
        ...matrix.rows.map(row => [row.name, row.group, ...plotColumns.map(c => numeric(row.values[c.key]))])
      ]);
    } else {
      downloadCsv(fileName + '-groups', [
        ['Treatment', 'Metric', 'Unit', 'Valid n', 'Mean', 'Sample SD', 'SE', 'Sample variance', 'CV (%)', 'Min', 'Max'],
        ...byGroup.map(r => [r.name, metric, unit, r.count, r.mean, r.sd, r.se, r.variance, r.cv, r.min, r.max])
      ]);
    }
  }
  const exportName = heatmap ? matrixFileName + '-heatmap' : [fileName, chart, chart === 'box' ? 'group' : view].join('-');
  const exports = [
    {label:t('그래프 저장 (SVG)', 'Download plot (SVG)'), onSelect:() => downloadPlot(svgRef.current, exportName), icon:<Download size={16}/>},
    {label:heatmap ? t('히트맵 데이터 CSV', 'Heatmap data CSV') : t('처리구 통계 CSV', 'Group statistics CSV'), onSelect:exportCsv, icon:<Download size={16}/>}
  ];
  return <div className="ra-comparison">
    <SegmentedControl className="ra-segments ra-chart-segments" size="lg" lang={lang} aria-label={t('그래프 종류', 'Chart type')}
      value={chart} onValueChange={id => changeOption('chart', id)} {...scrollHandlers}
      items={types.map(({ id, names, short }) => ({
        value: id,
        label: <span className="ra-chart-label">
          <ChartKindPreview kind={id}/>
          <span className="ra-chart-name">{t(...names)}</span>
          <span className="ra-chart-short" aria-hidden="true">{t(...short)}</span>
        </span>
      }))}/>
    {previewing && <p className="ra-preview-note">{t('예시 데이터로 보고 있습니다.', 'Showing example data.')} <button onClick={onPreview} type="button">{t('내 데이터로 돌아가기', 'Return to my data')}</button></p>}
    <FigureSettings lang={lang} heatmap={heatmap} grouped={chart === 'box' || view === 'group'}
      errorApplicable={!heatmap && chart !== 'box' && view === 'group'} font={font} errorType={errorType}
      swapped={swapped} showValues={showValues} showPoints={showPoints} columns={matrix.columns}
      hiddenColumns={hiddenColumns} onColumnChange={changeColumn} onChange={changeOption}>
      {!heatmap && metricControl}
      {filters}
      {(chart === 'point' || chart === 'bar') && <label className="ra-label">{t('표시 단위', 'Display by')}
        <StudioSelect value={view} onValueChange={value => changeOption('view', value)} aria-label={t('표시 단위', 'Display by')} options={[
          { value: 'group', label: t('처리구 평균', 'Group means') }, { value: 'sample', label: t('개별 시료', 'Individual samples') }
        ]}/>
      </label>}
    </FigureSettings>
    {!heatmap && observations.length > valid.length && <p className="ra-warning">{t('계산값이 없어 제외한 측정 수', 'Readings excluded for unavailable values')} · {observations.length - valid.length}</p>}
    {showChart ? <>
      <ResultActions label={t('그래프 작업', 'Chart actions')} items={exports}>{menu => <>
      <div key={chart} className="ra-chart-stage">{heatmap ?
        <HeatmapPlot matrix={plotMatrix} lang={lang} assayTitle={assayTitle} svgRef={svgRef}
          fontFamily={fontFamily} swapped={swapped} showValues={showValues}/> :
        <DistributionPlot kind={chart} view={view} observations={observations} metric={metric} unit={unit} lang={lang}
          assayTitle={assayTitle} svgRef={svgRef} fontFamily={fontFamily} swapped={swapped} errorType={errorType} showPoints={showPoints}/>}</div>
      <div className="ra-actions ra-chart-downloads">
        {exports.map(item => <button key={item.label} type="button" className="ra-action" onClick={item.onSelect}>{item.icon}{item.label}</button>)}
        {menu}
      </div>
      </>}</ResultActions>
      {!heatmap && <details className="ra-details"><summary>{t('처리구별 통계표', 'Group statistics table')}</summary><div className="ra-scroll">
        <table><thead><tr>{[t('처리구', 'Treatment'), 'n', t('평균', 'Mean'), 'SD', 'SE', 'CV (%)', t('최솟값', 'Minimum'), t('최댓값', 'Maximum')].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{byGroup.map(r => <tr key={r.name}><th scope="row">{r.name}</th>{[r.count, r.mean, r.sd, r.se, r.cv, r.min, r.max].map((v, i) => <td key={i}>{fmt(v)}</td>)}</tr>)}</tbody></table>
      </div></details>}
    </> : <div className="ra-empty ra-chart-empty"><ChartNoAxesCombined size={28} aria-hidden="true"/>
      <p>{heatmap && matrix.columns.length > 0 && !plotColumns.length
        ? t('표시할 지표를 하나 이상 선택하세요.', 'Select at least one variable to plot.')
        : t('이 조건에서 표시할 측정값이 없습니다. 데이터를 입력하거나 비교 조건을 확인하세요.', 'No readings for this selection. Enter measurements or check your filters.')}</p>
      {onPreview && !previewing && !(heatmap && matrix.columns.length && !plotColumns.length) &&
        <button type="button" className="ra-action" onClick={onPreview}>{t('예시 데이터로 보기', 'Preview with example data')}</button>}
    </div>}
    <dl className="ra-figure-summary" aria-label={t('데이터 요약', 'Data summary')}>
      {kpis.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  </div>;
}
