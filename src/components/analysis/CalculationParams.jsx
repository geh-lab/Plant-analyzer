import { useState } from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { curveUnit } from "@/utils/labPdfAbsorbance";
import { referenceMassUnits } from "@/utils/referenceAbsorbance";
import StudioSelect from "@/components/StudioSelect";
import { originalAnthocyaninDefaults } from "@/utils/originalAbsorbance";
import { DEFAULT_MDA_PATHLENGTH } from "@/utils/mda";
import "@/pages/assay.css";

const field = (key, ko, en, initial, positive = false, aliases = []) => ({ key, ko, en, initial, positive, aliases });
const pathlength = field("pathlength", "광경로 길이 (cm)", "Path length (cm)", 1, true, ["path_length", "l"]);
const slope = field("std_a", "검량선 기울기 (a)", "Calibration slope (a)", "");
const intercept = field("std_b", "검량선 절편 (b)", "Calibration intercept (b)", 0);
const pigmentParams = { fields: [] };
const options = (key, ko, en, choices, initial = "") => ({ ...field(key,ko,en,initial), choices });
const unitField = options("std_unit","표준곡선 농도 단위","Standard concentration unit",referenceMassUnits);
const calibrationParams = { fields: [slope, intercept, unitField] };
const dilution = field("dilutionFactor","희석배수 (DF)","Dilution factor (DF)",1,true);
const antho = originalAnthocyaninDefaults;
const configs = {
  mda: { nested: true, fields: [{ ...pathlength, initial: DEFAULT_MDA_PATHLENGTH }] },
  chlorophyll_a_b: pigmentParams,
  carotenoid: pigmentParams,
  total_phenol: calibrationParams,
  total_flavonoid: calibrationParams,
  h2o2: { nested: true, fields: [{ ...slope, key: "a" }, { ...intercept, key: "b" }, field("vol", "전체 추출 부피 (mL)", "Total extraction volume (mL)", 2, true), field("dw", "건물중 (g)", "Dry weight (g)", 0.02, true)] },
  dpph_scavenging: { fields: [field("dpph_control", "대조구 A517", "Control A517", "", true)] },
  anthocyanin: { nested: true, fields: [
    field("V", "전체 추출 부피 V (mL)", "Total extraction volume V (mL)", antho.V, true),
    field("n", "희석배수 n", "Dilution factor n", antho.n, true),
    field("Mw", "분자량 Mw (g/mol)", "Molecular weight Mw (g/mol)", antho.Mw, true),
    field("epsilon", "몰 흡광계수 ε (L·mol⁻¹·cm⁻¹)", "Molar absorptivity ε (L·mol⁻¹·cm⁻¹)", antho.epsilon, true),
    field("m", "시료 무게 m (g)", "Sample mass m (g)", antho.m, true)
  ] },
  glucosinolate: { fields: [] },
  cat: { nested: true, fields: [{ ...field("h2o2_control_slope","H₂O₂ 대조구 기울기 (ΔA240/min)","H₂O₂ control slope (ΔA240/min)",""), optional: true },pathlength,dilution] },
  pod: { nested: true, fields: [{ ...field("blank_slope","블랭크 기울기 (ΔA470/min)","Blank slope (ΔA470/min)",""), optional: true },pathlength,dilution] },
  sod: { nested: true, fields: [field("light_control_abs","광조건 대조구 A560","Light-control A560","",true),
    field("dark_blank_abs","암조건 블랭크 A560","Dark-blank A560",""),dilution] }
};

function fieldsFromParams(type, config, params) {
  const nested = config.nested ? params[type] || {} : params;
  const entries = config.fields.map(({ key, initial, aliases }) => {
    const recognizedKeys = [key, ...aliases];
    const saved = recognizedKeys.map(k => nested[k]).find(v => v !== undefined && v !== "" && v !== null);
    return [key, saved ?? initial];
  });
  return Object.fromEntries(entries);
}

