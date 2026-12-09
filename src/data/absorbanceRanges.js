// Laboratory discussion bands for individual wavelength readings. The boundaries
// describe signal size, not instrument specifications or assay acceptance limits.
export const absorbanceBands = [
  { max: .1, range: "A < 0.1", tone: "low", label: ["낮은 신호", "Low signal"], action: ["시료 신호가 블랭크 변동과 구분되는지 확인하세요. 배경 파장은 낮게 읽힐 수 있습니다.", "Compare the signal with blank variability. A background wavelength may legitimately read low."] },
  { max: .5, range: "0.1 ≤ A ≤ 0.5", tone: "preferred", label: ["목표 구간 예시", "Example target"], action: ["반복 판독의 편차를 확인하세요. 분석법에 별도 기준이 있으면 그 기준을 따릅니다.", "Check replicate precision. Use the assay’s own working range where one is specified."] },
  { max: 1, range: "0.5 < A ≤ 1.0", tone: "good", label: ["중간 신호", "Moderate signal"], action: ["같은 파장과 광경로에서 검증한 범위인지 확인하세요.", "Check the verified working range at this wavelength and optical path."] },
  { max: 1.5, range: "1.0 < A ≤ 1.5", tone: "check", label: ["직선성 확인", "Check linearity"], action: ["이 신호 크기에서 장비의 직선성과 반복 정밀도를 확인하세요.", "Verify instrument linearity and replicate precision at this signal level."] },
  { max: 2, range: "1.5 < A ≤ 2.0", tone: "dilute", label: ["희석 검토", "Review dilution"], action: ["검증 범위를 벗어나면 분석법에 맞게 시료를 희석해 다시 반응·측정하고 희석배수를 기록하세요.", "If outside the verified range, rerun the assay with an appropriate sample dilution and record the factor."] },
  { max: Infinity, range: "A > 2.0", tone: "high", label: ["고흡광 확인", "High absorbance"], action: ["투과율이 1% 미만입니다. 이 범위의 장비 성능과 분석법이 확인되어야 정량할 수 있습니다.", "Transmittance is below 1%. Check instrument performance and assay validity here before quantifying."] }
];

