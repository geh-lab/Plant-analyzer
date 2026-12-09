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
  cat: {cat:{reactionUl:200,aliquotUl:3,tissueMgPerMl:10}},
  pod: {pod:{reactionUl:199.9,aliquotUl:20,tissueMgPerMl:10}},
  sod: {sod:{wavelength:'560',light_control_abs:.8,aliquotUl:20,tissueMgPerMl:10}}
};

export function exampleBasis(type, lang) {
  const en=lang==='en', p=exampleSettings[type];
  if (type==='sod') return en
    ? 'Example uses a light control of 0.8 at 560 nm, 20 µL of extract in a 200 µL reaction and 10 mg DW/mL extract.'
    : '예시 계산 조건은 A560 광 대조 0.8, 추출액 20 µL, 반응액 200 µL, 추출액 중 건물량 10 mg DW/mL입니다.';
  if (type==='cat' || type==='pod') return en
    ? `Example uses ${p[type].aliquotUl} µL of extract in a ${p[type].reactionUl} µL reaction and 10 mg DW/mL extract.`
    : `예시 계산 조건은 추출액 ${p[type].aliquotUl} µL, 반응액 ${p[type].reactionUl} µL, 추출액 중 건물량 10 mg DW/mL입니다.`;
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
      sample_name:s.name, treatment_name:s.group, absorbance_values:exampleReadings(type,s.signal),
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
