import { Checkbox, Switch } from 'glisse';
import { SlidersHorizontal } from 'lucide-react';
import StudioSelect from '@/components/StudioSelect';

export default function FigureSettings({
  lang, heatmap, grouped, errorApplicable, font, errorType, swapped, showValues, showPoints,
  columns, hiddenColumns, onColumnChange, onChange, children
}) {
  const t = (ko, en) => lang === 'en' ? en : ko;
  const fontLabel = t('그림 글꼴', 'Figure font');
  const errorLabel = t('오차 막대', 'Error bars');
  const swapLabel = t('X·Y축 바꾸기', 'Swap X and Y axes');
  const valueLabel = t('셀 값 표시', 'Show cell values');
  const selected = columns.filter(c => !hiddenColumns.has(c.variableId ?? c.key)).length;

  return <fieldset className="ra-figure-settings">
    <legend><SlidersHorizontal size={16} aria-hidden="true"/>{t('그림 설정', 'Figure settings')}</legend>
    <div className="ra-figure-fields">
      {children}
      <label className="ra-label">{fontLabel}
        <StudioSelect aria-label={fontLabel} value={font} onValueChange={v => onChange('font', v)}
          options={[{value:'arial', label:'Arial'}, {value:'times', label:'Times New Roman'}]}/>
      </label>
      {errorApplicable && <label className="ra-label">{errorLabel}
        <StudioSelect aria-label={errorLabel} value={errorType} onValueChange={v => onChange('error', v)}
          options={[
            {value:'se', label:t('표준오차 (SE)', 'Standard error (SE)')},
            {value:'sd', label:t('표준편차 (SD)', 'Standard deviation (SD)')},
            {value:'none', label:t('표시 안 함', 'None')}
          ]}/>
      </label>}
    </div>
    <div className="ra-figure-toggles">
      <label><Switch aria-label={swapLabel} checked={swapped} onCheckedChange={v => onChange('axes', v ? 'swapped' : '')}/><span>{swapLabel}</span></label>
      {heatmap && <label><Switch aria-label={valueLabel} checked={showValues} onCheckedChange={v => onChange('values', v ? '' : 'off')}/><span>{valueLabel}</span></label>}
      {!heatmap && grouped && <label><Checkbox checked={showPoints} onCheckedChange={v => onChange('points', v ? '1' : '')}/>
        <span>{t('개별 관측값 표시', 'Show individual observations')}</span></label>}
    </div>
    {heatmap && columns.length > 0 && <details className="ra-variable-picker">
      <summary>{t('표시할 지표', 'Variables to plot')} <span>{selected} / {columns.length}</span></summary>
      <div>{columns.map(c => {
        const id = c.variableId ?? c.key;
        return <label key={id}><Checkbox checked={!hiddenColumns.has(id)} onCheckedChange={on => onColumnChange(id, on)}/>
          <span>{c.label}{c.unit && <> <small>({c.unit})</small></>}</span></label>;
      })}</div>
    </details>}
  </fieldset>;
}
