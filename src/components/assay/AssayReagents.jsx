import { Beaker, ExternalLink, Info } from "lucide-react";
import "./assayReagents.css";

export function ReagentInventory({ reagents }) {
  return <ul>{reagents.map(reagent => <li key={reagent}>{reagent}</li>)}</ul>;
}

export function ReagentPreparation({ guide, en }) {
  if (!guide?.recipes?.length) return null;
  return <section className="method-block method-preparation" aria-labelledby="method-preparation-heading">
    <h3 id="method-preparation-heading"><Beaker size={18} aria-hidden="true"/>{en ? "Reagent preparation" : "시약 제조법"}</h3>
    <dl className="method-recipes">
      {guide.recipes.map(({ name, prep }) => <div key={name} data-mixture={/반응\s*혼합물|reaction mix/i.test(name) || undefined}><dt>{name}</dt><dd>{prep}</dd></div>)}
    </dl>
    {guide.note && <p>{guide.note}</p>}
    {guide.sources?.length > 0 && <div className="method-reagent-sources" aria-label={en ? "Preparation sources" : "시약 조제 출처"}>
      {guide.sources.map(({ name, url }) => <a key={url} href={url} target="_blank" rel="noreferrer">{name}<ExternalLink size={12} aria-hidden="true"/></a>)}
    </div>}
  </section>;
}

export function ReagentStorage({ handling, en }) {
  if (!handling?.length) return null;
  return <section className="method-block method-storage" aria-labelledby="method-storage-heading">
    <h3 id="method-storage-heading"><Info size={18} aria-hidden="true"/>{en ? "Storage and handling" : "시약별 보관 조건"}</h3>
    <ul>{handling.map(note => {
      const separator = note.indexOf(":");
      return <li key={note}>{separator < 0 ? note : <><strong>{note.slice(0, separator + 1)}</strong>{note.slice(separator + 1)}</>}</li>;
    })}</ul>
  </section>;
}
