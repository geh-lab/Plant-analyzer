import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { chartFont, distributionData, makeLineWrapper, valueAxis, xmlLabel } from '@/utils/distributionPlot';
import './chartCanvas.css';

const ink = '#1c2925', muted = '#475650', grid = '#d8e0dc', accent = '#245d52';
const exact = value => value == null ? '—' : String(value);

function Lines({ lines, x, y, size = 12, leading = 16, anchor = 'start', weight = 400, fill = ink }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={fill}>
    {lines.map((line, i) => <tspan key={i} x={x} dy={i ? leading : 0}>{line}</tspan>)}
  </text>;
}

function AxisLabel({ lines, x, y, rotated = false }) {
  return <g transform={`translate(${x} ${y})${rotated ? ' rotate(-90)' : ''}`}>
    <Lines lines={lines} x={0} y={-(lines.length - 1) * 8} size={13} anchor="middle" weight={600}/>
  </g>;
}

function Interval({ a, b, cap, stroke = ink }) {
  return <path d={`M0 ${a}V${b}M${-cap} ${a}H${cap}M${-cap} ${b}H${cap}`} stroke={stroke} strokeWidth="1.4" fill="none"/>;
}

function Marks({ row, kind, pos, center, swapped, half, overlay, tooltip }) {
  const box = row.box;
  const mark = pos(row.mean);
  const rawDots = overlay ? row.samples.filter(s => !box || s.value >= box.whiskerLow && s.value <= box.whiskerHigh) : [];
  // Jitter only the categorical coordinate. Keep measured values at their exact positions.
  const offset = i => row.count < 2 ? 0 : ((.5 + (i + 1) * .61803398875) % 1 - .5) * half * 1.55;
  const pointTitle = s => xmlLabel([s.name, s.group, exact(s.value)].filter(Boolean).join(' · '));
  const outliers = box ? row.samples.filter(s => s.value < box.whiskerLow || s.value > box.whiskerHigh) : [];
  return <g transform={swapped ? `matrix(0 1 1 0 0 ${center})` : `translate(${center} 0)`}>
    <title>{tooltip}</title>
    {kind === 'bar' && (row.mean === 0 ? <path d={`M${-half} ${mark}H${half}`} stroke={accent} strokeWidth="2"/> :
      <rect data-mark="bar" x={-half} y={Math.min(pos(0), mark)} width={half * 2} height={Math.abs(pos(0) - mark)} fill="#82ad9e" stroke={accent} strokeWidth="1.2"/>)}
    {box && <>
      <Interval a={pos(box.whiskerLow)} b={pos(box.whiskerHigh)} cap={half * .48}/>
      <rect data-mark="box" x={-half} width={half * 2} y={Math.min(pos(box.q1), pos(box.q3))} height={Math.abs(pos(box.q3) - pos(box.q1))} fill="#c6dacf" stroke={accent} strokeWidth="1.4"/>
    </>}
    {rawDots.map((s, i) => <circle key={i} data-mark="observation" cx={offset(i)} cy={pos(s.value)} r="3.15" fill="#436961" fillOpacity=".72" stroke="white" strokeWidth=".75"><title>{pointTitle(s)}</title></circle>)}
    {box && <path d={`M${-half} ${pos(box.median)}H${half}`} stroke={ink} strokeWidth="2.35"/>}
    {outliers.map((s, i) => <circle key={i} data-mark="outlier" cx={overlay ? offset(i) : 0} cy={pos(s.value)} r="3.7" fill="white" stroke={ink} strokeWidth="1.4"><title>{pointTitle(s)}</title></circle>)}
    {row.error != null && <g data-mark="uncertainty"><Interval a={pos(row.mean, -row.error)} b={pos(row.mean, row.error)} cap={Math.min(7, half * .65)}/></g>}
    {kind === 'point' && <circle data-mark="point" cy={mark} r="5" fill={accent} stroke="white" strokeWidth="1"/>}
  </g>;
}

