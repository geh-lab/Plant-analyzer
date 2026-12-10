import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SegmentedControl } from 'glisse';
import { getProtocols } from '@/data/absorbanceProtocols';
import AbsorbanceGuide from "@/components/analysis/AbsorbanceGuide";
import ManualInput from '@/components/analysis/ManualInput';
import ManualInputEn from '@/components/analysis_en/ManualInput';
import ExcelUpload from '@/components/analysis/ExcelUpload';
import ExcelUploadEn from '@/components/analysis_en/ExcelUpload';
import CalculationParams from '@/components/analysis/CalculationParams';
import CalculationParamsEn from '@/components/analysis_en/CalculationParams';
import SampleResults from '@/components/analysis/SampleResults';
import ChartVisualization from '@/components/analysis/ChartVisualization';
import { useResultsRoute } from '@/components/results/useResultsRoute';
import { useSegmentScroll } from '@/components/results/useSegmentScroll';
import { AssayMissing, WorkspaceFrame } from '@/components/results/WorkspaceFrame';
import { analyzeSample, confirmSavedCurveUnit, mergeCalibrationParams, preserveSavedMethod, snapshotSampleCalibration } from '@/utils/resultCalculations';
import { readStored } from '@/utils/resultData';
import { UNKNOWN_METHOD, defaultAbsorbanceMethod, sampleCalculationMethod } from '@/utils/absorbanceMethods';
import { originalCurveAssays } from '@/utils/originalAbsorbance';
import { plateSampleIdentity } from '@/utils/plateSampleIdentity';
import { sampleReplicate } from '@/utils/sampleIdentity';
import { currentAbsorbanceParameterKey, readCurrentAbsorbanceParameters, readHistoricalAbsorbanceParameters } from '@/utils/calibrationStorage';

const sampleKey = 'phyto_samples';
function savedAssayRows(saved, type) {
  const settings = new Map();
  return saved.filter(s => s?.analysis_type === type).map(row => {
    const method = sampleCalculationMethod(row);
    if (row.calculation_parameters || method === defaultAbsorbanceMethod(type)) return preserveSavedMethod(row);
    if (!settings.has(method)) settings.set(method, readHistoricalAbsorbanceParameters(type, method));
    return preserveSavedMethod(row, settings.get(method));
  });
}
const getAssayRows = type => savedAssayRows(readStored(sampleKey, []), type);

