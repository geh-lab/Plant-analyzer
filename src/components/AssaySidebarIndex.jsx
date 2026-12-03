import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Combobox } from "glisse";
import { assayFigures } from "@/components/assay/assayFigures";
import { assayGroups, assayName } from "@/data/assayDirectory";
import { getProtocols } from "@/data/absorbanceProtocols";
import { pageUrl } from "@/data/workspaces";
import "./assayCombobox.css";

const normalize = text => String(text ?? "").normalize("NFKC").toLowerCase().replace(/[\s_·–-]+/g, "");
const protocols = [getProtocols("ko"), getProtocols("en")];
const aliases = { mda: ["말론디알데하이드", "malondialdehyde"], pod: ["POX"], sod: ["초과산화물 불균등화효소", "superoxide dismutase"] };
const ids = assayGroups.flatMap(group => group.keys);
const exactCodes = new Map(ids.flatMap(id => [id, assayFigures[id].code, ...(aliases[id] || [])].map(choice => [normalize(choice), id])));
const options = protocols.map((localized, lang) => ids.map(id => {
  const code = assayFigures[id].code;
  const terms = [id, code, ...(aliases[id] || [])];
  protocols.forEach((set, index) => {
    const method = set[id];
    terms.push(assayName(id, method, Boolean(index)), method.title, method.subtitle, method.unit,
      ...method.wavelengths.map(nm => nm + " nm"));
  });
  return {value:id, label:code + " · " + assayName(id, localized[id], Boolean(lang)), terms:terms.map(normalize)};
}));
function matches(item, query) {
  const search = normalize(query);
  if (exactCodes.has(search)) return item.value === exactCodes.get(search);
  return item.terms.some(term => term.includes(search));
}

export default function AssaySidebarIndex({ english, selected, isProtocolPage, onFollow, onReady }) {
  const items = options[Number(english)];
  const activeId = ids.includes(selected) ? selected : isProtocolPage ? ids[0] : null;
  const current = items.find(item => item.value === activeId)?.label || "";
  const [text, setText] = useState(current);
  const field = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const page = pageUrl("analysis", english);
  const label = english ? "Find an absorbance method" : "흡광도 분석법 검색";

  useEffect(() => { onReady(true); }, [onReady]);
  useEffect(() => { setText(current); }, [current]);
  useEffect(() => {
    const input = field.current;
    function beginSearch(event) {
      if (event.type === "beforeinput" && !event.inputType.startsWith("insert")) return;
      if (current && input.value === current && input.selectionStart === input.selectionEnd) {
        // Replace the displayed method on the first edit, including paste and Korean IME.
        input.setSelectionRange(0, input.value.length);
      }
    }
    input.addEventListener("beforeinput", beginSearch);
    input.addEventListener("compositionstart", beginSearch);
    return () => {
      input.removeEventListener("beforeinput", beginSearch);
      input.removeEventListener("compositionstart", beginSearch);
    };
  }, [current]);
  useEffect(() => {
    function closeOnHistoryChange() {
      const input = field.current;
      if (document.activeElement !== input || input.getAttribute("aria-expanded") !== "true") return;
      input.blur();
      // The mobile drawer restores focus to the main panel when history changes.
      if (!input.closest("dialog")) input.focus({preventScroll:true});
    }
    window.addEventListener("popstate", closeOnHistoryChange);
    return () => window.removeEventListener("popstate", closeOnHistoryChange);
  }, []);
  useLayoutEffect(() => {
    // The library's disclosure label is hard-coded in English.
    const toggle = field.current.closest(".lg-combobox")?.querySelector(".lg-combobox-toggle");
    toggle?.setAttribute("aria-label", english ? "Show absorbance methods" : "흡광도 분석법 보기");
  }, [english]);

  function choose(id) {
    if (!id) { setText(current); return; }
    onFollow?.();
    const search = "?selected=" + id;
    if (location.pathname !== page || location.search !== search) navigate({pathname:page, search});
  }
  function chooseCurrent(option) {
    // Glisse emits a value change only for a different item. Re-selecting the
    // current method can still open its protocol from a results workspace.
    if (activeId && option?.getAttribute("aria-selected") === "true") choose(activeId);
  }

  return <div className="app-assay-picker" onClickCapture={event => chooseCurrent(event.target.closest?.('[role=option]'))}>
    <Combobox ref={field} className="app-assay-combobox" size="md" aria-label={label} items={items} filter={matches}
      value={activeId} inputValue={text} onInputValueChange={setText} onValueChange={choose}
      placeholder={english ? "Method or wavelength" : "분석법 또는 파장"} empty={<span role="status">{english ? "No matching methods" : "일치하는 분석법이 없습니다"}</span>}
      onFocus={event => {
        const input = event.currentTarget;
        input.setSelectionRange(input.value.length, input.value.length);
      }}
      onKeyDown={event => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing && event.keyCode !== 229) {
          chooseCurrent(document.getElementById(event.currentTarget.getAttribute("aria-activedescendant")));
        }
      }}/>
  </div>;
}
