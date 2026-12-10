import { analyzeSample } from '../../utils/resultCalculations.js';
import { defaultAbsorbanceMethod } from '../../utils/absorbanceMethods.js';

// Deliberately separate from the result stores and form state.
const signals = [[0.108, 0.110, 0.118, 0.123, 0.164], [0.163, 0.177, 0.188, 0.193, 0.202]];
function exampleSamples(lang) {
  return signals.flatMap((values, g) => values.map((signal, index) => ({
    name: (g === 0 ? 'C' : 'T') + (index + 1),
    group: (lang === 'en' ? ['Control', 'Treatment'] : ['대조구', '처리구'])[g],
    signal, replicate: index + 1
  })));
}

const exampleSettings = {
  total_phenol: {std_a:.005, std_b:.02, std_unit:'μg/mL'},
  total_flavonoid: {std_a:.004, std_b:.01, std_unit:'μg/mL'},
  h2o2: {h2o2:{a:.2,b:.01,vol:2,dw:.02}},
  dpph_scavenging: {dpph_control:.8},
  cat: {cat:{h2o2_control_slope:-.002,pathlength:1,dilutionFactor:1}},
  pod: {pod:{blank_slope:.004,pathlength:1,dilutionFactor:1}},
  sod: {sod:{light_control_abs:.8,dark_blank_abs:.05,dilutionFactor:1}}
};

export function exampleBasis(type, lang) {
  const en=lang==='en', p=exampleSettings[type];
  if (type==='sod') return en
    ? 'Example uses A560 light control 0.8, reagent dark blank 0.05 and dilution factor 1.'
    : '예시 계산은 A560 광 대조 0.8, 시약 암 블랭크 0.05, 희석배수 1을 사용합니다.';
  if (type==='cat' || type==='pod') {
    const control=type==='cat'?-0.002:0.004;
    const role=type==='cat'?(en?'H₂O₂ control':'H₂O₂ 대조'):(en?'Blank':'블랭크');
    return role+' · '+control+' ΔA/min · '+(en?'1 cm path length, dilution factor 1':'광경로 1 cm, 희석배수 1');
  }
  if (type==='total_phenol' || type==='total_flavonoid') return (en ? 'Example curve' : '예시 검량선')+' · A = '+p.std_a+' × C + '+p.std_b+' (C, '+p.std_unit+')';
  return '';
}

function exampleReadings(type, s) {
  switch (type) {
    case 'chlorophyll_a_b':
    case 'carotenoid': return {'665.2':s+.1,'652.4':s+.055,470:s+.55};
    case 'total_phenol': return {765:s};
    case 'total_flavonoid': return {415:s};
    case 'glucosinolate': return {425:s};
    case 'dpph_scavenging': return {517:s};
    case 'anthocyanin': return {530:s+.04,600:.04};
    case 'h2o2': return {390:s};
    case 'cat': return {sample_slope:-s/4};
    case 'pod': return {sample_slope:s/2};
    case 'sod': return {560:s+.1};
    case 'mda': return {532:s+.02,600:.02};
    default: return {};
  }
}

export function exampleAbsorbance(lang, type = 'mda') {
  return exampleSamples(lang).map(s => {
    const sample = {
      analysis_type:type, calculation_method:defaultAbsorbanceMethod(type),
      sample_name:s.name, treatment_name:s.group, replicate:s.replicate, absorbance_values:exampleReadings(type,s.signal),
      ...(type === 'h2o2' ? {weight:.2} : {})
    };
    return {...sample, ...analyzeSample(sample,exampleSettings[type])};
  });
}

export function exampleHplc(lang) {
  return exampleSamples(lang).flatMap(s => ['A', 'B'].map((letter, index) => ({
    sampleName: s.name, treatment: s.group, replicate: s.replicate,
    compound: (lang === 'en' ? 'Compound ' : '성분 ') + letter,
    concentration: index === 0 ? s.signal : 0.3 - s.signal
  })));
}
