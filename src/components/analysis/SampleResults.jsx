import { useState } from 'react';
import { Download, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { getMeasurementFields } from '@/utils/analysisFields';
import { displayNumber as fmt, downloadCsv, numeric } from '@/utils/resultData';
import { reportedSampleParams, resultIssue } from '@/utils/resultCalculations';

import { defaultAbsorbanceMethod, PREVIOUS_METHOD, UNKNOWN_METHOD, sampleCalculationMethod } from '@/utils/absorbanceMethods';
import { resultCohorts } from '@/utils/absorbanceResultView';
import { distinctSampleName, sampleReplicate } from '@/utils/sampleIdentity';

function reading(sample, field) {
  return [field.key, ...(field.aliases || [])].map(k => sample.absorbance_values?.[k]).find(v => numeric(v) !== null) ?? '';
}

function SampleEditor({ sample, fields, en, onSave, onClose }) {
  const [usePlate, setUsePlate] = useState(Boolean(sample.plate_import?.overrides));
  const [useCurrentCurve, setUseCurrentCurve] = useState(false);
  const originalId = distinctSampleName(sample);
  const originalReplicate = sampleReplicate(sample);
  const [draft, setDraft] = useState(() => ({ ...sample, treatment_name: sample.treatment_name ?? '', replicate: originalReplicate, absorbance_values: Object.fromEntries(fields.map(f => [f.key, reading(sample, f)])) }));
  const unknown = sampleCalculationMethod(sample) === UNKNOWN_METHOD;
  const archived = unknown || sampleCalculationMethod(sample) === PREVIOUS_METHOD || Boolean(sample.calculation_parameters);
  const text = (key, value) => setDraft(prev => ({ ...prev, [key]: value }));
  function submit(event) {
    event.preventDefault();
    const treatment = draft.treatment_name.trim();
    const replicate = draft.replicate.trim();
    if (!treatment || (originalReplicate && !replicate)) return;
    let name = treatment;
    if (originalId) {
      name = draft.sample_name.trim();
      if (!name) return;
    } else if (originalReplicate && sample.sample_name === originalReplicate && sample.sample_name !== sample.treatment_name) {
      name = replicate;
    }
    const values = { ...sample.absorbance_values };
    for (const f of fields) {
      for (const k of [f.key, ...(f.aliases || [])]) delete values[k];
      const value = numeric(draft.absorbance_values[f.key]);
      if (value !== null) values[f.key] = value;
    }
    const source = sample.plate_import ? { ...sample.plate_import } : null;
    if (source && !archived && !usePlate) {
      delete source.overrides;
      delete source.curve;
      delete source.controlWells;
      delete source.lightWells;
      delete source.darkWells;
    }
    onSave({ ...(source && {plate_import:source}), ...(useCurrentCurve && {calibration_snapshot:null}), id: sample.id, sample_name: name, treatment_name: treatment,
      replicate, description: draft.description, weight: draft.weight, absorbance_values: values }, true);
    onClose();
  }
  return <Dialog open onOpenChange={open => !open && onClose()}><DialogContent className="ra-dialog">
    <DialogTitle>{en ? 'Edit sample' : '시료 수정'}</DialogTitle>
    <DialogDescription>{unknown ? (en ? 'The saved result has no recorded equation. You can edit its sample details.' : '계산식이 기록되지 않은 기존 결과입니다. 시료 정보를 수정할 수 있습니다.') :
      (en ? 'Changes update the calculated result and chart.' : '저장하면 계산값과 비교 차트에 반영됩니다.')}</DialogDescription>
    <form onSubmit={submit} className="ra-form">
      {sample.plate_import && <div className="sample-origin">
        <strong>{en ? 'Workbook source' : '원본 엑셀'}</strong>
        <p>{sample.plate_import.file} · {sample.plate_import.sheet} · {sample.plate_import.well}</p>
        {sample.plate_import.channels?.map(ch=><span key={ch.field+ch.channel}>{ch.channel} · {ch.cell} · {ch.reading} AU</span>)}
        {sample.plate_import.fit && <p>{sample.plate_import.fit.startSeconds}–{sample.plate_import.fit.endSeconds} s · n={sample.plate_import.fit.n} · R² {fmt(sample.plate_import.fit.rSquared)}</p>}
        {sample.plate_import.overrides && !archived && <label><input type="checkbox" checked={usePlate} onChange={e=>setUsePlate(e.target.checked)}/>{en ? 'Use the imported plate’s calibration or controls' : '가져온 플레이트의 검량선 또는 대조값 사용'}</label>}
      </div>}
      {sample.calibration_snapshot && <div className="sample-origin">
        <strong>{en ? 'Saved calibration' : '저장된 검량선'}</strong>
        <p>{en ? 'This sample retains the settings it had before the latest Excel import.' : '이 시료에는 새 엑셀을 가져오기 전의 검량선 설정이 유지됩니다.'}</p>
        {!archived && <label><input type="checkbox" checked={useCurrentCurve} onChange={e=>setUseCurrentCurve(e.target.checked)}/>
          {en ? 'Use the current workspace calibration for this sample' : '이 시료에 현재 계산 조건의 검량선 사용'}</label>}
      </div>}
      <label>{en ? 'Treatment' : '처리구'}<input required value={draft.treatment_name} onChange={e => text('treatment_name', e.target.value)}/></label>
      <label>{en ? 'Replicate' : '반복수'}<input required={Boolean(originalReplicate)} value={draft.replicate} onChange={e => text('replicate', e.target.value)}/></label>
      {originalId && <label>{en ? 'Sample ID' : '시료 ID'}<input required value={draft.sample_name} onChange={e => text('sample_name', e.target.value)}/></label>}
      <label>{en ? 'Description' : '설명'}<input value={draft.description ?? ''} onChange={e => text('description', e.target.value)}/></label>
      {fields.map(f => <label key={f.key}>{f.label}<input type="number" step="any" disabled={unknown} required={!f.optional} value={draft.absorbance_values[f.key]} onChange={e => text('absorbance_values', { ...draft.absorbance_values, [f.key]: e.target.value })}/></label>)}
      {sample.analysis_type === 'h2o2' && <label>{en ? 'Fresh weight (g)' : '생체중 (g)'}<input type="number" min="0.000000001" step="any" value={draft.weight ?? ''} onChange={e => text('weight', e.target.value)}/></label>}
      <div className="ra-actions"><button type="button" className="ra-action" onClick={onClose}>{en ? 'Cancel' : '취소'}</button><button type="submit" className="ra-action ra-primary">{en ? 'Save changes' : '수정 저장'}</button></div>
    </form>
  </DialogContent></Dialog>;
}

export default function SampleResults({ samples, selectedIds, onSelectionChange, onEdit, onRemoveMultiple, analysisType, lang = 'ko', params = {} }) {
  const en = lang === 'en';
  const [editing, setEditing] = useState(null);
  const cohorts = resultCohorts(samples, analysisType, lang);
  const picked = samples.filter(s => selectedIds.has(s.id));
  const chosen = picked.length ? picked : samples;
  function toggle(id) {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    onSelectionChange(next);
  }
  function remove(ids) {
    const msg = en ? 'Delete ' + ids.length + ' sample(s) from this browser?' : '이 브라우저에서 시료 ' + ids.length + '개를 삭제할까요?';
    if (window.confirm(msg)) onRemoveMultiple(ids);
  }
  function exportRows() {
    const groups = resultCohorts(chosen,analysisType,lang);
    const fields = [...new Map(groups.flatMap(g => getMeasurementFields(analysisType,lang,g.method)).map(f => [f.key,f])).values()];
    const metricId = m => JSON.stringify(m);
    const metrics = [...new Map(groups.flatMap(g => g.metrics).map(m => [metricId(m),m])).values()];
    const groupMetrics = new Map(groups.flatMap(g => g.samples.map(s => [s,new Set(g.metrics.map(metricId))])));
    const headers = ['Treatment Name','Replicate',...fields.map(f => f.key),'Sample Name','Description','Analysis type'];
    if (analysisType === 'h2o2') headers.push('Weight','Fresh weight basis');
    if (analysisType === 'mda') headers.push('Path length (cm)');
    headers.push('Calculation method','Result unit','Recorded result',...metrics.map(m => m[1]+' ('+m[2]+')'),'QC','Calculation parameters');
    const hasSource = chosen.some(s => s.plate_import);
    if (hasSource) headers.push('Source file','Worksheet','Well','Source measurements');
    const rows = chosen.map(s => {
      const settings = reportedSampleParams(s,params);
      const row = [s.treatment_name,sampleReplicate(s),...fields.map(f => numeric(reading(s,f))),s.sample_name,s.description,analysisType];
      if (analysisType === 'h2o2') row.push(numeric(s.weight),s.freshWeightFallback ? 'Dry mass fallback' : numeric(s.weight) > 0 ? 'Measured fresh mass' : 'Not recorded');
      if (analysisType === 'mda') row.push(numeric(settings.mda?.pathlength,1));
      row.push(sampleCalculationMethod(s),s.unit,s.result,
        ...metrics.map(m => groupMetrics.get(s).has(metricId(m)) ? s[m[0]] : null),
        s.issue ? resultIssue(s.issue,lang) : 'OK',JSON.stringify(settings));
      if (hasSource) row.push(s.plate_import?.file,s.plate_import?.sheet,s.plate_import?.well,s.plate_import ? JSON.stringify(s.plate_import) : '');
      return row;
    });
    downloadCsv(analysisType + '-samples', [headers, ...rows]);
  }
  return <section className="ra-panel">
    <div className="ra-panel-head"><div><h2>{en ? 'Sample results' : '시료별 결과'}</h2><p>{picked.length ? (en ? 'Selected' : '선택') + ' ' + picked.length + ' / ' : ''}{samples.length}{en ? ' samples' : '개 시료'}</p></div>
      {samples.length > 0 && <div className="ra-actions">
        {picked.length > 0 && <button type="button" className="ra-action" onClick={() => remove(picked.map(s => s.id))}><Trash2 size={15}/>{en ? 'Delete selected' : '선택 삭제'}</button>}
        <button type="button" className="ra-action" onClick={exportRows}><Download size={15}/>{picked.length ? (en ? 'Selected CSV' : '선택 CSV') : (en ? 'Export CSV' : 'CSV 내보내기')}</button>
      </div>}
    </div>
    {!samples.length ? <div className="ra-empty"><p>{en ? 'Your sample results will appear here after entry or file import.' : '시료를 직접 입력하거나 엑셀 또는 CSV를 불러오면 결과가 표시됩니다.'}</p></div> : cohorts.map(cohort => {
      const {method, metrics} = cohort;
      const fields = getMeasurementFields(analysisType,lang,method);
      const all = cohort.samples.every(s => selectedIds.has(s.id));
      const some = cohort.samples.some(s => selectedIds.has(s.id));
      const showMethod = cohorts.length > 1 || method !== defaultAbsorbanceMethod(analysisType);
      const selectLabel = showMethod ? (en ? 'Select method group · ' : '계산식 그룹 선택 · ') + cohort.label + ' · ' + cohort.unit : (en ? 'Select all samples' : '전체 시료 선택');
      function toggleGroup() {
        const next = new Set(selectedIds);
        for (const s of cohort.samples) { if (all) next.delete(s.id); else next.add(s.id); }
        onSelectionChange(next);
      }
      return <div className="ra-scroll" key={cohort.id}>
      <table>{showMethod && <caption>{[cohort.label,cohort.unit].filter(Boolean).join(' · ')}</caption>}<thead><tr>
        <th><input type="checkbox" aria-label={selectLabel} ref={node => { if (node) node.indeterminate = some && !all; }} checked={all} onChange={toggleGroup}/></th>
        <th scope="col">{en ? 'Treatment' : '처리구'}</th><th scope="col">{en ? 'Replicate' : '반복수'}</th>
        {fields.map(f => <th key={f.key}>{f.label}</th>)}{analysisType==='h2o2' && <th>{en ? 'Measured fresh weight (g)' : '실측 생체중 (g)'}</th>}
        {metrics.map(m => <th key={m[0]}>{m[1]} <small>({m[2]})</small></th>)}<th>{en ? 'Actions' : '관리'}</th>
      </tr></thead><tbody>{cohort.samples.map(s => {
        const replicate = sampleReplicate(s);
        const sampleId = distinctSampleName(s);
        const rowLabel = [s.treatment_name,replicate,sampleId].filter(Boolean).join(' · ');
        return <tr key={s.id}>
          <td><input type="checkbox" aria-label={(en ? 'Select ' : '선택 ') + rowLabel} checked={selectedIds.has(s.id)} onChange={() => toggle(s.id)}/></td>
          <th scope="row">{s.treatment_name || '—'}{sampleId && <small className="ra-block">{en ? 'Sample ID' : '시료 ID'} · {sampleId}</small>}{s.plate_import && <small className="ra-block" title={s.plate_import.file}>{s.plate_import.plate} · {s.plate_import.well}</small>}</th>
          <td>{replicate || '—'}</td>
          {fields.map(f => <td key={f.key}>{fmt(reading(s, f))}</td>)}{analysisType==='h2o2' && <td>{fmt(s.weight)}</td>}
          {metrics.map(([key], i) => <td key={key}>{fmt(s[key])}{key === 'result_fw' && s.freshWeightFallback && <small className="ra-block">{en ? 'Dry mass fallback' : '건물중 대입값'}</small>}{i === 0 && s.issue && <small className="ra-block ra-warning-text">{resultIssue(s.issue, lang)}</small>}</td>)}
          <td><div className="ra-actions"><button className="ra-icon" type="button" aria-label={(en ? 'Edit ' : '수정 ') + rowLabel} onClick={() => setEditing(s)}><Pencil size={15}/></button>
          <button className="ra-icon" type="button" aria-label={(en ? 'Delete ' : '삭제 ') + rowLabel} onClick={() => remove([s.id])}><Trash2 size={15}/></button></div></td>
        </tr>;
      })}</tbody></table>
    </div>;})}
    {editing && <SampleEditor sample={editing} fields={getMeasurementFields(analysisType,lang,sampleCalculationMethod(editing))} en={en} onSave={onEdit} onClose={() => setEditing(null)}/>}
  </section>;
}
