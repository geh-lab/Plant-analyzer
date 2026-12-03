import { useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const tag = "gehPlantHistory";
const storagePrefix = "geh.plant.history.";

function storedEntries(scope) {
  try {
    const entries = JSON.parse(sessionStorage.getItem(storagePrefix + scope));
    return Array.isArray(entries) ? entries : [];
  } catch { return []; }
}

function saveEntries(scope, entries) {
  try { sessionStorage.setItem(storagePrefix + scope, JSON.stringify(entries)); } catch { /* History still works for this visit. */ }
}

// Mark only entries reached inside this app. Browser history.length also counts other sites.
function syncEntry(previous, action, location) {
  const mark = window.history.state?.[tag];
  let scope, index, entries;
  if (mark && typeof mark.scope === "string" && Number.isSafeInteger(mark.index) && mark.index >= 0) {
    ({ scope, index } = mark);
    entries = previous?.scope === scope ? [...previous.entries] : storedEntries(scope);
    if (!previous && !window.navigation && performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
      entries.length = Math.min(entries.length, index + 1);
    }
  } else if (previous && (action !== "POP" || previous.path === location.pathname + location.search)) {
    scope = previous.scope;
    index = action === "REPLACE" ? previous.index : previous.index + 1;
    entries = action === "REPLACE" ? [...previous.entries] : previous.entries.slice(0, index);
  } else {
    scope = crypto.randomUUID?.() || Math.random().toString(36).slice(2);
    index = 0;
    entries = [];
  }
  entries[index] = window.navigation?.currentEntry?.key || true;
  if (!mark || mark.scope !== scope || mark.index !== index) {
    window.history.replaceState({ ...window.history.state, [tag]: { scope, index } }, "");
  }
  saveEntries(scope, entries);
  return { scope, index, entries, path: location.pathname + location.search };
}

function canMove(trail, delta) {
  const destination = trail?.entries[trail.index + delta];
  if (!destination) return false;
  const nav = window.navigation;
  if (typeof destination !== "string" || !nav?.currentEntry) return true;
  return nav.entries().some(entry => entry.index === nav.currentEntry.index + delta && entry.key === destination);
}

export default function HistoryNavigation({ english }) {
  const location = useLocation();
  const action = useNavigationType();
  const navigate = useNavigate();
  const latest = useRef(null);
  const pending = useRef(false);
  const [available, setAvailable] = useState([false, false]);

  useLayoutEffect(() => {
    const trail = syncEntry(latest.current, action, location);
    latest.current = trail;
    pending.current = false;
    function refresh(event) {
      // A document restored from the browser cache can have a new external forward branch.
      if (event?.persisted && !window.navigation) {
        trail.entries.length = trail.index + 1;
        saveEntries(trail.scope, trail.entries);
      }
      setAvailable([canMove(trail, -1), canMove(trail, 1)]);
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, [location, action]);

  function go(delta) {
    if (pending.current || !canMove(latest.current, delta)) return;
    pending.current = true;
    navigate(delta);
  }

  return <div className="app-history" role="group" aria-label={english ? "Browsing history" : "방문 기록"}>
    <button type="button" aria-label={english ? "Go back" : "이전 화면"} title={english ? "Go back" : "이전 화면"}
      disabled={!available[0]} onClick={() => go(-1)}><ChevronLeft size={19} aria-hidden="true"/></button>
    <button type="button" aria-label={english ? "Go forward" : "다음 화면"} title={english ? "Go forward" : "다음 화면"}
      disabled={!available[1]} onClick={() => go(1)}><ChevronRight size={19} aria-hidden="true"/></button>
  </div>;
}