const emptyParams = {};
export default function CalculationParams({ analysisType, onParamsChange, initialParams = emptyParams, platePreview = null, lang = "ko" }) {
  const en = lang === "en";
  const config = configs[analysisType];
  const [draft, setDraft] = useState({});
  const [status, setStatus] = useState("");
  if (!config) return null;
  const fields = config.fields;
  const defaults = fieldsFromParams(analysisType, config, initialParams);
  const curveKeys = analysisType === "h2o2" ? ["a", "b"] : ["std_a", "std_b"];
  const curveFields = fields.filter(f => curveKeys.includes(f.key));
  const otherFields = fields.filter(f => !curveKeys.includes(f.key));
  const preview = curveFields.length ? platePreview : null;
  const curve = preview?.applied && preview.calibration?.curve;
  const savedSource = curveFields.length ? initialParams.plateCalibrationSource : null;
  const curveVersion = JSON.stringify([defaults[curveKeys[0]], defaults[curveKeys[1]], savedSource?.savedAt ?? savedSource?.fileName]);
  const values = { ...defaults };
  for (const [key, edit] of Object.entries(draft)) {
    if (!curveKeys.includes(key) || edit.curveVersion === curveVersion) values[key] = edit.value;
  }
  if (curve) {
    values[curveKeys[0]] = curve.a; values[curveKeys[1]] = curve.b;
    values.std_unit = preview.calibration?.overrides?.std_unit || "";
  }

  function apply(e) {
    e.preventDefault();
    const parsed = {};
    for (const f of fields) {
      if (curve && (curveKeys.includes(f.key) || f.key === "std_unit")) continue;
      if (f.choices) {
        if (!f.choices.some(choice => (choice.value ?? choice) === values[f.key])) {
          setStatus(en ? "Select " + f.en.toLowerCase() + "." : f.ko + " 항목을 선택하세요."); return;
        }
        parsed[f.key] = values[f.key];
        continue;
      }
      if (f.optional && (values[f.key] === "" || values[f.key] == null)) { parsed[f.key] = null; continue; }
      const n = Number(values[f.key]);
      if (values[f.key] === "" || !Number.isFinite(n) || (f.positive && n <= 0)) {
        setStatus(en ? `Check ${f.en.toLowerCase()}. ${f.positive ? "Enter a value greater than zero." : "Enter a number."}` : `${f.ko} 값을 ${f.positive ? "0보다 큰 수로" : "숫자로"} 입력하세요.`);
        return;
      }
      parsed[f.key] = n;
    }
    if (curveFields.length && !curve && parsed[curveKeys[0]] === 0) {
      setStatus(en ? "Enter a nonzero calibration slope." : "검량선 기울기는 0이 될 수 없습니다.");
      return;
    }
    if (analysisType === "sod" && parsed.light_control_abs <= parsed.dark_blank_abs) {
      setStatus(en ? "Light-control absorbance must exceed the dark blank." : "광조건 대조구 흡광도가 암조건 블랭크보다 커야 합니다.");
      return;
    }
    const coefficientsChanged = !curve && curveKeys.some(key => Number(defaults[key]) !== parsed[key]);
    const knownUnit = curveUnit(savedSource?.curve?.unit);
    if (config === calibrationParams && !curve && !coefficientsChanged && knownUnit && knownUnit !== parsed.std_unit) {
      setStatus(en ? "The saved Excel curve uses " + knownUnit + ". Enter coefficients fitted in the selected unit."
        : "저장된 Excel 검량선은 " + knownUnit + " 단위입니다. 선택한 단위로 구한 계수를 입력하세요.");
      return;
    }
    const next = config.nested ? { ...initialParams, [analysisType]: { ...initialParams[analysisType], ...parsed } } : { ...initialParams, ...parsed };
    if (savedSource && coefficientsChanged) delete next.plateCalibrationSource;
    onParamsChange(next);
    setDraft({});
    setStatus(curve ? (en ? "Saved the other parameters. Adding samples will save the Excel curve." : "다른 계산 조건을 저장했습니다. Excel 검량선은 시료를 추가하면 저장합니다.") : (en ? "Parameters applied." : "분석 변수에 적용했습니다."));
  }
  function inputField(f) {
    const fromFile = Boolean(curve && (curveKeys.includes(f.key) || f.key === "std_unit"));
    const edit = value => { setDraft({ ...draft, [f.key]: {value, curveVersion} }); setStatus(en ? "Apply to update the results." : "결과에 반영하려면 적용을 누르세요."); };
    if (f.choices) return <label key={f.key}>{f[lang]}<StudioSelect aria-label={f[lang]} value={values[f.key] || ""} disabled={fromFile}
      options={f.choices.map(c=>({value:c.value ?? c,label:c[lang] ?? (f.key === "wavelength" ? c+" nm" : c)}))} placeholder={en ? "Select…" : "선택…"} onValueChange={edit}/></label>;
    const fieldValue = values[f.key];
    const shown = fromFile && Number.isFinite(fieldValue) ? Number(fieldValue.toPrecision(14)) : fieldValue;
    return <label key={f.key}>{f[lang]}<Input required={!f.optional} type="number" step="any" readOnly={fromFile} value={shown ?? ""} onChange={e => {
      edit(e.target.value);
    }}/></label>;
  }
  return (
    <form className="assay-form" onSubmit={apply}>
      {analysisType === "glucosinolate" && <p>{en ? "Glucosinolate (μmol/g) = 1.40 + 118.86 × A425." : "글루코시놀레이트 (μmol/g) = 1.40 + 118.86 × A425."}</p>}
      {analysisType === "anthocyanin" && <p>{en ? "Anthocyanin (mg/g)" : "안토시아닌 (mg/g)"} = (A530 − A600) × V × n × Mw / (ε × m)</p>}
      {config === calibrationParams && <p>{en ? "Use the concentration unit fitted on the standard curve. Express (A − b) / a in μg/mL, then divide by 10 to report mg/g." : "표준곡선을 구할 때 사용한 농도 단위를 선택하세요. (A − b) / a를 μg/mL로 환산한 뒤 10으로 나누면 함량(mg/g)입니다."}</p>}
      {config === pigmentParams && <p>{en ? "Chlorophyll a and b are expressed in mg/g. These same values enter (1000 × A470 − 1.91 × Chl a − 95.15 × Chl b) / 2250 for carotenoids." : "엽록소 a와 b를 mg/g 단위로 구합니다. 이 값을 (1000 × A470 − 1.91 × Chl a − 95.15 × Chl b) / 2250에 대입해 카로티노이드 함량을 계산합니다."}</p>}
      {analysisType === "mda" && <p>{en ? "The default is a 1 cm cuvette. For plate readings, use the effective path length or enter 1 cm for instrument-normalized readings. Results are μM in the measured reaction mixture." : "기본값은 1 cm 큐벳입니다. 플레이트 측정값에는 실제 광경로 길이를, 장비가 1 cm로 보정한 값에는 1 cm를 입력하세요. 결과는 측정한 반응액의 농도(μM)입니다."}</p>}
      {["cat","pod"].includes(analysisType) && <p>{analysisType === "cat" ? "(H₂O₂ control slope − sample slope) × 152.9 × DF / ℓ" : "(Sample slope − blank slope) × 0.0376 × DF / ℓ"}<br/>{en ? "Enter the control slope here, or enter it separately for each sample." : "대조 기울기는 여기에 입력하거나 각 시료에 따로 입력하세요."}</p>}
      {analysisType === "h2o2" && <p>{en ? "Use a calibration curve in mM. (A390 − b) / a × V / DW gives μmol/g DW. Enter a measured fresh weight per sample for μmol/g FW." : "mM 단위의 검량선을 사용합니다. (A390 − b) / a × V / DW로 μmol/g DW를 구합니다. μmol/g FW를 계산하려면 시료별로 측정한 생체중을 입력하세요."}</p>}
      {analysisType === "sod" && <p>{en ? "Subtract the dark blank from the light control. Correct the sample using its own dark blank when available, otherwise use the common dark blank. Activity = inhibition (%) × 0.02 × DF." : "광조건 대조구에서 암조건 블랭크를 뺍니다. 시료는 자체 암 블랭크로 보정하며, 없으면 공통 암 블랭크를 사용합니다. 활성 = 억제율(%) × 0.02 × DF."}</p>}
      {preview ? <p role="status" className="plate-note">{curve
        ? <><strong>{en ? "Filled from Excel" : "Excel 검량선 자동 입력"}</strong>{" · "}{platePreview.fileName} / {platePreview.sheetName}{". "}{en
          ? "Adding samples saves these coefficients. To enter your own, turn off the file curve in the preview."
          : "시료를 추가하면 이 계수가 저장됩니다. 직접 입력하려면 미리보기에서 파일 검량선 사용을 해제하세요."}{curve.unitAssumed && !curve.unitConfirmed && (" " + (en ? "Confirm the concentration unit in your run record." : "표준 농도 단위를 실험 기록과 대조하세요."))}</>
        : platePreview.calibration?.curve ? (en ? "The file curve is off. The fields below use your workspace settings." : "파일 검량선 사용을 해제했습니다. 아래 계수는 워크스페이스 계산 조건입니다.")
        : <><strong>{en ? "Excel curve unavailable. " : "Excel 검량선 없음. "}</strong>{platePreview.status?.reason?.[lang]}{" "}{en ? "Use verified coefficients here." : "검증한 기울기와 절편을 아래에 입력할 수 있습니다."}</>}</p>
        : savedSource && <p className="plate-note">{en ? "Saved Excel curve" : "저장된 Excel 검량선"} · {savedSource.fileName} / {savedSource.sheetName}</p>}
      {curveFields.length > 0 && <div className="assay-form-fields">{curveFields.map(inputField)}</div>}
      {otherFields.length > 0 && (preview ?
        <details className="plate-csv-help"><summary>{en ? "Other calculation settings" : "기타 계산 조건"}</summary>
          <div className="assay-form-fields">{otherFields.map(inputField)}</div>
        </details> : <div className="assay-form-fields">{otherFields.map(inputField)}</div>)}
      <div className="assay-form-tools">{fields.length > 0 && (!curve || Object.keys(draft).some(key => !curveKeys.includes(key))) && <Button type="submit" className="assay-form-submit"><Check/>{en ? "Apply parameters" : "분석 변수 적용"}</Button>}
        {status && <p role="status">{status}</p>}
      </div>
    </form>
  );
}
