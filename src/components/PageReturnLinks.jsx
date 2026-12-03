import { ArrowLeft, House } from "lucide-react";
import { Link } from "react-router-dom";
import { pageUrl } from "@/data/workspaces";
import "./pageReturnLinks.css";

export default function PageReturnLinks({ en = false, parentTo, parentLabel }) {
  const home = pageUrl("mainhome", en);
  return (
    <nav className="page-return-links" aria-label={en ? "Return to" : "상위 페이지로 이동"}>
      <Link to={home}><House aria-hidden="true"/><span>{en ? "Home" : "홈"}</span></Link>
      {parentTo && parentTo !== home && (
        <Link to={parentTo}><ArrowLeft aria-hidden="true"/><span>{parentLabel}</span></Link>
      )}
    </nav>
  );
}
