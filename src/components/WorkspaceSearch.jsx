import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { defaultFilter } from "cmdk";
import { CornerDownLeft, FlaskConical, Leaf, Search, X } from "lucide-react";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { assayFigures } from "@/components/assay/assayFigures";
import { assayGroups, assayName } from "@/data/assayDirectory";
import { pageUrl, workspaces } from "@/data/workspaces";
import { getProtocols } from "@/data/absorbanceProtocols";
import { getHplcProtocol, getHplcProtocolEntries } from "@/data/hplcProtocols";
import { fpMethods } from "@/data/fp100Methods";
import "./workspace-search.css";

const methods = [getProtocols("ko"), getProtocols("en")];
const methodKeys = assayGroups.flatMap(group => group.keys);
const hplcMethods = getHplcProtocolEntries("ko");
const fluorescenceMethods = [fpMethods("ko"), fpMethods("en")];
const aliases = { mda: "말론디알데하이드", pod: "POX", sod: "초과산화물 불균등화효소" };
const normalize = text => text.normalize("NFKC").trim().toLowerCase();

function buildDirectory(english) {
  const lang = Number(english);
  const groups = [
    { name: english ? "Analysis tools" : "분석 도구", items: workspaces.map(tool => ({
      path: pageUrl(tool.id, english), title: tool.name[lang], keywords: [tool.id, ...tool.name, tool.english, tool.keywords],
      marker: tool.family === "physiology" ? <Leaf/> : <FlaskConical/>, detail: tool.id === "li6800" ? tool.english : "",
      excludeExact: tool.id === "fp100" ? fluorescenceMethods[0].map(method => method.id) : []
    })) },
    { name: english ? "FP100 protocols" : "FP100 측정법", searchOnly: true, items: fluorescenceMethods[lang].map((method, index) => ({
      path: pageUrl("fp100", english) + "?view=guide&method=" + method.id, title: method.title, marker: <Leaf/>,
      keywords: ["FP100", method.id, method.title, fluorescenceMethods[1 - lang][index].title]
    })) },
    { name: english ? "Absorbance methods" : "흡광도 분석법", items: methodKeys.map(id => {
      const method = methods[lang][id];
      const labels = methods.flatMap((all, index) => [assayName(id, all[id], Boolean(index)), all[id].title, all[id].subtitle]);
      const code = assayFigures[id].code;
      return { path: pageUrl("analysis", english) + "?selected=" + id, title: assayName(id, method, english), marker: code,
        detail: method.wavelengths.join(" / ") + " nm",
        keywords: [id, code, aliases[id], ...labels, ...method.wavelengths.map(nm => nm + " nm")] };
    }) },
    { name: english ? "HPLC methods" : "HPLC 분석법", items: hplcMethods.map(method => {
      const translated = getHplcProtocol(method.key, "en");
      return { path: pageUrl("hplc", english) + "?selected=" + method.key, title: english ? translated.title : method.title,
        marker: <FlaskConical/>, detail: method.badge,
        keywords: ["HPLC", method.key, method.title, translated.title, ...method.compounds, ...translated.compounds] };
    }) }
  ];
  for (const group of groups) {
    for (const item of group.items) item.keywords = item.keywords.filter(Boolean).map(normalize);
  }
  return groups;
}
const directories = [buildDirectory(false), buildDirectory(true)];

