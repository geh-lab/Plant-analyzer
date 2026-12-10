import { useMemo, useState } from 'react';
import StudioSelect from '@/components/StudioSelect';
import { useChartExample } from '@/components/results/useResultsRoute';
import ComparisonPlot from '@/components/results/ComparisonPlot';
import { exampleAbsorbance, exampleBasis } from '@/components/results/exampleReadings';
import { absorbanceMetrics } from '@/utils/resultCalculations';
import { defaultAbsorbanceMethod } from '@/utils/absorbanceMethods';
import { plottedResult, resultCohorts } from '@/utils/absorbanceResultView';
import { distinctSampleName, sampleReplicate } from '@/utils/sampleIdentity';

export default function ChartVisualization({ samples, analysisType, assayTitle, lang = 'ko', selectedCount = 0 }) {
  const en = lang === 'en';
  const [choice, setChoice] = useState('');
  const [cohortChoice, setCohortChoice] = useState('');
  const { previewing, onPreview } = useChartExample(samples.length > 0);
  const source = useMemo(() => previewing ? exampleAbsorbance(lang,analysisType) : samples,
    [samples, previewing, lang, analysisType]);
  const cohorts = useMemo(() => resultCohorts(source, analysisType, lang), [source, analysisType, lang]);
  const cohort = cohorts.find(group => group.id === cohortChoice) || cohorts[0];
  const rows = cohort?.samples || [];
  const metrics = cohort?.metrics || absorbanceMetrics(analysisType, '', lang, defaultAbsorbanceMethod(analysisType));
  const [key, label, unit] = metrics.find(m => m[0] === choice) || metrics[0];
  const group = sample => sample.treatment_name || (en ? 'Unassigned' : '미지정');
  const sampleLabel = sample => distinctSampleName(sample) || sampleReplicate(sample) || sample.sample_name || group(sample);
  const matrix = {
    columns: metrics.map(([key, label, unit]) => ({key, label, unit})),
    rows: rows.map(s => ({ name:sampleLabel(s), group:group(s), values:Object.fromEntries(metrics.map(([key]) => [key,plottedResult(s,key)])) }))
  };
  const identifyMethod = cohort && (cohorts.length > 1 || cohort.method !== defaultAbsorbanceMethod(analysisType));
  const filePrefix = (previewing ? 'example-' : '') + analysisType + (identifyMethod ? '-' + cohort.method : '');
  const title = [assayTitle, previewing && (en ? 'Example data' : '예시 데이터'), identifyMethod && cohort.label].filter(Boolean).join(' · ');
  const description = previewing ? (exampleBasis(analysisType,lang) || (en ? 'Example measurements' : '예시 측정값')) :
    selectedCount ? (en ? 'Selected samples' : '선택한 시료') + ' · ' + selectedCount : (en ? 'All samples in this assay' : '이 분석에 등록된 전체 시료');
  const noFreshWeight = analysisType === 'h2o2' ? rows.filter(s => s.freshWeightFallback || (s.result != null && s.result_fw == null && !(Number(s.weight) > 0))).length : 0;
  return <section className="ra-panel">
    <div className="ra-panel-head"><div><h2>{en ? 'Sample comparison' : '시료 비교'}</h2><p>{description}</p></div></div>
    {identifyMethod && <div className="ra-chart-fields">
      {cohorts.length > 1 ? <label className="ra-label">{en ? 'Recorded method and unit' : '기록된 계산식과 단위'}
        <StudioSelect value={cohort.id} onValueChange={setCohortChoice} aria-label={en ? 'Recorded method and unit' : '기록된 계산식과 단위'}
          options={cohorts.map(c => ({ value:c.id, label:[c.label,c.unit,'n = '+c.samples.length].filter(Boolean).join(' · ') }))}/>
      </label> : <p>{[cohort.label,cohort.unit].filter(Boolean).join(' · ')}</p>}
    </div>}
    {noFreshWeight > 0 && <p className="ra-warning">{en
      ? `${noFreshWeight} sample(s) have no recorded fresh mass. Only their dry-weight results are plotted.`
      : `${noFreshWeight}개 시료에 생체중 기록이 없어 건물중 기준값만 그래프에 표시합니다.`}</p>}
    <ComparisonPlot key={cohort?.id || analysisType} assayTitle={title} metric={label} unit={unit} matrix={matrix} lang={lang}
      fileName={filePrefix + '-' + key} matrixFileName={filePrefix} previewing={previewing} onPreview={onPreview}
      metricControl={metrics.length > 1 && <label className="ra-label">{en ? 'Metric' : '비교 지표'}
        <StudioSelect value={key} onValueChange={setChoice} aria-label={en ? 'Metric' : '비교 지표'}
          options={metrics.map(([value, label]) => ({value,label}))}/>
      </label>}
      observations={rows.map(s => ({ name:sampleLabel(s),group:group(s),value:plottedResult(s,key) }))}/>
  </section>;
}
