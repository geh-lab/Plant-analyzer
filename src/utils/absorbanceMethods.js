// The original app used timestamps for row IDs. The subsequent Studio release
// wrote UUIDs, with a different set of equations. New records carry an explicit tag.
export const ORIGINAL_METHOD = 'plant-analyzer-original';
export const PREVIOUS_METHOD = 'studio-previous';
export const UNKNOWN_METHOD = 'unrecorded';
export const MDA_METHOD = 'mda-tbars';
export const LAB_PDF_METHOD = 'lab-absorbance-pdf';

export const SCREENSHOT_METHOD = 'lab-reference-equations';

const referenceAssays = new Set(['h2o2', 'chlorophyll_a_b', 'carotenoid', 'total_phenol', 'total_flavonoid', 'glucosinolate', 'dpph_scavenging', 'anthocyanin', 'cat', 'pod', 'sod']);
export function defaultAbsorbanceMethod(type) {
  if (type === 'mda') return MDA_METHOD;
  return referenceAssays.has(type) ? SCREENSHOT_METHOD : ORIGINAL_METHOD;
}

const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const originalId = /^\d{13}(?:-0\.\d+)?$/;

export function sampleCalculationMethod(sample) {
  const type = sample.analysis_type;
  if (type === 'mda') return MDA_METHOD;
  if ([SCREENSHOT_METHOD, LAB_PDF_METHOD, ORIGINAL_METHOD, PREVIOUS_METHOD, UNKNOWN_METHOD].includes(sample.calculation_method)) return sample.calculation_method;
  const unit = sample.unit;
  if ((type === 'anthocyanin' && unit === 'mg C3G eq./g DW') || (type === 'glucosinolate' && unit === 'mg SnE/g DW') || (type === 'sod' && unit === '% inhibition')) return PREVIOUS_METHOD;
  if ((type === 'anthocyanin' && unit === 'mg/g DW') || (type === 'glucosinolate' && unit === 'μmol/g DW') || (type === 'sod' && unit === 'unit/mg DW')) return ORIGINAL_METHOD;
  if (['glucosinolate', 'anthocyanin'].includes(type) && (sample.plate_import?.curve || sample.plate_import?.overrides?.std_a != null || sample.calibration_snapshot?.std_a != null)) return PREVIOUS_METHOD;
  if (uuid.test(sample.id)) return PREVIOUS_METHOD;
  if (originalId.test(sample.id)) return ORIGINAL_METHOD;
  if (sample.id != null || sample.result != null || sample.unit) return UNKNOWN_METHOD;
  return defaultAbsorbanceMethod(type);
}
