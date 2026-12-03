import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { pageUrl, workspaces } from "@/data/workspaces";
import SpecimenGallery from "@/components/SpecimenGallery";
import "./workspace.css";

const toolDetails = {
  fp100: { hint: ["OJIP·LC·NPQ 형광 곡선 비교", "Compare OJIP, LC and NPQ fluorescence curves."] },
  analysis: { hint: ["색소 함량과 항산화 효소 활성 계산", "Measure pigments and enzyme activity."] },
  hplc: { hint: ["피크 면적을 이용한 성분 정량", "Quantify compounds from peak areas."] },
  kjeldahl: { hint: ["적정량으로 건물 기준 질소 함량 계산", "Calculate nitrogen from titrations."] },
  li6800: { hint: ["LI-6800 광·CO₂ 반응 곡선 비교", "Plot LI-6800 light and CO₂ responses."] }
};

export default function MainHome({ english = false }) {
  const lang = Number(english);
  return (
    <div className="home-workspace">
      <SpecimenGallery english={english} />
      <section className="home-launcher" aria-labelledby="launcher-title">
        <header className="home-heading">
          <h1 id="launcher-title">{english ? "Start an analysis" : "분석 시작하기"}</h1>
          <p>{english ? "Choose the instrument you used to collect your data." : "측정에 사용한 장비를 선택하세요."}</p>
        </header>
        <ul className="home-tool-list">
          {workspaces.map(({ id, name, image, description }) => {
            const hint = toolDetails[id]?.hint || description;
            return (
              <li key={id}>
                <Link to={pageUrl(id, english)} className="home-tool-link">
                  <span className="home-tool-image"><img src={image} alt="" width="210" height="114" /></span>
                  <span className="home-tool-copy"><strong>{name[lang]}</strong><span>{hint[lang]}</span></span>
                  <ArrowUpRight size={18} strokeWidth={1.6} className="home-tool-arrow" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
