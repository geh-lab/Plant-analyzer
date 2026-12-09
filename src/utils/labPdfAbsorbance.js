import { numeric } from './resultData.js';
import { originalAnthocyaninDefaults } from './originalAbsorbance.js';

export const standardUnits = ['μg/mL','mg/mL','mg/L','μg/L','ng/mL','μM','mM','nM','M'];
export function curveUnit(value) {
  const normalized = typeof value === 'string' ? value.trim().replace(/[µμ]/g,'μ').replace(/^u(?=g|M)/,'μ') : '';
  return standardUnits.includes(normalized) ? normalized : '';
}

export function pdfResultUnit(type, params) {
  if (type === 'total_phenol' || type === 'total_flavonoid') return curveUnit(params.std_unit);
  return {chlorophyll_a_b:'μg/mL',carotenoid:'μg/mL',glucosinolate:'μmol/g',dpph_scavenging:'% inhibition',
    anthocyanin:'mg/g',cat:'μmol/min/mg DW',pod:'μmol/min/mg DW',sod:'unit/mg DW'}[type] || '';
}

export function pdfAssaySettings(type, params = {}, sample = {}) {
  if (type === 'anthocyanin') return { anthocyanin: { ...originalAnthocyaninDefaults, ...params.anthocyanin } };
  if (type === 'dpph_scavenging') return { dpph_control: numeric(params.dpph_control) };
  if (type === 'total_phenol' || type === 'total_flavonoid') return {std_a:numeric(params.std_a),std_b:numeric(params.std_b,0),std_unit:curveUnit(params.std_unit) || null,
    ...(params.plateCalibrationSource && {plateCalibrationSource:params.plateCalibrationSource})};
  if (!['cat','pod','sod'].includes(type)) return {};
  const p = params[type] || {};
  const settings = { tissueMgPerMl: numeric(p.tissueMgPerMl) };
  if (type === 'sod') {
    const aliquot = numeric(p.aliquotUl);
    return { sod:{...settings, wavelength:String(p.wavelength || ''), light_control_abs:numeric(p.light_control_abs),
      aliquotUl:aliquot, reactionUl:numeric(p.reactionUl,aliquot > 0 ? 180 + aliquot : null)} };
  }
  const cat = type === 'cat';
  return { [type]: {...settings, aliquotUl:numeric(p.aliquotUl,cat?3:20), reactionUl:numeric(p.reactionUl,cat?200:199.9),
    ...(cat && {slopeConvention: sample.plate_import?.fit ? 'signed-decrease' : (p.slopeConvention ?? 'signed-decrease')})} };
}

function enzymeActivity(type, values, p, unit) {
  const empty = { result:null, activityPerMl:null, unit };
  let rate;
  const details = {};
  if (type === 'sod') {
    if (!['517','560'].includes(p.wavelength)) return {...empty, inhibition:null, issue:'confirm_sod_wavelength'};
    const signal = numeric(values[p.wavelength]);
    if (signal === null) return {...empty, inhibition:null, issue:'missing_reading'};
    if (!(p.light_control_abs > 0)) return {...empty, inhibition:null, issue:'invalid_control'};
    details.inhibition = 100 * (p.light_control_abs - signal) / p.light_control_abs;
    rate = details.inhibition / 50;
    if (details.inhibition < 0 || details.inhibition > 100) details.issue = 'invalid_inhibition';
  } else {
    const slope = values.sample_slope;
    const signed = type === 'cat' && p.slopeConvention === 'signed-decrease' ? -slope : slope;
    rate = signed * 1000 / (type === 'cat' ? 43.6 : 26.6);
    if (signed < 0) details.issue = 'wrong_slope';
  }
  if (!(p.aliquotUl > 0 && p.reactionUl >= p.aliquotUl)) return {...empty,...details,issue:'enter_enzyme_volumes'};
  const activityPerMl = rate * p.reactionUl / p.aliquotUl;
  if (!(p.tissueMgPerMl > 0)) return {...empty,...details,activityPerMl,issue:'enter_dw_loading'};
  return {...empty,...details,activityPerMl,result:activityPerMl / p.tissueMgPerMl};
}

// Equations transcribed from the supplied five-page lab method. Enzyme volumes
// are entered in the same unit; both kinetic equations explicitly include ×1000.
export function calculateLabPdf(type, values, params, sample, unit, invalid) {
  const p = pdfAssaySettings(type,params,sample);
  switch (type) {
    case 'chlorophyll_a_b':
    case 'carotenoid': {
      const a = 16.82 * values['665.2'] - 9.28 * values['652.4'];
      const b = 36.92 * values['652.4'] - 16.54 * values['665.2'];
      const car = (1000 * values['470'] - 1.91 * a - 95.15 * b) / 225;
      if (type === 'carotenoid') return {result:car,unit,issue:car < 0 ? 'negative_pigment' : null};
      return {result:a,chl_a:a,chl_b:b,total_chl:a+b,carotenoid:car,unit,issue:Math.min(a,b,car)<0 ? 'negative_pigment' : null};
    }
    case 'total_phenol':
    case 'total_flavonoid': {
      if (!p.std_a || p.std_b === null) return invalid('invalid_curve');
      if (!p.std_unit) return invalid('confirm_standard_unit');
      const result = (values[type === 'total_phenol' ? '765' : '415'] - p.std_b) / p.std_a;
      return {result,unit,issue:result < 0 ? 'below_calibration' : null};
    }
    case 'glucosinolate': return {result:1.4 + 118.86 * values['425'],unit};
    case 'dpph_scavenging': {
      if (!(p.dpph_control > 0)) return invalid('invalid_control');
      const result = (p.dpph_control - values['517']) / p.dpph_control * 100;
      return {result,unit,issue:result<0 || result>100 ? 'inhibition_range' : null};
    }
    case 'anthocyanin': {
      const {V,n,Mw,epsilon,m} = p.anthocyanin;
      if (![V,n,Mw,epsilon,m].every(v => numeric(v) > 0)) return invalid('invalid_params');
      const delta = values['530']-values['600'];
      return {result:delta*V*n*Mw/(epsilon*m),unit,issue:delta<0?'negative_signal':null};
    }
    case 'cat':
    case 'pod':
    case 'sod': return enzymeActivity(type,values,p[type],unit);
    default: return invalid('invalid_params');
  }
}
