import { calculateCatActivity, calculatePodActivity, calculateSodActivity } from './antioxidantCalculations.js';
import { numeric } from './resultData.js';

export const originalAnthocyaninDefaults = { V: 2, n: 1, Mw: 449.2, epsilon: 26900, m: 0.02 };
export const originalCurveAssays = ['total_phenol', 'total_flavonoid', 'h2o2'];
export const originalUnits = {
  anthocyanin: 'mg/g DW', glucosinolate: 'μmol/g DW', sod: 'unit/mg DW'
};

// Inputs are canonical, finite readings. These equations use the factors and units
// of the uploaded Plant-analyzer-main Results.jsx, including its fixed ÷10 basis.
export function calculateOriginalAbsorbance(type, values, params, sample, unit, invalid) {
  switch (type) {
    case 'chlorophyll_a_b':
    case 'carotenoid': {
      const df = numeric(params.dilutionFactor, 1);
      if (!(df > 0)) return invalid('invalid_params');
      const a = (16.82 * values['665.2'] - 9.28 * values['652.4']) * df;
      const b = (36.92 * values['652.4'] - 16.54 * values['665.2']) * df;
      const carotenoid = (1000 * values['470'] - 1.91 * (a / df) - 95.15 * (b / df)) / 225 * df / 10;
      if (type === 'carotenoid') return { result: carotenoid, unit, issue: carotenoid < 0 ? 'negative_pigment' : null };
      return { result: a / 10, chl_a: a / 10, chl_b: b / 10, total_chl: (a + b) / 10, carotenoid, unit,
        issue: Math.min(a, b, carotenoid) < 0 ? 'negative_pigment' : null };
    }
    case 'total_phenol':
    case 'total_flavonoid':
    case 'h2o2': {
      const h2o2 = type === 'h2o2';
      const p = params.h2o2 || {};
      const slope = numeric(h2o2 ? p.a : params.std_a), intercept = numeric(h2o2 ? p.b : params.std_b, 0);
      if (slope === null || slope === 0 || intercept === null) return invalid('invalid_curve');
      const signal = values[{ h2o2: '390', total_phenol: '765', total_flavonoid: '415' }[type]];
      const concentration = Math.max(0, (signal - intercept) / slope);
      if (!h2o2) return { result: concentration / 10, unit };
      const volume = numeric(p.vol, 2), mass = numeric(p.dw, 0.02);
      if (!(volume > 0 && mass > 0)) return invalid('invalid_params');
      const amount = concentration * volume;
      const fw = numeric(sample.weight), freshWeightFallback = !(fw > 0);
      return { result: amount / mass, result_dw: amount / mass, result_fw: amount / (freshWeightFallback ? mass : fw), freshWeightFallback, unit };
    }
    case 'dpph_scavenging': {
      const control = numeric(params.dpph_control);
      if (!(control > 0)) return invalid('invalid_control');
      const result = (control - values['517']) / control * 100;
      return { result, unit, issue: result < 0 || result > 100 ? 'inhibition_range' : null };
    }
    case 'glucosinolate':
      return { result: 1.40 + 118.86 * values['425'], unit };
    case 'anthocyanin': {
      const entries = Object.entries(originalAnthocyaninDefaults).map(([key, fallback]) => [key, numeric(params.anthocyanin?.[key], fallback)]);
      const { V, n, Mw, epsilon, m } = Object.fromEntries(entries);
      if (!entries.every(([, v]) => v > 0)) return invalid('invalid_params');
      const delta = values['530'] - values['600'];
      return { result: delta * V * n * Mw / (epsilon * m), unit, issue: delta < 0 ? 'negative_signal' : null };
    }
    case 'cat': return calculateCatActivity(values, params);
    case 'pod': return calculatePodActivity(values, params);
    case 'sod': return calculateSodActivity(values, params);
    default: return invalid('invalid_params');
  }
}
