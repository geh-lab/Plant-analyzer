import { lazy, Suspense, useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { SidebarGroup, SidebarGroupContent, SidebarMenu } from "glisse";
import { motion, useReducedMotion } from "framer-motion";
import { Activity, ChartNoAxesCombined, ChevronDown, FlaskConical, House, Leaf, Waves } from "lucide-react";
import { pageUrl, workspaces } from "@/data/workspaces";

const AssaySidebarIndex = lazy(() => import("./AssaySidebarIndex"));
const instruments = [
  { id: "home", family: "instrument", ko: "기기 분석", en: "Instrumental analysis" },
  { id: "physiological", family: "physiology", ko: "생리 계측", en: "Plant physiology" }
];
const icons = { analysis: Waves, hplc: ChartNoAxesCombined, kjeldahl: FlaskConical, li6800: Leaf, fp100: Activity };
const parentTool = { results: "analysis", hplc_results: "hplc" };
const selectionMotion = { type: "spring", stiffness: 540, damping: 42, mass: .65 };

export default function HeaderNavigation({ page, english, collapsed = false, selected, onFollow }) {
  const currentTool = parentTool[page] || page;
  const isAssay = currentTool === "analysis";
  const [methodsOpen, setMethodsOpen] = useState(isAssay);
  const [indexReady, setIndexReady] = useState(false);
  const regionId = useId();
  const reduced = useReducedMotion();
  const showMethods = !collapsed && methodsOpen;
  const home = english ? "Home" : "홈";

  useEffect(() => { setMethodsOpen(isAssay); }, [isAssay]);

  function markSelected() {
    return <motion.span aria-hidden="true" className="app-nav-selection" initial={false}
      layoutId={reduced ? undefined : "active-tool-" + regionId} transition={selectionMotion}/>;
  }

  return <nav className="app-nav" aria-label={english ? "Main navigation" : "주 메뉴"}>
    <Link className="app-nav-link app-nav-home" to={pageUrl("mainhome", english)} onClick={onFollow}
      title={collapsed ? home : undefined} aria-label={home} aria-current={page === "mainhome" ? "page" : undefined}>
      {page === "mainhome" && markSelected()}<House size={18} aria-hidden="true"/><span className="app-nav-text">{home}</span>
    </Link>
    {instruments.map(group => <section key={group.id} className="app-nav-group">
      <Link className="app-nav-heading" to={pageUrl(group.id, english)} onClick={onFollow}
        tabIndex={collapsed ? -1 : undefined} aria-hidden={collapsed || undefined}
        aria-current={page === group.id ? "page" : undefined}>{english ? group.en : group.ko}</Link>
      <SidebarMenu>{workspaces.filter(item => item.family === group.family).map(tool => {
        const Icon = icons[tool.id];
        const label = tool.id === "li6800" ? "LI-6800 " + tool.name[Number(english)] : tool.name[Number(english)];
        const isActive = currentTool === tool.id;
        const hasMethods = tool.id === "analysis";
        const row = <div className="app-nav-tool" data-active={isActive || undefined}>
          {isActive && markSelected()}
          <Link className="app-nav-link" to={pageUrl(tool.id, english)} onClick={onFollow} aria-label={label}
            title={collapsed ? label : undefined} aria-current={isActive ? (selected || page !== tool.id ? "location" : "page") : undefined}>
            <Icon size={18} aria-hidden="true"/><span className="app-nav-text">{label}</span>
          </Link>
          {hasMethods && <button className="app-assay-toggle" type="button" tabIndex={collapsed ? -1 : undefined} aria-hidden={collapsed || undefined}
            aria-label={english ? "Absorbance methods" : "흡광도 분석법 목록"} aria-controls={regionId}
            aria-expanded={showMethods} onClick={() => setMethodsOpen(value => !value)}><ChevronDown size={15} aria-hidden="true"/></button>}
        </div>;
        return <li key={tool.id}>{hasMethods ? <SidebarGroup collapsible open={showMethods && indexReady} className="app-assay-disclosure">
          {row}
          <SidebarGroupContent id={regionId} inert={showMethods && indexReady ? undefined : ""} aria-hidden={!showMethods || !indexReady}>
            {(showMethods || indexReady) && <Suspense fallback={null}>
              <AssaySidebarIndex selected={selected} isProtocolPage={page === "analysis"} english={english} onFollow={onFollow} onReady={setIndexReady}/>
            </Suspense>}
          </SidebarGroupContent>
        </SidebarGroup> : row}</li>;
      })}</SidebarMenu>
    </section>)}
  </nav>;
}