function filterDirectory(directory, query) {
  const term = normalize(query);
  if (!term) return directory.filter(group => !group.searchOnly);
  const wavelength = term.match(/^(\d+(?:\.\d+)?)\s*(?:nm|나노미터)$/);
  function score(item) {
    if (wavelength) return item.keywords.includes(wavelength[1] + " nm") ? 3 : 0;
    if (item.excludeExact?.includes(term)) return 0;
    if (item.keywords.includes(term)) return 3;
    if (item.keywords.some(word => word.includes(term))) return 2;
    return defaultFilter(normalize(item.title), term, item.keywords);
  }
  const ranked = directory.map(group => ({
    ...group,
    matches: group.items.map(item => ({ item, score: score(item) })).sort((a, b) => b.score - a.score)
  }));
  // Use fuzzy suggestions only when the directory has no literal match.
  const threshold = ranked.some(group => group.matches[0]?.score >= 2) ? 1 : 0;
  return ranked.filter(group => group.matches[0]?.score > threshold)
    .sort((a, b) => b.matches[0].score - a.matches[0].score)
    .map(group => ({ ...group, items: group.matches.filter(hit => hit.score > threshold).map(hit => hit.item) }));
}

export default function WorkspaceSearch({ english, open, onOpenChange, triggerRef }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const input = useRef(null);
  const navigating = useRef(false);
  const [selection, setSelection] = useState(null);
  const groups = useMemo(() => filterDirectory(directories[Number(english)], query), [english, query]);
  const activePath = selection || groups[0]?.items[0]?.path || "";
  function updateQuery(text) {
    setQuery(text);
    setSelection(null);
  }
  const title = english ? "Find an analysis" : "분석 도구 검색";

  function select(path) {
    navigating.current = true;
    onOpenChange(false);
    navigate(path);
  }

  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="app-finder-overlay"/>
      <Dialog.Content className="studio-palette app-finder"
        onOpenAutoFocus={event => { event.preventDefault(); input.current?.focus(); }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          (navigating.current ? document.getElementById("studio-main") : triggerRef.current)?.focus({ preventScroll: true });
        }}>
        <div className="app-finder-heading">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Close className="app-finder-close" aria-label={english ? "Close search" : "검색 닫기"}><X size={18}/></Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{english ? "Search by method, instrument or wavelength. Use the arrow keys to choose a result and Enter to open it." : "분석법, 장비, 파장으로 검색하세요. 방향키로 결과를 선택하고 Enter로 엽니다."}</Dialog.Description>
        <Command label={title} loop shouldFilter={false} value={activePath} onValueChange={setSelection}>
          <div className="app-finder-field">
            <CommandInput ref={input} value={query} onValueChange={updateQuery} aria-label={title} placeholder={english ? "Method, wavelength or instrument…" : "분석법, 파장 또는 기기명…"}/>
            {query && <button className="app-finder-clear" type="button" aria-label={english ? "Clear search" : "검색어 지우기"} onClick={() => {
              updateQuery("");
              input.current?.focus();
            }}><X size={14}/></button>}
          </div>
          <CommandList label={english ? "Search results" : "검색 결과"}>
            {!groups.length && <div className="app-finder-empty" role="status"><Search size={21} aria-hidden="true"/><strong>{english ? "No matching methods" : "일치하는 분석법이 없습니다"}</strong>
              <span>{english ? "Try an abbreviation such as MDA, or a wavelength such as 532 nm." : "MDA 같은 약어나 532 nm 같은 측정 파장으로 검색해 보세요."}</span>
            </div>}
            {groups.map(group => <CommandGroup key={group.name} heading={group.name}>
              {group.items.map(item => <CommandItem key={item.path} value={item.path} className="app-finder-item" onSelect={() => select(item.path)}>
                <span className="app-finder-mark" aria-hidden={typeof item.marker !== "string" || undefined}>{item.marker}</span>
                <span className="app-finder-name">{item.title}</span>
                {item.detail && <span className="app-finder-detail">{item.detail}</span>}
                <CornerDownLeft className="app-finder-enter" aria-hidden="true" size={14}/>
              </CommandItem>)}
            </CommandGroup>)}
          </CommandList>
        </Command>
        <div className="app-finder-keys" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd>{english ? "Navigate" : "이동"}</span>
          <span><kbd>↵</kbd>{english ? "Open" : "열기"}</span>
          <span><kbd>esc</kbd>{english ? "Close" : "닫기"}</span>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
