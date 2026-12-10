export function sampleReplicate(sample) {
  const replicate = String(sample.replicate ?? '').trim();
  if (replicate) return replicate;
  // Older manual entries and CSV templates stored Rep1, Rep2, etc. in Sample Name.
  const name = String(sample.sample_name ?? '').trim();
  if (name === String(sample.treatment_name ?? '').trim() || name === sample.plate_import?.well) return '';
  return /^(?:rep(?:licate)?|반복)[\s._#-]*\d+$/i.test(name) ? name : '';
}

export function distinctSampleName(sample) {
  const name = String(sample.sample_name ?? '').trim();
  return name === String(sample.treatment_name ?? '').trim() || name === sampleReplicate(sample) ? '' : name;
}
