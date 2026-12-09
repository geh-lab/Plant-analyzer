import { LAB_PDF_METHOD, SCREENSHOT_METHOD, defaultAbsorbanceMethod, PREVIOUS_METHOD } from "./absorbanceMethods.js";

const COMMON_FIELDS = {
  chlorophyll_a_b: ["665.2", "652.4", "470"],
  carotenoid: ["470", "665.2", "652.4"],
  total_phenol: ["765"],
  total_flavonoid: ["415"],
  glucosinolate: ["425"],
  dpph_scavenging: ["517"],
  anthocyanin: ["530", "600"],
  h2o2: ["390"],
  mda: ["532", "600"]
};

const LABELS = {
  ko: {
    sampleSlope240: "Sample slope (ΔA240/min)",
    sampleSlope470: "Sample slope (ΔA470/min)",
    sampleA560: "Sample A560 (광조건)",
    sampleDarkBlank: "Sample dark blank A560 (선택)",
    optionalSuffix: "선택",
    examplePrefix: "예",
    emptyHint: "없으면 빈칸"
  },
  en: {
    sampleSlope240: "Sample slope (ΔA240/min)",
    sampleSlope470: "Sample slope (ΔA470/min)",
    sampleA560: "Sample A560 (light)",
    sampleDarkBlank: "Sample dark blank A560 (optional)",
    optionalSuffix: "optional",
    examplePrefix: "e.g.",
    emptyHint: "Leave blank if none"
  }
};

const labelForWavelength = (key) => `${key} nm`;

const baseField = (key) => ({
  key,
  label: labelForWavelength(key),
  shortLabel: key,
  placeholder: "0.000",
  optional: false,
  aliases: []
});

export const getMeasurementFields = (analysisType, lang = "ko", method = defaultAbsorbanceMethod(analysisType)) => {
  const text = LABELS[lang] || LABELS.ko;

  if (analysisType === "dpph_scavenging" && method === PREVIOUS_METHOD) {
    return [baseField("517"), { key: "sample_blank", label: lang === "en" ? "Sample blank A517 (optional)" : "시료 블랭크 A517 (선택)", shortLabel: "Blank A517", placeholder: "0.000", optional: true, aliases: ["blank_517"] }];
  }

  if (analysisType === "cat") {
    return [
      {
        key: "sample_slope",
        label: text.sampleSlope240,
        shortLabel: "ΔA240/min",
        placeholder: `${text.examplePrefix}: -0.050`,
        optional: false,
        aliases: ["240", "dA_min", "delta_A", "slope", "cat_sample_slope"]
      }, ...(method === SCREENSHOT_METHOD ? [{key:"h2o2_control_slope",label:lang==="en"?"H₂O₂ control slope (ΔA240/min, optional per sample)":"H₂O₂ 대조 기울기 (ΔA240/min, 시료별 선택)",shortLabel:"ΔA240/min control",optional:true,placeholder:text.emptyHint,aliases:["control_slope","H2O2_control_slope"]}] : [])
    ];
  }

  if (analysisType === "pod") {
    return [
      {
        key: "sample_slope",
        label: text.sampleSlope470,
        shortLabel: "ΔA470/min",
        placeholder: `${text.examplePrefix}: 0.050`,
        optional: false,
        aliases: ["470", "dA_min", "delta_A", "slope", "pod_sample_slope"]
      }, ...(method === SCREENSHOT_METHOD ? [{key:"blank_slope",label:lang==="en"?"Blank slope (ΔA470/min, optional per sample)":"블랭크 기울기 (ΔA470/min, 시료별 선택)",shortLabel:"ΔA470/min blank",optional:true,placeholder:text.emptyHint,aliases:["Blank_slope"]}] : [])
    ];
  }

  if (analysisType === "sod" && method === LAB_PDF_METHOD) {
    return ["560","517"].map(key => ({...baseField(key),optional:true,aliases:["A"+key],label:(lang === "en" ? "Measured sample A" : "시료 실측 A")+key}));
  }

  if (analysisType === "sod") {
    return [
      {
        key: "560",
        label: text.sampleA560,
        shortLabel: "A560",
        placeholder: `${text.examplePrefix}: 0.450`,
        optional: false,
        aliases: ["sample_abs", "sample_a560", "A560"]
      },
      {
        key: "sample_dark_blank",
        label: text.sampleDarkBlank,
        shortLabel: "Sample dark blank",
        placeholder: text.emptyHint,
        optional: true,
        aliases: ["560_dark_blank", "sample_dark", "sample_dark_abs", "sample_dark_a560"]
      }, ...(method === PREVIOUS_METHOD ? [{
        key: "endpoint_ul",
        label: lang === "en" ? "Undiluted extract equivalent at 50% inhibition (µL, optional)" : "50% 억제점의 원추출액 상당 부피 (µL, 선택)",
        shortLabel: "V₅₀ (µL)", placeholder: text.emptyHint, optional: true, aliases: ["V50"]
      }] : [])
    ];
  }

  const commonFields = (COMMON_FIELDS[analysisType] || []).map(baseField);
  if (["total_phenol", "total_flavonoid"].includes(analysisType) && commonFields[0]) {
    commonFields[0].aliases = ["Absorbance", "absorbance"];
  }
  if (analysisType === "mda") {
    for (const field of commonFields) {
      field.aliases = [`A${field.key}`, `A_${field.key}`, `${field.key} nm`];
      field.label = `A${field.key} (${field.key} nm)`;
    }
  }
  return commonFields;
};

export const getMeasurementKeys = (analysisType) => getMeasurementFields(analysisType).map(field => field.key);

export const getMeasurementLabel = (analysisType, key, lang = "ko") => {
  const fields = getMeasurementFields(analysisType, lang);
  const field = fields.find(item => item.key === key || item.aliases?.includes(key));
  return field?.shortLabel || field?.label || labelForWavelength(key);
};

export const getFieldValueFromRow = (row, field) => {
  const keys = [field.key, ...(field.aliases || [])];
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(row, key) && row[key] !== "") {
      return row[key];
    }
  }
  return "";
};
