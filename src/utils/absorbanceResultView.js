import { defaultAbsorbanceMethod, LAB_PDF_METHOD, MDA_METHOD, ORIGINAL_METHOD, PREVIOUS_METHOD, SCREENSHOT_METHOD, sampleCalculationMethod } from './absorbanceMethods.js';
import { absorbanceMetrics } from './resultCalculations.js';

export function methodLabel(method, lang) {
  const en = lang === 'en';
  if (method === SCREENSHOT_METHOD) return en ? 'Lab reference screen' : '연구실 화면 기준식';
  if (method === LAB_PDF_METHOD) return en ? 'Earlier GEH Lab PDF protocol' : '이전 GEH Lab PDF 실험법';
  if (method === ORIGINAL_METHOD) return en ? 'Original Plant Analyzer method' : 'Plant Analyzer 원본 계산식';
  if (method === PREVIOUS_METHOD) return en ? 'Earlier Studio calculation' : '이전 Studio 계산식';
  if (method === MDA_METHOD) return 'MDA · TBARS';
  return en ? 'Recorded value · method unknown' : '기록값 · 계산식 미상';
}

// Historical values with different recorded units must remain separate even when the method is unknown.
export function resultCohorts(samples, type, lang) {
  const groups = new Map();
  for (const sample of samples) {
    const method = sampleCalculationMethod(sample);
    const unit = sample.unit || '';
    const id = JSON.stringify([method, unit]);
    if (!groups.has(id)) groups.set(id, {
      id, method, unit, label:methodLabel(method, lang), samples:[],
      metrics:absorbanceMetrics(type, unit, lang, method)
    });
    groups.get(id).samples.push(sample);
  }
  return [...groups.values()].sort((a,b) => Number(b.method === defaultAbsorbanceMethod(type)) - Number(a.method === defaultAbsorbanceMethod(type)));
}

// With no fresh mass, the original H₂O₂ calculation reused dry mass for its secondary result.
export function plottedResult(sample, key) {
  return key === 'result_fw' && sample.freshWeightFallback ? null : sample[key];
}
