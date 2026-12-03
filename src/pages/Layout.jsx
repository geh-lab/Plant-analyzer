import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ArrowUpRight, ChartNoAxesCombined, Globe2, PanelLeft, Search, X, Youtube } from "lucide-react";
import AppearanceSettings from "@/components/AppearanceSettings";
import HeaderNavigation from "@/components/HeaderNavigation";
import HistoryNavigation from "@/components/HistoryNavigation";
import { pageUrl } from "@/data/workspaces";
import { copyWithAttribution, labHomepage } from "@/utils/copyAttribution";
import "./app-shell.css";

const WorkspaceSearch = lazy(() => import("@/components/WorkspaceSearch"));
const sidebarKey = "geh-plant.sidebar.collapsed";
const mobileLayout = "(max-width: 960px)";
const commandKey = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform) ? "⌘ K" : "Ctrl K";
const youtubeChannel = "https://www.youtube.com/channel/UCm8LNOlblBcd1Giwsm6R_aw";
const titles = {
  mainhome: ["홈", "Home"], home: ["기기 분석", "Instrumental analysis"],
  analysis: ["흡광도 분석", "Absorbance"], results: ["흡광도 분석 결과", "Absorbance results"],
  hplc: ["HPLC 분석", "HPLC analysis"], hplc_results: ["HPLC 분석 결과", "HPLC results"],
  kjeldahl: ["켈달 질소 분석", "Kjeldahl nitrogen"], physiological: ["생리 계측", "Plant physiology"],
  fp100: ["FP100 엽록소 형광", "FP100 chlorophyll fluorescence"],
  li6800: ["LI-6800 광합성 측정", "LI-6800 photosynthesis"]
};

function SidebarBrand({ english, onFollow }) {
  const homeLabel = english ? "Plant Analyzer home" : "Plant Analyzer 홈";
  return <Link className="app-sidebar-brand" to={pageUrl("mainhome", english)} onClick={onFollow} aria-label={homeLabel} title={homeLabel}>
    <img src="/geh-logo.webp" alt="" width="37" height="37"/>
    <div><strong>GEH Lab</strong><span>Plant Analyzer</span></div>
  </Link>;
}

function SidebarSearch({ english, onClick, open }) {
  const label = english ? "Search" : "검색";
  return <button type="button" className="app-rail-search" onClick={onClick} aria-label={label}
    title={label + " (/)"} aria-keyshortcuts="/" aria-haspopup="dialog" aria-expanded={open}>
    <Search size={18} aria-hidden="true"/><span>{label}</span><kbd aria-hidden="true">/</kbd>
  </button>;
}

function readCollapsed() {
  try { return localStorage.getItem(sidebarKey) === "true"; } catch { return false; }
}