function readingNumber(raw) {
  if (typeof raw !== "number" && (typeof raw !== "string" || !raw.trim())) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function absorbanceBand(raw) {
  const a = readingNumber(raw);
  if (a === null) return null;
  return a < .1 ? absorbanceBands[0] : absorbanceBands.slice(1).find(band => a <= band.max);
}

const pigmentMethod = {
  label: ["엽록소·카로티노이드 · 3개 파장", "Pigments · three wavelengths"],
  note: ["96웰 플레이트에서 웰당 200 µL로 측정한 665.2·652.4·470 nm 신호를 각각 확인하세요. 문헌의 0.3–0.85 AU는 큐벳법의 참고 범위입니다. 플레이트 신호는 사용한 용매와 광경로에서 검증한 범위와 비교하세요.",
    "Inspect each wavelength (665.2, 652.4 and 470 nm) at 200 µL per well in the 96-well plate. The published 0.3–0.85 AU range refers to a cuvette method. Compare plate readings with the range verified for your solvent and optical path."],
  source: ["잎 색소 원법", "Leaf pigment method", "https://doi.org/10.1002/0471142913.faf0403s01"],
};

function standardCurve(label, wavelength, standard) {
  return {
    label: [label[0] + " · A" + wavelength, label[1] + " · A" + wavelength],
    note: [standard[0] + " 표준액과 시료의 A" + wavelength + "를 확인하고 검량 범위 안에서 정량하세요.",
      "Compare sample and " + standard[1] + " standard readings at " + wavelength + " nm within the measured calibration range."],
  };
}
const scopes = {
  chlorophyll_a_b: pigmentMethod,
  carotenoid: pigmentMethod,
  total_phenol: standardCurve(["총 페놀", "Phenolics"], "765", ["갈산", "gallic acid"]),
  total_flavonoid: standardCurve(["플라보노이드", "Flavonoids"], "415", ["퀘르세틴", "quercetin"]),
  glucosinolate: {
    label: ["글루코시놀레이트 · A425", "Glucosinolates · A425"],
    note: ["425 nm 판독값으로 1.40 + 118.86 × A425를 계산합니다.", "Use the 425 nm reading in 1.40 + 118.86 × A425."],
  },
  h2o2: standardCurve(["과산화수소", "Peroxide"], "390", ["같은 KI 조건의 H₂O₂", "matched H₂O₂/KI"]),
  mda: {
    label: ["MDA · A532와 A600 각각", "MDA · individual A532 and A600"],
    note: ["각 파장을 따로 확인하세요. 배경 파장인 A600은 낮을 수 있습니다. A532 − A600은 광경로를 반영해 MDA 당량으로 환산하고, 유색 시료는 532 nm에서 색소 간섭도 확인합니다.",
      "Check each wavelength separately. The background reading A600 may be low. Use A532 − A600 and the optical path for MDA equivalents. Check pigmented extracts for interference at 532 nm."],
    source: ["MDA 색소 간섭 연구", "MDA pigment interference", "https://doi.org/10.1007/s004250050524"],
  },
  anthocyanin: {
    label: ["안토시아닌 · A530과 A600 각각", "Anthocyanins · individual A530 and A600"],
    note: ["1% HCl-MeOH 추출액의 A530과 A600을 각각 확인하세요. 함량 계산에는 A530 − A600을 사용합니다.", "Inspect A530 and A600 of the 1% HCl-MeOH extract separately. Use A530 − A600 to calculate the content."],
  },
  cat: {
    label: ["CAT · 시간별 A240", "CAT · A240 over time"],
    note: ["A240의 초기 감소 구간을 확인하세요. 같은 구간에서 H₂O₂ 대조구 기울기 − 시료 기울기로 보정합니다.", "Inspect the initial decrease in A240. Over the same time window, subtract the sample slope from the H₂O₂ control slope."],
  },
  pod: {
    label: ["POD · 시간별 A470", "POD · A470 over time"],
    note: ["A470의 초기 증가 구간을 확인하세요. 같은 구간에서 시료 기울기 − PBS 블랭크 기울기로 보정합니다.", "Inspect the initial rise in A470. Over the same time window, subtract the PBS blank slope from the sample slope."],
  },
  sod: {
    label: ["SOD · 광 대조구와 시료", "SOD · light control and sample"],
    note: ["560 nm에서 광 대조구와 시료를 판독하세요. 광 대조구에서는 암조건 블랭크를 빼고, 시료에는 시료 암조건 블랭크 또는 공통 암조건 블랭크를 적용합니다.", "Read the light control and sample at 560 nm. Subtract the dark blank from the control and the sample dark blank (or common dark blank) from the sample."],
  },
  dpph_scavenging: {
    label: ["DPPH · 시료·대조구 A517", "DPPH · sample and control A517"],
    note: ["동일한 반응 시간에 시료·대조구의 A517을 확인하세요. 두 흡광도의 비율로 DPPH 소거율(%)을 계산합니다.",
      "Inspect sample and control A517 at the same endpoint. Compare the sample absorbance with the DPPH control. This ratio determines scavenging (%)."],
  },
};
const genericScope = {
  label: ["개별 파장 판독 (AU)", "Individual wavelength readings (AU)"],
  note: ["블랭크 변동과 반복 판독의 정밀도를 확인하고 분석법에서 검증한 범위로 정량하세요.",
    "Check blank variability, replicate precision and the working range established for the assay."],
};

export function absorbanceScope(analysisType) {
  return Object.hasOwn(scopes, analysisType) ? scopes[analysisType] : genericScope;
}

// Inline feedback describes the entered reading only. Blanks, slopes and volumes
// are separate fields; the 600 nm reference can legitimately approach zero.
export function readingFeedback(analysisType, fieldKey, raw, en = false) {
  if (!/^\d+(?:\.\d+)?$/.test(fieldKey)) return null;
  const band = absorbanceBand(raw);
  if (!band) return null;
  if (fieldKey === "600" && ["mda", "anthocyanin"].includes(analysisType) && band.tone === "low") {
    return { tone: "low", text: en ? "Background wavelength · compare with the blank" : "배경 파장 · 블랭크와 비교" };
  }
  if (["chlorophyll_a_b", "carotenoid"].includes(analysisType) && ["665.2", "652.4"].includes(fieldKey)) {
    return { tone: band.tone, text: en ? "Red band · check the verified plate range. The 0.3–0.85 AU reference is for cuvettes." : "적색부 신호를 검증된 플레이트 범위와 비교하세요. 0.3–0.85 AU는 큐벳법 참고값입니다." };
  }
  return { tone: band.tone, text: (en ? "Lab guide · " : "실험실 참고 · ") + band.label[Number(en)] + " · " + band.range + " AU" };
}
