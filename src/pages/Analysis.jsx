import { useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { pageUrl } from "@/data/workspaces";
import PageReturnLinks from "@/components/PageReturnLinks";
import { getProtocols } from "@/data/absorbanceProtocols";
import { Button } from "@/components/ui/button";
import { assayGroups, assayName } from "@/data/assayDirectory";
import AssayFigureBench from "@/components/assay/AssayFigureBench";
import { ReagentInventory, ReagentPreparation, ReagentStorage } from "@/components/assay/AssayReagents";
import { getAssayReagents } from "@/data/assayReagents";
import { assayFigures, specimenSources } from "@/components/assay/assayFigures";
import AbsorbanceGuide from "@/components/analysis/AbsorbanceGuide";
import DilutionPlanner from "@/components/analysis/DilutionPlanner";
import "./assay.css";

function AssayDilutions({ id, config, en }) {
  const [drafts, setDrafts] = useState({});
  if (!config) return null;
  function editDraft(patch) {
    setDrafts(current => ({ ...current, [id]: { ...current[id], ...patch } }));
  }
  return <details className="method-planner">
    <summary><h3>{en ? "Standard dilution planner" : "표준액 희석 계산기"}</h3><ChevronDown size={17} aria-hidden="true"/></summary>
    {(id === "total_phenol" || id === "total_flavonoid") && <p>{en ? "The stock concentration shown here is an example from the original calculator. Use this plan only when it matches your stock." : "표시된 원액 농도는 기존 희석 계산기의 예시입니다. 실제 원액 농도가 같을 때 이 분주량을 사용하세요."}</p>}
    <DilutionPlanner config={config} en={en} draft={drafts[id]} onEdit={editDraft}/>
  </details>;
}

function ProtocolDetails({ id, protocol: p, en }) {
  const header = useRef(null);
  const previousId = useRef(id);
  useLayoutEffect(() => {
    if (id === previousId.current) return;
    previousId.current = id;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !header.current?.animate) return;
    const reveal = header.current.animate(
      [{ opacity: .65 }, { opacity: 1 }],
      { duration: 180, easing: "cubic-bezier(.2,.7,.3,1)" }
    );
    const cancel = () => reveal.cancel();
    motion.addEventListener("change", cancel);
    return () => {
      motion.removeEventListener("change", cancel);
      cancel();
    };
  }, [id]);
  const figure = assayFigures[id];
  const reagents = getAssayReagents(id, en ? "en" : "ko");
  const references = [...(p.references || [])];
  if (specimenSources[id]) references.push({
    ...specimenSources[id], note: en ? "Source for the plant material diagram." : "식물 시료 모식도의 근거 자료입니다."
  });
  return (
    <article style={{ "--method-ink": figure.ink, "--method-tint": figure.tint }} className="assay-detail" aria-labelledby="protocol-title">
      <header className="assay-detail-head" ref={header}>
        <div className="assay-detail-intro">
          <h2 id="protocol-title"><span className="assay-detail-code">{id === "h2o2" ? <>H<sub>2</sub>O<sub>2</sub></> : figure.code}</span><span className="assay-detail-name">{assayName(id, p, en)}</span></h2>
          <div className="assay-detail-tools">
            <dl className="assay-detail-measure">
              <div><dt>{en ? "Wavelength" : "측정 파장"}</dt><dd>{p.wavelengths.join(" / ")} nm</dd></div>
              <div><dt>{en ? "Output" : "결과 단위"}</dt><dd>{p.unit}</dd></div>
            </dl>
            <Button asChild className="assay-start"><Link to={`/results${en ? "_en" : ""}?analysis_type=${id}`}>{en ? "Analyze samples" : "시료 분석하기"} <ArrowRight size={16} aria-hidden="true"/></Link></Button>
            <nav className="method-quick-links" aria-label={en ? "On this assay page" : "이 분석의 바로가기"}>
              <a className="method-jump" href="#method-procedure">{en ? "Measurement steps" : "실험 방법"}<ChevronDown size={13} aria-hidden="true"/></a>
              <a className="method-jump" href="#absorbance-reliability" onClick={() => {
                const ranges = document.querySelector("#absorbance-reliability details");
                if (ranges) ranges.open = true;
              }}>{en ? "Reliability guide" : "측정 신뢰도"}<ChevronDown size={13} aria-hidden="true"/></a>
            </nav>
          </div>
        </div>
        <AssayFigureBench id={id} en={en}/>
      </header>
      <div className="method-panels">
        <div className="method-layout">
          <AbsorbanceGuide en={en} analysisType={id} compact/>
          <div className="method-stack">
            <section id="method-procedure" tabIndex={-1} className="method-block method-procedure" aria-labelledby="method-procedure-heading">
              <h3 id="method-procedure-heading">{en ? "Measurement procedure" : "실험 방법"}</h3>
              {p.sourceReadout && <p>{p.sourceReadout}</p>}
              <ol>{p.protocol.map((step, i) => <li key={i}>{step}</li>)}</ol>
            </section>
            <ReagentPreparation guide={reagents} en={en}/>
          </div>
          <div className="method-stack">
            <ReagentInventory reagents={p.reagents} en={en}/>
            <ReagentStorage handling={reagents?.handling || p.storage_conditions} en={en}/>
            <section className="method-block method-calculations" aria-labelledby="method-calculations-heading">
              <h3 id="method-calculations-heading">{en ? "Calculations and interpretation" : "계산식과 결과 해석"}</h3>
              <div className="assay-equations">{p.formulas.map((item, i) => <div key={i}>{item}</div>)}</div>
              {p.interpretation && <p>{p.interpretation}</p>}
            </section>
          </div>
        </div>
      </div>
      <AssayDilutions id={id} config={p.standard_curve_config} en={en}/>
      <div className="assay-appendix">
        {p.writing_guide && <details><summary>{p.writing_guide.title}<ChevronDown size={16} aria-hidden="true"/></summary>{p.writing_guide.content.map((entry, i) => <p key={i}>{entry.text} {entry.note}</p>)}</details>}
        {references.length > 0 && <details className="assay-references">
          <summary>{en ? "References" : "참고 자료"}<ChevronDown size={16} aria-hidden="true"/></summary>
          <ul>{references.map(ref => (
            <li key={ref.citation}>
              <span>{ref.citation}</span>
              {ref.note && <p>{ref.note}</p>}
              <div>
                {ref.href && <a href={ref.href} target="_blank" rel="noreferrer">{/\.pdf$/i.test(ref.href) ? "PDF" : en ? "Source" : "원문"}<ArrowUpRight size={12} aria-hidden="true"/></a>}
                {ref.doi && <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noreferrer">DOI<ArrowUpRight size={12} aria-hidden="true"/></a>}
              </div>
            </li>
          ))}</ul>
        </details>}
      </div>
    </article>
  );
}

export default function Analysis({ lang = "ko" }) {
  const en = lang === "en";
  const protocols = getProtocols(lang);
  const [params] = useSearchParams();
  const requested = params.get("selected");
  const selected = Object.hasOwn(protocols, requested) ? requested : assayGroups[0].keys[0];
  return (
    <section className="assay-page assay-method-page">
      <div className="assay-wrap">
        <header className="assay-page-location">
          <h1>{en ? "Absorbance assays" : "흡광도 분석"}</h1>
          <PageReturnLinks en={en} parentTo={pageUrl("home", en)} parentLabel={en ? "Back to instruments" : "기기 분석 목록으로"}/>
        </header>
        <ProtocolDetails id={selected} protocol={protocols[selected]} en={en} />
      </div>
    </section>
  );
}
