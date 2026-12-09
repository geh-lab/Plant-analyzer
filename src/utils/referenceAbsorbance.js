import { calculateCatActivity, calculatePodActivity, calculateSodActivity } from './antioxidantCalculations.js';
import { calculateLabPdf, curveUnit, pdfAssaySettings } from './labPdfAbsorbance.js';
import { numeric } from './resultData.js';

const massScale = { 'μg/mL': 1, 'mg/L': 1, 'mg/mL': 1000, 'ng/mL': 0.001, 'μg/L': 0.001 };
export const referenceMassUnits = Object.keys(massScale);
const units = {
  chlorophyll_a_b: 'mg/g', carotenoid: 'mg/g', total_phenol: 'mg/g', total_flavonoid: 'mg/g',
  glucosinolate: 'μmol/g', dpph_scavenging: '% inhibition', anthocyanin: 'mg/g', h2o2: 'μmol/g DW',
  cat: 'μmol/min/mg DW', pod: 'μmol/min/mg DW', sod: 'unit/mg DW'
};
export const referenceResultUnit = type => units[type] || '';

export function referenceSettings(type, params, sample) {
  const p = params[type] || {};
  if (type === 'cat' || type === 'pod' || type === 'sod') {
    const selected = { dilutionFactor: numeric(p.dilutionFactor,1) };
    if (type === 'sod') {
      selected.light_control_abs = numeric(p.light_control_abs);
      selected.dark_blank_abs = numeric(p.dark_blank_abs);
    } else {
      const key = type === 'cat' ? 'h2o2_control_slope' : 'blank_slope';
      const aliases = type === 'cat' ? [key, 'H2O2_control_slope','control_slope'] : [key,'Blank_slope'];
      const source = [sample.absorbance_values || {}, p].flatMap(record => aliases.map(k => record[k]));
      selected[key] = numeric(source.find(v => v != null && v !== ''));
      selected.pathlength = numeric(p.pathlength,1);
    }
    return {[type]:selected};
  }
  if (type === 'total_phenol' || type === 'total_flavonoid') return {
    ...pdfAssaySettings(type,params,sample), std_b:numeric(params.std_b)
  };
  if (type === 'h2o2') return {h2o2:{a:numeric(p.a),b:numeric(p.b),vol:numeric(p.vol,2),dw:numeric(p.dw,.02)},
    ...(params.plateCalibrationSource && {plateCalibrationSource:params.plateCalibrationSource})};
  return pdfAssaySettings(type,params,sample);
}

export function calculateReference(type, values, params, sample, unit, invalid) {
  switch (type) {
    case 'chlorophyll_a_b':
    case 'carotenoid': {
      const chl_a = (16.82 * values['665.2'] - 9.28 * values['652.4']) / 10;
      const chl_b = (36.92 * values['652.4'] - 16.54 * values['665.2']) / 10;
      // The reference uses the two mg/g values displayed immediately above it.
      const carotenoid = (1000 * values['470'] - 1.91 * chl_a - 95.15 * chl_b) / 2250;
      if (type === 'carotenoid') return {result:carotenoid,unit,issue:carotenoid < 0 ? 'negative_pigment' : null};
      return {result:chl_a,chl_a,chl_b,total_chl:chl_a+chl_b,carotenoid,unit,issue:Math.min(chl_a,chl_b,carotenoid)<0 ? 'negative_pigment' : null};
    }
    case 'total_phenol':
    case 'total_flavonoid': {
      const a=numeric(params.std_a), b=numeric(params.std_b);
      if (!a || b === null) return invalid('invalid_curve');
      const scale=massScale[curveUnit(params.std_unit)];
      if (scale === undefined) return invalid('confirm_mass_curve_unit');
      const signal=values[type === 'total_phenol' ? '765' : '415'];
      const result=(signal-b)/a * scale/10;
      return {result,unit,issue:result < 0 ? 'below_calibration' : null};
    }
    case 'h2o2': {
      const curve = params.plateCalibrationSource?.curve;
      if (curve?.unitAssumed && !curve.unitConfirmed && !curve.unit) return invalid('confirm_peroxide_curve_unit');
      const p=referenceSettings(type,params,sample).h2o2;
      if (!p.a || p.b === null) return invalid('invalid_curve');
      if (!(p.vol > 0 && p.dw > 0)) return invalid('invalid_params');
      const amount=(values['390']-p.b)/p.a*p.vol;
      const weight=numeric(sample.weight);
      const result=amount/p.dw;
      return {result,result_dw:result,result_fw:weight > 0 ? amount/weight : null,unit,issue:result<0?'below_calibration':null};
    }
    case 'cat':
    case 'pod':
    case 'sod': {
      const settings=referenceSettings(type,params,sample), p=settings[type];
      if (!(p.dilutionFactor>0)) return invalid('invalid_params');
      if (type === 'sod') {
        if (p.dark_blank_abs === null || p.light_control_abs === null || p.light_control_abs <= p.dark_blank_abs) return invalid('invalid_control');
        return calculateSodActivity(values,settings);
      }
      if (p[type === 'cat' ? 'h2o2_control_slope' : 'blank_slope'] === null) return invalid('invalid_control');
      if (!(p.pathlength>0)) return invalid('invalid_pathlength');
      return type === 'cat' ? calculateCatActivity(values,settings) : calculatePodActivity(values,settings);
    }
    default: return calculateLabPdf(type,values,params,sample,unit,invalid);
  }
}