function Values({ rows, box, grouped, errorType, unit, en }) {
  const [open, setOpen] = useState(false);
  const sample = en ? 'Sample' : '시료', group = en ? 'Treatment' : '처리구';
  const fields = box ? [[en ? 'Lower whisker' : '아래 수염','whiskerLow'],['Q1','q1'],[en ? 'Median' : '중앙값','median'],['Q3','q3'],[en ? 'Upper whisker' : '위 수염','whiskerHigh']] : [[en ? 'Mean' : '평균','mean']];
  if (!box && errorType !== 'none') fields.push([errorType.toUpperCase(), 'error']);
  return <details className="ra-details" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{en ? 'Plotted values' : '그래프 수치표'}</summary>
    {open && <div className="ra-scroll">
      {grouped && <table><caption>{[en ? 'Group summaries' : '처리구 통계',unit].filter(Boolean).join(' · ')}</caption>
        <thead><tr><th scope="col">{group}</th><th scope="col">n</th>{fields.map(([label,key])=><th scope="col" key={key}>{label}</th>)}{box && <th scope="col">{en ? 'Outliers' : '이상치'}</th>}</tr></thead>
        <tbody>{rows.map((row, i)=><tr key={i}><th scope="row">{row.name}</th><td>{row.count}</td>{fields.map(([,key])=><td key={key}>{exact((row.box || row)[key])}</td>)}{box && <td>{row.box.outliers.map(exact).join(', ') || '—'}</td>}</tr>)}</tbody>
      </table>}
      <table><caption>{en ? 'Individual observations' : '개별 관측값'}</caption><thead><tr><th scope="col">{sample}</th><th scope="col">{group}</th><th scope="col">{unit || (en?'Value':'측정값')}</th></tr></thead>
        <tbody>{rows.flatMap((row,i)=>row.samples.map((s,j)=><tr key={i+'-'+j}><th scope="row">{s.name || '—'}</th><td>{s.group}</td><td>{exact(s.value)}</td></tr>))}</tbody></table>
    </div>}
  </details>;
}