function AbsorbanceWorkspace({ type, lang, protocol, back, tab, setTab, transfer, consumeTransfer, switchAssay }) {
  const en = lang === 'en';
  const [samples, setSamples] = useState(() => getAssayRows(type));
  const [params, setParams] = useState(() => readCurrentAbsorbanceParameters(type));
  const [platePreview, setPlatePreview] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [received, setReceived] = useState(() => transfer?.type === type ? transfer.payload : null);
  const [urlParams, setUrlParams] = useSearchParams();
  const scrollHandlers = useSegmentScroll();
  const input = urlParams.get('input') === 'file' ? 'csv' : 'manual';
  function chooseInput(next) {
    if (next === input) return;
    setReceived(null);
    setUrlParams(previous => {
      const updated = new URLSearchParams(previous);
      if (next === 'csv') updated.set('input','file');
      else updated.delete('input');
      return updated;
    }, {replace:true,preventScrollReset:true});
  }
  useEffect(() => {
    if (received) consumeTransfer.current = null;
  }, [received, consumeTransfer]);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    function sync(e) {
      if (!e.key || e.key === sampleKey) setSamples(getAssayRows(type));
      if (!e.key || e.key === currentAbsorbanceParameterKey(type) || e.key === 'calc_params_' + type) setParams(readCurrentAbsorbanceParameters(type));
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [type]);
  function persist(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); setStorageError(false); return true; }
    catch { setStorageError(true); return false; }
  }
  function changeRows(update) {
    const saved = readStored(sampleKey, []);
    const own = storageError ? samples : savedAssayRows(saved, type);
    const next = update(own);
    const stored = persist(sampleKey, saved.filter(s => s?.analysis_type !== type).concat(next));
    setSamples(next);
    return stored;
  }
  function add(rows, staged = null) {
    let count = 0;
    const activeCurve = originalCurveAssays.includes(type) && staged?.applied && staged.calibration?.curve;
    const oldParams = storageError ? params : readCurrentAbsorbanceParameters(type);
    const stored = changeRows(current => {
      const seen = new Set(current.map(row => plateSampleIdentity(row, oldParams)).filter(Boolean));
      const incoming = [];
      for (const incomingRow of rows) {
        const row = { ...incomingRow, analysis_type: type, calculation_method: incomingRow.calculation_method || defaultAbsorbanceMethod(type) };
        const key = plateSampleIdentity(row, oldParams);
        if (key && seen.has(key)) continue;
        if (key) seen.add(key);
        incoming.push(preserveSavedMethod({ ...row, id: crypto.randomUUID(), created_date: new Date().toISOString() }, oldParams));
      }
      count = incoming.length;
      const previous = activeCurve && count ? current.map(s => snapshotSampleCalibration(s, type, oldParams)) : current;
      return previous.concat(incoming);
    });
    if (activeCurve && count) {
      const next = mergeCalibrationParams(type, oldParams, staged.calibration.overrides);
      next.plateCalibrationSource = { fileName:staged.fileName, sheetName:staged.sheetName, signal:staged.signal, repeat:staged.repeat, curve:activeCurve, savedAt:new Date().toISOString() };
      // If row storage failed, keep the change in memory. Old records on disk still
      // depend on their prior global coefficients until their snapshots are saved.
      if (stored) persist(currentAbsorbanceParameterKey(type), next);
      setParams(next);
    }
    return { added: count, skipped: rows.length - count };
  }
  function applyParams(next) {
    // Snapshot the effective earlier setup before replacing its only stored copy.
    const saved = readStored(sampleKey, []);
    const currentMethod = defaultAbsorbanceMethod(type);
    const needsSnapshot = saved.some(s => s?.analysis_type === type && (!s.calculation_method || (!s.calculation_parameters &&
      s.calculation_method !== currentMethod && s.calculation_method !== UNKNOWN_METHOD)));
    const confirmUnit = next.std_unit && next.plateCalibrationSource;
    const rowsStored = (!needsSnapshot && !confirmUnit && !storageError) || changeRows(rows => rows.map(row => confirmUnit ? confirmSavedCurveUnit(row, next) : row));
    if (rowsStored) persist(currentAbsorbanceParameterKey(type), next);
    setParams(next);
  }
  function edit(row, isEdit) {
    if (!isEdit) return add([row]);
    changeRows(current => current.map(s => s.id === row.id ? { ...s, ...row, updated_date: new Date().toISOString() } : s));
  }
  function remove(ids) {
    const removed = new Set(ids);
    changeRows(current => current.filter(s => !removed.has(s.id)));
    setSelectedIds(prev => new Set([...prev].filter(id => !removed.has(id))));
  }
  const calculated = useMemo(() => samples.map(s => ({ ...s, issue: null, ...analyzeSample(s, params) })).sort((a, b) =>
    String(a.treatment_name || '').localeCompare(String(b.treatment_name || ''), lang, { numeric: true }) ||
    sampleReplicate(a).localeCompare(sampleReplicate(b), lang, { numeric: true }) ||
    String(a.sample_name || '').localeCompare(String(b.sample_name || ''), lang, { numeric: true })), [samples, params, lang]);
  const picked = calculated.filter(s => selectedIds.has(s.id));
  const Manual = en ? ManualInputEn : ManualInput;
  const Upload = en ? ExcelUploadEn : ExcelUpload;
  const Params = en ? CalculationParamsEn : CalculationParams;
  return <WorkspaceFrame lang={lang} back={back} backLabel={en ? 'Absorbance protocols' : '흡광도 분석 방법'} title={protocol.title} image="/instruments/absorbance.webp"
    description={type === 'mda' ? (en ? 'Measure MDA equivalents in the reaction mixture from the difference between A532 and A600.' : '532 nm와 600 nm 흡광도의 차이로 반응액의 MDA 환산 농도를 계산합니다.') :
      (en ? 'The reading volume is 200 µL per well in a 96-well plate.' : '96웰 플레이트의 판독 부피는 웰당 200 µL 기준입니다.')}
    activeTab={tab} inputKey="data_input_analysis" onTabChange={key=>{setReceived(null);setTab(key);}}>
    {storageError && <p role="alert" className="ra-warning">{en ? 'Browser storage is unavailable. Export your results before leaving.' : '브라우저 저장 공간을 사용할 수 없습니다. 페이지를 떠나기 전에 결과를 내보내세요.'}</p>}
    {tab === 'visualization' ? <ChartVisualization assayTitle={protocol.title} samples={picked.length ? picked : calculated} analysisType={type} lang={lang} selectedCount={picked.length}/> : <>
      <div className="ra-entry-pair">
        <section className="ra-panel ra-input">
          <div className="ra-panel-head ra-entry-head"><h2>{en ? 'Measurement entry' : '측정값 입력'}</h2>
            <SegmentedControl className="ra-segments ra-entry-segments" size="md"
              aria-label={en ? 'Measurement entry method' : '측정값 입력 방식'} {...scrollHandlers}
              value={input} onValueChange={chooseInput} items={[
                { value: 'manual', label: en ? 'Manual' : '직접 입력' },
                { value: 'csv', label: en ? 'Upload file' : '파일 업로드' }
              ]}/>
          </div>
          {input === 'manual' ? <Manual analysisType={type} onSaveSample={edit}/> : <Upload analysisType={type} initialWorkbook={received} onSwitchAssay={switchAssay} params={params} onCalibrationPreview={setPlatePreview} onSamplesUploaded={add}/>}
        </section>
        <section id="assay-calculation-params" tabIndex={-1} className="ra-panel ra-input">
          <div className="ra-panel-head"><h2>{en ? 'Calculation parameters' : '계산 조건'}</h2></div>
          <Params analysisType={type} initialParams={params} platePreview={platePreview} onParamsChange={applyParams}/>
        </section>
      </div>
      <AbsorbanceGuide en={en} analysisType={type} />
      <SampleResults samples={calculated} selectedIds={selectedIds} onSelectionChange={setSelectedIds} onEdit={edit} onRemoveMultiple={remove} analysisType={type} lang={lang} params={params}/>
    </>}
  </WorkspaceFrame>;
}

export default function Results({ lang = 'ko' }) {
  const route = useResultsRoute('data_input_analysis');
  const navigate = useNavigate();
  const transfer = useRef(null);
  function switchAssay(type, payload) {
    transfer.current = {type,payload};
    navigate({search:'?analysis_type='+encodeURIComponent(type)+'&input=file'});
  }
  const protocols = getProtocols(lang);
  const legacyCarotenoid = { title: lang === 'en' ? 'Carotenoids' : '카로티노이드' };
  const protocol = route.type === 'carotenoid' ? legacyCarotenoid : Object.hasOwn(protocols, route.type) && protocols[route.type];
  const base = '/analysis' + (lang === 'en' ? '_en' : '');
  if (!protocol) return <AssayMissing lang={lang} back={base}/>;
  const selected = route.type === 'carotenoid' ? 'chlorophyll_a_b' : route.type;
  return <AbsorbanceWorkspace key={route.type} transfer={transfer.current} consumeTransfer={transfer} switchAssay={switchAssay} {...route} protocol={protocol} lang={lang} back={base + '?selected=' + encodeURIComponent(selected)}/>;
}