export default function Layout({ children, page, english, onLinkIntent }) {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toolbarSearch = useRef(null);
  const triggerRef = useRef(null);
  const desktopToggle = useRef(null);
  const drawerClose = useRef(null);
  const closeTarget = useRef(null);
  const lang = Number(english);
  const pageTitle = titles[page]?.[lang] || "404";
  const otherLanguage = pageUrl(titles[page] ? page : "mainhome", !english) + location.search + location.hash;
  const params = new URLSearchParams(location.search);
  const requestedAssay = page === "analysis" ? params.get("selected") : page === "results" ? params.get("analysis_type") : null;
  const currentAssay = page === "analysis" ? requestedAssay || "chlorophyll_a_b" : requestedAssay;
  const menuLabel = english ? "Open navigation" : "탐색 메뉴 열기";
  const collapseLabel = collapsed ? (english ? "Expand sidebar" : "사이드바 펼치기") : (english ? "Collapse sidebar" : "사이드바 접기");
  const searchLabel = english ? "Search analysis tools" : "분석 도구 검색";
  const channelLabel = english ? "GEH Lab on YouTube (opens in a new tab)" : "GEH Lab 유튜브 (새 탭)";
  const navProps = { page, english, selected: currentAssay };

  useEffect(() => {
    if (page !== "analysis" || !("scrollRestoration" in window.history)) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, [page]);

  useEffect(() => {
    document.documentElement.lang = english ? "en" : "ko";
    document.title = pageTitle + " · Plant Analyzer | GEH Lab";
  }, [english, pageTitle]);

  useEffect(() => {
    function handleShortcut(event) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return;
      const chord = (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !(event.ctrlKey || event.metaKey || event.altKey);
      if (!chord && !slash) return;
      if (slash && event.target instanceof Element && (event.target.isContentEditable ||
        event.target.closest("input,textarea,select,[role=textbox],[role=combobox],[role=dialog]:not(.app-drawer)"))) return;
      event.preventDefault();
      if (!document.querySelector(".app-finder")) triggerRef.current = toolbarSearch.current;
      closeTarget.current = "search";
      setDrawerOpen(false);
      setSearchOpen(value => chord ? !value : true);
    }
    function onHistoryChange() {
      closeTarget.current = "main";
      setDrawerOpen(false);
    }
    function switchLayout(event) {
      if (!event.matches) {
        closeTarget.current = "desktop";
        setDrawerOpen(false);
      }
    }
    const media = window.matchMedia(mobileLayout);
    media.addEventListener("change", switchLayout);
    window.addEventListener("keydown", handleShortcut);
    window.addEventListener("popstate", onHistoryChange);
    return () => {
      media.removeEventListener("change", switchLayout);
      window.removeEventListener("keydown", handleShortcut);
      window.removeEventListener("popstate", onHistoryChange);
    };
  }, []);

  function openFinder(event) {
    triggerRef.current = drawerOpen ? toolbarSearch.current : event.currentTarget;
    closeTarget.current = "search";
    setDrawerOpen(false);
    setSearchOpen(true);
  }

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem(sidebarKey, String(next)); } catch { /* Use the session state. */ }
  }

  function followLink(event) {
    if (event && (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) return;
    if (drawerOpen) {
      closeTarget.current = "main";
      setDrawerOpen(false);
    }
    if (event?.currentTarget.pathname === location.pathname && event.currentTarget.search === location.search) window.scrollTo(0, 0);
  }

  function drawerChange(next) {
    closeTarget.current = null;
    setDrawerOpen(next);
  }

  return <div className="studio-shell app-shell" data-collapsed={collapsed}
    onPointerOverCapture={onLinkIntent} onPointerDownCapture={onLinkIntent} onFocusCapture={onLinkIntent} onCopy={event => copyWithAttribution(event, english)}>
    <a className="skip-link" href="#studio-main">{english ? "Skip to content" : "본문으로 이동"}</a>
    <aside id="app-sidebar" className="app-sidebar" aria-label={english ? "Workspace sidebar" : "워크스페이스 사이드바"}>
      <div className="app-sidebar-heading">
        <SidebarBrand english={english} onFollow={followLink}/>
        <button className="app-rail-toggle app-desktop-toggle" type="button" aria-label={collapseLabel} title={collapseLabel}
          aria-controls="app-sidebar" aria-expanded={!collapsed} onClick={toggleSidebar} ref={desktopToggle}><PanelLeft size={19}/></button>
      </div>
      <SidebarSearch english={english} onClick={openFinder} open={searchOpen}/>
      <HeaderNavigation {...navProps} collapsed={collapsed} onFollow={followLink}/>
    </aside>
    <div className="app-workspace">
      <header className="app-toolbar">
        <div className="app-toolbar-start">
          <Dialog.Root open={drawerOpen} onOpenChange={drawerChange}>
            <Dialog.Trigger asChild><button type="button" className="app-toolbar-button app-mobile-toggle" aria-label={menuLabel} title={menuLabel}><PanelLeft size={20}/></button></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="app-drawer-overlay"/>
              <Dialog.Content asChild aria-describedby={undefined}
                onEscapeKeyDown={event => {
                  const field = document.activeElement;
                  if (!field?.matches(".app-drawer [role=combobox][aria-expanded=true]")) return;
                  event.preventDefault();
                  // Radix handles Escape in capture phase. Let Glisse close its list on blur before restoring the field.
                  field.blur();
                  field.focus({ preventScroll: true });
                }}
                onOpenAutoFocus={event => { event.preventDefault(); drawerClose.current?.focus(); }}
                onCloseAutoFocus={event => {
                  if (!closeTarget.current) return;
                  event.preventDefault();
                  if (closeTarget.current === "main") document.getElementById("studio-main")?.focus({ preventScroll: true });
                  if (closeTarget.current === "desktop") desktopToggle.current?.focus();
                }}>
                <dialog open className="app-drawer">
                <Dialog.Title className="sr-only">{english ? "Workspace navigation" : "워크스페이스 탐색"}</Dialog.Title>
                <div className="app-sidebar-heading"><SidebarBrand english={english} onFollow={followLink}/><Dialog.Close asChild><button ref={drawerClose} className="app-rail-toggle" type="button" aria-label={english ? "Close navigation" : "탐색 메뉴 닫기"}><X size={18}/></button></Dialog.Close></div>
                <SidebarSearch english={english} onClick={openFinder} open={searchOpen}/>
                <HeaderNavigation {...navProps} onFollow={followLink}/>
                </dialog>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <HistoryNavigation english={english}/>
          <span className="app-page-title" title={pageTitle}>{pageTitle}</span>
        </div>
        <div className="app-toolbar-tools">
          <a className="app-toolbar-button app-channel" href={youtubeChannel} target="_blank" rel="noopener noreferrer" aria-label={channelLabel} title={channelLabel}><Youtube size={19}/></a>
          <Tooltip.Provider delayDuration={250}><Tooltip.Root>
            <Tooltip.Trigger asChild><button ref={toolbarSearch} type="button" className="app-toolbar-button app-search"
              onClick={openFinder} aria-label={searchLabel} aria-keyshortcuts="Meta+K Control+K" aria-haspopup="dialog" aria-expanded={searchOpen}>
              <ChartNoAxesCombined size={19}/>
            </button></Tooltip.Trigger>
            <Tooltip.Portal><Tooltip.Content side="bottom" sideOffset={5} collisionPadding={8} className="app-search-hint">
              {searchLabel}<kbd>{commandKey}</kbd>
            </Tooltip.Content></Tooltip.Portal>
          </Tooltip.Root></Tooltip.Provider>
          <span aria-hidden="true" className="app-toolbar-divider"/>
          <Link className="app-toolbar-button app-language" to={otherLanguage} state={location.state} lang={english ? "ko" : "en"} hrefLang={english ? "ko" : "en"} aria-label={english ? "한국어로 보기" : "View in English"} title={english ? "한국어로 보기" : "View in English"}><Globe2 size={16}/><span>{english ? "KO" : "EN"}</span></Link>
          <AppearanceSettings english={english}/>
        </div>
      </header>
      <main id="studio-main" className={page === "mainhome" ? "studio-landing" : undefined} tabIndex={-1}>{children}</main>
      <footer className="studio-footer">
        <div className="studio-container">
          <div><strong>GEH Lab</strong><span>{english ? "Greenhouse & Environmental Horticulture Lab · Chungnam National University" : "충남대학교 시설환경원예학연구실"}</span></div>
          <a href={english ? labHomepage + "en/" : labHomepage} target="_blank" rel="noreferrer">{english ? "Lab website" : "연구실 홈페이지"}<ArrowUpRight size={15}/></a>
        </div>
      </footer>
      <Suspense fallback={null}>{searchOpen && <WorkspaceSearch english={english} open onOpenChange={setSearchOpen} triggerRef={triggerRef}/>}</Suspense>
    </div>
  </div>;
}
