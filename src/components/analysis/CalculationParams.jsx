import { useState } from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { curveUnit, standardUnits } from "@/utils/labPdfAbsorbance";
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
const unitField = options("std_unit","표준곡선 농도 단위","Standard concentration unit",standardUnits);
const calibrationParams = { fields: [slope, intercept, unitField] };
const tissue = { ...field("tissueMgPerMl","추출액의 건조 조직 상당량 (mg DW/mL)","Dry tissue equivalent of extract (mg DW/mL)","",true), optional:true };
const volume = (key,ko,en,value) => ({...field(key,ko,en,value,true), optional:value === ""});
const reaction = x => volume("reactionUl","총 반응 부피 (µL)","Total reaction volume (µL)",x);
const aliquot = x => volume("aliquotUl","효소 추출액 분주량 (µL)","Enzyme extract aliquot (µL)",x);
const sign = options("slopeConvention","A240/min 입력 방식","A240/min convention",[
  {value:"signed-decrease",ko:"시간 기울기 (감소할 때 음수)",en:"Signed slope (negative when falling)"},
  {value:"as-entered",ko:"입력값 그대로 (감소량을 양수로 입력)",en:"As entered (positive loss rate)"}
],"signed-decrease");
const antho = originalAnthocyaninDefaults;
const configs = {
  mda: { nested: true, fields: [{ ...pathlength, initial: DEFAULT_MDA_PATHLENGTH }] },
  chlorophyll_a_b: pigmentParams,
  carotenoid: pigmentParams,
  total_phenol: calibrationParams,
  total_flavonoid: calibrationParams,
  h2o2: { nested: true, fields: [{ ...slope, key: "a" }, { ...intercept, key: "b" }, field("vol", "추출 부피 (mL)", "Extract volume (mL)", 2, true), field("dw", "건물중 (g)", "Dry weight (g)", 0.02, true)] },
  dpph_scavenging: { fields: [field("dpph_control", "대조구 A517", "Control A517", "", true)] },
  anthocyanin: { nested: true, fields: [
    field("V", "추출 부피 V (mL)", "Extract volume V (mL)", antho.V, true),
    field("n", "희석배수 n", "Dilution factor n", antho.n, true),
    field("Mw", "분자량 Mw (g/mol)", "Molecular weight Mw (g/mol)", antho.Mw, true),
    field("epsilon", "몰 흡광계수 ε (L·mol⁻¹·cm⁻¹)", "Molar absorptivity ε (L·mol⁻¹·cm⁻¹)", antho.epsilon, true),
    field("m", "시료 무게 m (g)", "Sample mass m (g)", antho.m, true)
  ] },
  glucosinolate: { fields: [] },
  cat: { nested: true, fields: [sign, reaction(200), aliquot(3), tissue] },
  pod: { nested: true, fields: [reaction(199.9), aliquot(20), tissue] },
  sod: { nested: true, fields: [options("wavelength","기록된 판독 파장","Recorded wavelength",["517","560"]),
    field("light_control_abs","선택한 파장의 광조건 대조구 흡광도","Light-control absorbance at the selected wavelength","",true),aliquot(""), reaction(""),tissue] }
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
    if (parsed.aliquotUl && parsed.reactionUl && parsed.aliquotUl > parsed.reactionUl) {
      setStatus(en ? "The aliquot cannot exceed the total reaction volume." : "분주량이 총 반응 부피보다 클 수 없습니다.");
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
      {config === calibrationParams && <p>{en ? "C = (A − b) / a. Select the concentration unit used for the standards on your curve." : "C = (A − b) / a. 표준곡선의 농도축에 사용한 단위를 선택하세요."}</p>}
      {config === pigmentParams && <p>{en ? "The 90% methanol equations give extract concentrations directly in μg/mL." : "90% 메탄올용 식으로 추출액 농도(μg/mL)를 계산합니다."}</p>}
      {analysisType === "mda" && <p>{en ? "The default is a 1 cm cuvette. For plate readings, use the effective path length or enter 1 cm for instrument-normalized readings. Results are μM in the measured reaction mixture." : "기본값은 1 cm 큐벳입니다. 플레이트 측정값에는 실제 광경로 길이를, 장비가 1 cm로 보정한 값에는 1 cm를 입력하세요. 결과는 측정한 반응액의 농도(μM)입니다."}</p>}
      {["cat","pod"].includes(analysisType) && <p>{en ? "The lab equation gives activity per mL of extract. Enter its dry tissue equivalent to also report activity per mg DW." : "실험실 식으로 추출액 mL당 활성을 구합니다. mg DW당 활성도 표시하려면 추출액의 건조 조직 상당량을 입력하세요."} {analysisType === "cat" ? "(A240/min) × V × 1000 / (43.6 × v)" : "(A470/min) × V × 1000 / (26.6 × v)"}</p>}
      {analysisType === "cat" && <p>{en ? "For signed instrument slopes, a decrease is converted to its rate of loss (−slope). Excel time series always use this convention." : "시간 기울기는 감소 속도(−기울기)로 변환합니다. Excel 시간별 측정값에는 이 방식을 적용합니다."}</p>}
      {analysisType === "h2o2" && <p>{en ? "Use a calibration curve in mM. Dry-weight concentration is max(0, (A390 − b) / a) × V / DW." : "mM 단위의 표준곡선을 사용합니다. 건물중 기준 농도는 max(0, (A390 − b) / a) × V / DW입니다."}</p>}
      {analysisType === "sod" && <p>{en ? "The procedure states 560 nm and the printed equation says 517 nm. Select the wavelength used for both sample and control. For this recipe, a blank total volume uses 180 µL of reagents plus the entered extract aliquot." : "측정 절차에는 560 nm, 인쇄된 식에는 517 nm로 표기되어 있습니다. 시료와 대조구를 실제로 판독한 파장을 선택하세요. 총 반응 부피를 비우면 시약 180 µL에 입력한 추출액 분주량을 더합니다."}</p>}
      {preview ? <p role="status" className="plate-note">{curve
        ? <><strong>{en ? "Filled from Excel" : "Excel 검량선 자동 입력"}</strong>{" · "}{platePreview.fileName} / {platePreview.sheetName}{". "}{en
          ? "Adding samples saves these coefficients. To enter your own, turn off the file curve in the preview."
          : "시료를 추가하면 이 계수가 저장됩니다. 직접 입력하려면 미리보기에서 파일 검량선 사용을 해제하세요."}{curve.unitAssumed && (" " + (en ? "Confirm the concentration unit in your run record." : "표준 농도 단위를 실험 기록과 대조하세요."))}</>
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
