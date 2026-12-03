import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./Layout";
import { pageUrl } from "@/data/workspaces";
import "./route-transition.css";

function pageModule(importPage) {
  let snapshot = { Page: null, error: false };
  let request;
  const listeners = new Set();
  function update(value) {
    snapshot = value;
    listeners.forEach(notify => notify());
  }
  return {
    read: () => snapshot,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    load() {
      if (request || snapshot.Page) return;
      if (snapshot.error) update({ Page: null, error: false });
      request = importPage().then(
        module => update({ Page: module.default, error: false }),
        () => { request = undefined; update({ Page: null, error: true }); }
      );
    }
  };
}

function UnavailablePage({ english }) {
  return <div className="route-loading"><h1>{english ? "Page unavailable" : "페이지를 찾을 수 없습니다"}</h1>
    <Link to={pageUrl("mainhome", english)}>{english ? "Back to workspace" : "워크스페이스로 돌아가기"}</Link>
  </div>;
}

const home = pageModule(() => import("./MainHome"));
const routes = {
  "/": home, "/mainhome": home, "/mainhome_en": home,
  "/analysis": pageModule(() => import("./Analysis")), "/analysis_en": pageModule(() => import("./Analysis_en")),
  "/results": pageModule(() => import("./Results")), "/results_en": pageModule(() => import("./Results_en")),
  "/home": pageModule(() => import("./Home")), "/home_en": pageModule(() => import("./Home_en")),
  "/hplc": pageModule(() => import("./HPLC")), "/hplc_en": pageModule(() => import("./HPLC_en")),
  "/hplc_results": pageModule(() => import("./HPLC_Results")), "/hplc_results_en": pageModule(() => import("./HPLC_Results_en")),
  "/kjeldahl": pageModule(() => import("./Kjeldahl")), "/kjeldahl_en": pageModule(() => import("./Kjeldahl_en")),
  "/physiological": pageModule(() => import("./PhysiologicalMeasurement")), "/physiological_en": pageModule(() => import("./PhysiologicalMeasurement_en")),
  "/fp100": pageModule(() => import("./Fp100")), "/fp100_en": pageModule(() => import("./Fp100_en")),
  "/li6800": pageModule(() => import("./Li6800")), "/li6800_en": pageModule(() => import("./Li6800_en"))
};
const missing = { Page: UnavailablePage, error: false };
const unknownRoute = { read: () => missing, subscribe: () => () => {}, load() {} };
const pathnameOf = pathname => pathname.toLowerCase().replace(/\/+$/, "") || "/";

function preloadLink(event) {
  if (navigator.connection?.saveData || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest?.("a[href]");
  if (!link || link.origin !== window.location.origin || link.target === "_blank" || link.hasAttribute("download")) return;
  const route = routes[pathnameOf(link.pathname)];
  if (route && !route.read().error) route.load();
}

function RouteSurface({ location, previous }) {
  const root = useRef(null);
  const path = pathnameOf(location.pathname);
  const selected = /^\/analysis(_en)?$/.test(path) ? new URLSearchParams(location.search).get("selected") : null;
  const english = path.endsWith("_en");
  const Page = (routes[path] || unknownRoute).read().Page;
  useLayoutEffect(() => {
    const changedPage = previous.current && pathnameOf(previous.current.pathname) !== path;
    previous.current = location;
    if (!changedPage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const motion = root.current?.animate?.([{ opacity: .72 }, { opacity: 1 }], {
      duration: 170, easing: "cubic-bezier(.2,.7,.2,1)"
    });
    return () => motion?.cancel();
  }, [location, path, previous]);
  useLayoutEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [path, selected, location.hash]);

  return <div ref={root} className="route-surface">
    <Routes location={location}>
      <Route path={routes[path] ? path : "*"} element={<Page english={english}/>}/>
    </Routes>
  </div>;
}

function FirstPageLoading({ label }) {
  return <div className="route-placeholder" role="status">
    <span>{label}</span>
    <div className="route-placeholder-hero" aria-hidden="true"/>
    <div className="route-placeholder-tiles" aria-hidden="true"><i/><i/><i/></div>
  </div>;
}

function PagesContent() {
  const location = useLocation();
  const path = pathnameOf(location.pathname);
  const english = path.endsWith("_en");
  const page = path.slice(1).replace(/_en$/, "") || "mainhome";
  const destination = routes[path] || unknownRoute;
  const { Page, error } = useSyncExternalStore(destination.subscribe, destination.read);
  const previous = useRef(null);
  useEffect(() => { destination.load(); }, [destination]);
  const displayLocation = Page ? location : previous.current;
  const label = english ? "Opening page…" : "화면을 여는 중…";
  return <Layout page={page} english={english} onLinkIntent={preloadLink}>
    {error ? <div className="route-load-error" role="alert">
      <p>{english ? "This page couldn’t be loaded." : "화면을 불러오지 못했습니다."}</p>
      <button onClick={destination.load}>{english ? "Try again" : "다시 불러오기"}</button>
    </div> : <>
      {!Page && displayLocation && <div className="route-progress" role="status"><span className="sr-only">{label}</span></div>}
      {displayLocation
        ? <div className="route-outlet" aria-busy={!Page} inert={Page ? undefined : ""}>
            <RouteSurface location={displayLocation} previous={previous}/>
          </div>
        : <FirstPageLoading label={label}/>}
    </>}
  </Layout>;
}

export default function Pages() {
  return <BrowserRouter><PagesContent/></BrowserRouter>;
}
