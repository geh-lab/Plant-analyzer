import { useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Beaker, BookOpen, Calculator, ChartNoAxesCombined, ChevronDown, FlaskConical, Microscope, TestTube } from "lucide-react";
import { pageUrl } from "@/data/workspaces";
import PageReturnLinks from "@/components/PageReturnLinks";
import { getProtocols } from "@/data/absorbanceProtocols";
import { Button } from "@/components/ui/button";
import { assayGroups } from "@/data/assayDirectory";
import AssayFigureBench from "@/components/assay/AssayFigureBench";
import { ReagentInventory, ReagentPreparation, ReagentStorage } from "@/components/assay/AssayReagents";
import { getAssayReagents } from "@/data/assayReagents";
import { assayFigures, specimenSources } from "@/components/assay/assayFigures";
import AbsorbanceGuide from "@/components/analysis/AbsorbanceGuide";
import DilutionPlanner from "@/components/analysis/DilutionPlanner";
import "./assay.css";
import "./protocolCards.css";

const methodIcons = {
  total_phenol: Beaker, total_flavonoid: FlaskConical, glucosinolate: Microscope,
  dpph_scavenging: Calculator, cat: FlaskConical, pod: Beaker, sod: Microscope, h2o2: Calculator,
};

function AssayDilutions({ id, config, en }) {
  const [drafts, setDrafts] = useState({});
  if (!config) return null;
  function editDraft(patch) {
    setDrafts(current => ({ ...current, [id]: { ...current[id], ...patch } }));
  }
  return <section className="method-planner" aria-labelledby="dilution-heading">
    <h3 id="dilution-heading"><ChartNoAxesCombined size={19} aria-hidden="true"/>{config.title || (en ? "Standard dilution planner" : "표준액 희석 계산기")}</h3>
    <DilutionPlanner config={config} en={en} draft={drafts[id]} onEdit={editDraft}/>
  </section>;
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
  const MethodIcon = methodIcons[id] || TestTube;
  const reagents = getAssayReagents(id, en ? "en" : "ko");
  const specimenSource = specimenSources[id];
  return (
    <article style={{ "--method-ink": figure.ink, "--method-tint": figure.tint }} className="assay-detail" aria-labelledby="protocol-title">
      <header className="assay-detail-head" ref={header}>
        <div className="protocol-heading">
          <span className="protocol-symbol" aria-hidden="true"><MethodIcon size={25}/></span>
          <div>
            <h2 id="protocol-title">{p.title}</h2>
            {p.subtitle && p.subtitle !== p.title && <p lang="en">{p.subtitle}</p>}
          </div>
          <Button asChild className="assay-start"><Link to={`/results${en ? "_en" : ""}?analysis_type=${id}`}>{en ? "Analyze samples" : "분석하기"} <ArrowRight size={16} aria-hidden="true"/></Link></Button>
        </div>
      </header>
      <div className="method-panels">
        <div className="method-layout">
          <div className="method-stack">
            <section id="method-procedure" tabIndex={-1} className="method-block method-procedure" aria-labelledby="method-procedure-heading">
              <h3 id="method-procedure-heading"><TestTube size={18} aria-hidden="true"/>{en ? "Experimental protocol" : "실험 프로토콜"}</h3>
              <ol>{p.protocol.map((step, i) => <li key={i}>{step}</li>)}</ol>
              {p.optionalFiltration && <p className="protocol-note">{p.optionalFiltration}</p>}
            </section>
            <section className="method-block method-calculations" aria-labelledby="method-calculations-heading">
              <h3 id="method-calculations-heading"><Calculator size={18} aria-hidden="true"/>{en ? "Calculation formulas" : "계산 공식"}</h3>
              <div className="assay-equations">{p.formulas.map((item, i) => <div key={i}>{item}</div>)}</div>
              {p.interpretation && <p>{p.interpretation}</p>}
            </section>
            <section className="method-block method-wavelengths">
              <h3><Microscope size={18} aria-hidden="true"/>{en ? "Measurement wavelengths" : "측정 파장"}</h3>
              <ul>{p.wavelengths.map(wavelength => <li key={wavelength}>{wavelength} nm</li>)}</ul>
            </section>
          </div>
          <div className="method-stack">
            <ReagentPreparation guide={reagents} en={en}/>
            <ReagentStorage handling={reagents?.handling || p.storage_conditions} en={en}/>
          </div>
        </div>
        <AssayDilutions id={id} config={p.standard_curve_config} en={en}/>
        {p.references?.length > 0 && <section className="method-block assay-references" aria-labelledby="method-references-heading">
          <h3 id="method-references-heading"><BookOpen size={18} aria-hidden="true"/>{en ? "References" : "참고문헌"}</h3>
          <ul>{p.references.map(ref => <li key={ref.citation}>
            <span>{ref.citation}</span>
            {ref.note && <p>{ref.note}</p>}
            {ref.href && <a href={ref.href} target="_blank" rel="noreferrer">{/\.pdf$/i.test(ref.href) ? "PDF" : en ? "Source" : "원문"}<ArrowUpRight size={12} aria-hidden="true"/></a>}
            {ref.doi && <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noreferrer">DOI {ref.doi}<ArrowUpRight size={12} aria-hidden="true"/></a>}
          </li>)}</ul>
        </section>}
        <AbsorbanceGuide en={en} analysisType={id} compact/>
      </div>
      <div className="assay-appendix">
        <details key={id + "-figures"} className="method-illustrations">
          <summary>{en ? "Assay and plant material diagrams" : "측정 원리와 식물 시료 모식도"}<ChevronDown size={16} aria-hidden="true"/></summary>
          <AssayFigureBench id={id} en={en}/>
          {specimenSource && <p>{en ? "Plant diagram source" : "식물 시료 모식도 출처"} · <a href={specimenSource.href || `https://doi.org/${specimenSource.doi}`} target="_blank" rel="noreferrer">{specimenSource.citation}<ArrowUpRight size={12} aria-hidden="true"/></a></p>}
        </details>
        {p.reagents?.length > 0 && <details key={id + "-reagents"}>
          <summary>{en ? "Reagent list" : "필요 시약 목록"}<ChevronDown size={16} aria-hidden="true"/></summary>
          <ReagentInventory reagents={p.reagents}/>
        </details>}
        {p.writing_guide && <details><summary>{p.writing_guide.title}<ChevronDown size={16} aria-hidden="true"/></summary>{p.writing_guide.content.map((entry, i) => <p key={i}>{entry.text} {entry.note}</p>)}</details>}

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
