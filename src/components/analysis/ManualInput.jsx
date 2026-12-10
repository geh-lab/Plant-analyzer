import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readingFeedback } from "@/data/absorbanceRanges";
import { getMeasurementFields } from "@/utils/analysisFields";
import "@/pages/assay.css";

export default function ManualInput({ analysisType, onSaveSample, lang = "ko" }) {
  const en = lang === "en";
  const [group, setGroup] = useState("");
  const [replicate, setReplicate] = useState("");
  const [weight, setWeight] = useState("");
  const [readings, setReadings] = useState({});
  const [feedback, setFeedback] = useState("");
  const fields = getMeasurementFields(analysisType, lang);
  function save(e) {
    e.preventDefault();
    const treatment = group.trim();
    const replicateLabel = replicate.trim();
    if (!treatment || !replicateLabel) {
      setFeedback(en ? "Enter a treatment and replicate." : "처리구와 반복수를 입력하세요.");
      return;
    }
    const values = {};
    for (const field of fields) {
      const value = readings[field.key] ?? "";
      if (value === "" && field.optional) continue;
      if (value === "" || !Number.isFinite(Number(value))) return;
      values[field.key] = Number(value);
    }
    const sample = { treatment_name: treatment, sample_name: treatment, replicate: replicateLabel, analysis_type: analysisType, absorbance_values: values };
    if (analysisType === "h2o2" && weight) {
      if (Number(weight) <= 0) { setFeedback(en ? "Enter a positive fresh weight." : "생체중을 양수로 입력하세요."); return; }
      sample.weight = Number(weight);
    }
    onSaveSample(sample, false);
    setFeedback(en ? `Added ${treatment} · ${replicateLabel}.` : `${treatment} · ${replicateLabel} 시료를 추가했습니다.`);
    setReplicate("");
    setReadings({});
    setWeight("");
  }
  return (
    <form className="assay-form" onSubmit={save}>
      <div className="assay-form-fields">
        <label>{en ? "Treatment" : "처리구"}<Input required value={group} onChange={e => setGroup(e.target.value)} placeholder="Control" /></label>
        <label>{en ? "Replicate" : "반복수"}<Input required value={replicate} onChange={e => setReplicate(e.target.value)} placeholder="Rep1" /></label>
      </div>
      <div className="assay-form-fields">
        {fields.map(field => {
          const band = readingFeedback(analysisType, field.key, readings[field.key], en);
          const hintId = "measurement-band-" + field.key;
          return <div key={field.key}><label>{field.label}<Input required={!field.optional} type="number" step="any" inputMode="decimal" placeholder={field.placeholder} value={readings[field.key] ?? ""} aria-describedby={band ? hintId : undefined} onChange={e => setReadings({ ...readings, [field.key]: e.target.value })}/></label>
            {band && <small id={hintId} className="au-feedback" data-tone={band.tone}>{band.text}</small>}
          </div>;
        })}
        {analysisType === "h2o2" && <label>{en ? "Fresh weight (g, optional)" : "생체중 (g, 선택)"}<Input type="number" step="any" min="0" value={weight} onChange={e => setWeight(e.target.value)} /></label>}
      </div>
      {analysisType === "sod" && <p>{en ? "Use the light and dark controls measured at 560 nm. If no sample-specific dark blank is recorded, the reagent dark blank is used." : "560 nm에서 측정한 광 대조와 암 블랭크를 사용합니다. 시료의 암 블랭크를 비워 두면 시약 암 블랭크를 적용합니다."}</p>}
      <Button type="submit" className="assay-form-submit"><Plus/>{en ? "Add sample" : "시료 추가"}</Button>
      {feedback && <p role="status">{feedback}</p>}
    </form>
  );
}