export default function DistributionPlot({kind='point',view='group',observations=[],metric,unit,lang='ko',assayTitle,svgRef,swapped=false,fontFamily=chartFont,errorType='se',showPoints=false}) {
  const en = lang === 'en';
  const t = (ko, english) => en ? english : ko;
  const outer = useRef(null), id = useId();
  const [available, setAvailable] = useState(680);
  useEffect(() => {
    const node = outer.current;
    const resize = () => {if (node?.clientWidth) setAvailable(Math.floor(node.clientWidth));};
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    return () => observer.disconnect();
  },[]);
  const error = ['sd','none'].includes(errorType) ? errorType : 'se';
  const data = useMemo(()=>distributionData(observations,kind,view,lang,error,showPoints),[observations,kind,view,lang,error,showPoints]);
  const axis = useMemo(()=>valueAxis(data.low,data.high,data.rows),[data]);
  const wrap = useMemo(()=>makeLineWrapper(lang,fontFamily),[lang,fontFamily]);
  const {rows, grouped} = data;
  const box = kind === 'box', overlay = grouped && showPoints;
  const category = grouped ? t('처리구','Treatment') : t('시료','Sample');
  const title = xmlLabel(assayTitle || metric || t('측정 결과','Measurements'));
  const metricName = xmlLabel(metric || t('측정값','Measured value'));
  const measured = [metricName,unit && unit !== metric ? '('+xmlLabel(unit)+')' : '',axis.exponent ? '× 10'+ superscript(axis.exponent) : ''].filter(Boolean).join(' ');
  const legend = (box ? t('상자는 Q1–Q3, 가운데 선은 중앙값입니다. 수염은 상자에서 1.5 × IQR 이내의 끝 관측값까지 이어집니다. 빈 원은 이상치입니다.','Boxes span Q1–Q3. The line marks the median. Whiskers reach the outermost observations within 1.5 × IQR of the box. Open circles show outliers.') :
    grouped ? (error === 'none' ? t('처리구별 평균.','Group means.') : t('처리구별 평균 ± 1 '+error.toUpperCase()+' (n ≥ 2).','Group means ±1 '+error.toUpperCase()+' (n ≥ 2).')) : t('각 표식은 시료 하나의 측정값입니다.','Each mark shows one sample value.')) + (overlay ? t(' 작은 점은 개별 관측값입니다.',' Small dots show individual observations.') : '');
  const count = Math.max(1,rows.length), pad = 20;
  const base = Math.max(340,Math.min(available,swapped ? 820 : Math.min(870,510+count*42)));
  const plotHeight = Math.round(Math.max(189,Math.min(290,base * .415)));
  const digitWidth = Math.max(...axis.ticks.map(tick=>tick.label.length)) * 8 + 5;
  const labelColumn = Math.max(72,Math.min(170,base * .22));
  const horizontalPlotWidth = base - pad * 2 - 25 - labelColumn - digitWidth / 2 - 4;
  const measureLines = wrap(measured,swapped ? horizontalPlotWidth-6 : plotHeight-8,13,600);
  const left = swapped ? pad + 25 + labelColumn : pad + measureLines.length*16 + digitWidth+12;
  const slotMin = rows.length>16 ? 60 : 85;
  const width = swapped ? base : Math.max(base,left+pad+count*slotMin);
  const right = width-pad-(swapped ? digitWidth/2+4 : 1);
  const slot = (right-left)/count;
  const bodyWidth = right-left, labelWidth = swapped ? labelColumn-10 : Math.min(170,slot-9);
  const labels = rows.map(row=>({name:wrap(row.name || '—',labelWidth,12,550),detail:wrap(row.detail,labelWidth,11)}));
  const titleLines = wrap(title,width-2*pad,17,600);
  const top = 21 + titleLines.length * 22 + 17;
  const centers=[];
  let bottom = top;
  labels.forEach((l,i)=>{
    if (!swapped) {centers.push(left+(i+.5)*slot);return;}
    const h = Math.max(42,16*(l.name.length+l.detail.length)+9);
    centers.push(bottom+h/2);bottom+=h;
  });
  if (!swapped) bottom=top+plotHeight;
  const axisHeight = swapped ? 36 + measureLines.length*16 : 27 + labels.reduce((n,l)=>Math.max(n,l.name.length*15+l.detail.length*14),0);
  const legendY = bottom + axisHeight + 27;
  const legendLines = wrap(legend,width-2*pad,12);
  const height = Math.ceil(legendY + (legendLines.length-1)*16 + pad);
  const extent = (f) => swapped ? left+f*bodyWidth : bottom-f*(bottom-top);
  const pos = (value,delta=0)=>extent(axis.fraction(value,delta));
  const half = swapped ? 10 : Math.min(29,slot*.27);
  const makeTooltip = row => {
    const values=box ? ['Q1 '+exact(row.box.q1),t('중앙값 ','Median ')+exact(row.box.median),'Q3 '+exact(row.box.q3)] : [exact(row.mean)+(row.error!=null?' ± '+exact(row.error)+' '+error.toUpperCase():'')];
    return xmlLabel([row.name,row.detail,...values,unit].filter(Boolean).join(' · '));
  };
  return <figure className="distribution-figure">
    <div className="distribution-scroll" ref={outer} tabIndex={0} aria-label={title}>
      <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" lang={lang}
        fontFamily={fontFamily} fill={ink} aria-labelledby={id+'-title '+id+'-desc'} data-orientation={swapped?'horizontal':'vertical'}>
        <title id={id+'-title'}>{title+' · '+measured}</title><desc id={id+'-desc'}>{legend}</desc>
        <rect width={width} height={height} fill="white"/>
        <Lines lines={titleLines} x={pad} y={26} size={17} leading={22} weight={600}/>
        {axis.ticks.map(({fraction,label})=>{const n=extent(fraction);return <g key={label} data-axis-tick={label}>
          {swapped ? <><line x1={n} x2={n} y1={top} y2={bottom} stroke={grid} strokeWidth=".75"/><path d={`M${n} ${bottom}v4`} stroke={ink}/><text x={n} y={bottom+18} textAnchor="middle" fontSize="12">{label}</text></> :
            <><line x1={left} x2={right} y1={n} y2={n} stroke={grid} strokeWidth=".75"/><path d={`M${left-4} ${n}h4`} stroke={ink}/><text x={left-8} y={n+4} textAnchor="end" fontSize="12">{label}</text></>}
        </g>;})}
        <path data-axis="cartesian" d={`M${left} ${top}V${bottom}H${right}`} stroke={ink} strokeWidth="1.35" fill="none"/>
        {kind==='bar' && axis.fraction(0)>0 && axis.fraction(0)<1 && <path d={swapped?`M${pos(0)} ${top}V${bottom}`:`M${left} ${pos(0)}H${right}`} stroke="#76857d" strokeWidth="1.1"/>}
        {rows.map((row,i)=>{const center=centers[i],l=labels[i];
          const y=swapped ? center-(l.name.length*15+l.detail.length*14)/2+11 : bottom+17;
          const x=swapped ? left-9 : center;
          return <g key={i} data-observation={i}>
            <Marks {...{row,kind,pos,center,swapped,half,overlay}} tooltip={makeTooltip(row)}/>
            <Lines lines={l.name} x={x} y={y} size={12} leading={15} anchor={swapped?'end':'middle'} weight={550}/>
            <Lines lines={l.detail} x={x} y={y+l.name.length*15} size={11} leading={14} anchor={swapped?'end':'middle'} fill={muted}/>
          </g>;})}
        <AxisLabel lines={swapped?[category]:measureLines} x={pad+9+(swapped?0:(measureLines.length-1)*8)} y={(top+bottom)/2} rotated/>
        <AxisLabel lines={swapped?measureLines:[category]} x={(left+right)/2} y={bottom+axisHeight-3-(swapped?(measureLines.length-1)*8:0)}/>
        <Lines lines={legendLines} x={pad} y={legendY} size={12} leading={16} fill={muted}/>
      </svg>
    </div>
    {rows.length>0 && <Values rows={rows} box={box} grouped={grouped} errorType={error} unit={unit} en={en}/>}
  </figure>;
}

function superscript(value) {
  return String(value).replace(/[-0-9]/g,c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]);
}
