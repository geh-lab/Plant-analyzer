import { Database, ChartNoAxesCombined } from 'lucide-react';
import { useId, useLayoutEffect, useRef } from 'react';
import { SegmentedControl } from 'glisse';
import PageReturnLinks from '@/components/PageReturnLinks';
import { useSegmentScroll } from './useSegmentScroll';
import './results.css';

export function WorkspaceFrame({ lang, back, backLabel, title, description, image, activeTab, inputKey, onTabChange, children }) {
  const en = lang === 'en';
  const prefix = useId();
  const bar = useRef(null);
  const scrollHandlers = useSegmentScroll();
  const tabs = [inputKey, 'visualization'];
  useLayoutEffect(() => {
    // Glisse provides drag, roving focus and arrow keys. These segments
    // select tab panels, so expose the corresponding tab relationships.
    const keys = [inputKey, 'visualization'];
    const buttons = bar.current.querySelectorAll('button');
    buttons.forEach((button, i) => {
      const key = keys[i];
      button.id = prefix + '-tab-' + key;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', prefix + '-panel-' + key);
      button.setAttribute('aria-selected', String(activeTab === key));
      button.removeAttribute('aria-checked');
    });
    if (bar.current.contains(document.activeElement)) {
      buttons[keys.indexOf(activeTab)]?.focus({preventScroll:true});
    }
  }, [activeTab, inputKey, prefix]);
  return <div className="ra-workspace">
    <PageReturnLinks en={en} parentTo={back} parentLabel={backLabel}/>
    <header className="ra-head">
      {image && <img src={image} aria-hidden="true" alt="" className="ra-head-photo" />}
      <div><h1>{title}</h1><p>{description}</p></div>
    </header>
    <SegmentedControl ref={bar} className="ra-segments" size="lg" role="tablist" aria-label={en ? 'Analysis workspace' : '분석 작업 공간'}
      {...scrollHandlers}
      value={activeTab} onValueChange={onTabChange}
      items={[[inputKey, Database, en ? 'Data & results' : '데이터 및 결과'], ['visualization', ChartNoAxesCombined, en ? 'Visualization' : '시각화']].map(([value, Icon, text]) =>
        ({value, label:<span className="ra-segment-label"><Icon size={16} aria-hidden="true"/>{text}</span>}))}/>
    {tabs.map(key => <div key={key} id={prefix + '-panel-' + key} role="tabpanel" aria-labelledby={prefix + '-tab-' + key}
      tabIndex={0} hidden={activeTab !== key} className="ra-stack">{activeTab === key && children}</div>)}
  </div>;
}

export function AssayMissing({ back, lang }) {
  const en = lang === 'en';
  return <div className="ra-workspace ra-missing">
    <PageReturnLinks en={en} parentTo={back} parentLabel={en ? 'View analysis protocols' : '분석 방법 보기'}/>
    <h1>{en ? 'Choose an assay to begin' : '분석할 항목을 선택하세요'}</h1>
  </div>;
}
