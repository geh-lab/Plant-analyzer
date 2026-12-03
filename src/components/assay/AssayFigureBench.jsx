import * as Dialog from "@radix-ui/react-dialog";
import { Maximize2, X } from "lucide-react";
import { copyWithAttribution } from "@/utils/copyAttribution";
import AssayDiagram from "./AssayDiagram";
import SpecimenDiagram from "./SpecimenDiagram";
import { assayFigures } from "./assayFigures";

function FigureView({ View, title, id, en }) {
  const label = en ? `Enlarge ${title.toLowerCase()}` : `${title} 확대`;
  const { code, ink, tint } = assayFigures[id];
  return <Dialog.Root>
    <View id={id} en={en} action={<Dialog.Trigger asChild>
      <button type="button" className="assay-figure-button" aria-label={label} title={label}><Maximize2 size={16} aria-hidden="true"/></button>
    </Dialog.Trigger>}/>
    <Dialog.Portal>
      <Dialog.Overlay className="assay-figure-backdrop"/>
      <Dialog.Content className="assay-figure-dialog" aria-describedby={undefined} onCopy={event => copyWithAttribution(event, en)} style={{ "--method-ink": ink, "--method-tint": tint }}>
        <Dialog.Title className="sr-only">{code} · {title}</Dialog.Title>
        <View id={id} en={en} expanded action={<Dialog.Close asChild>
          <button type="button" className="assay-figure-button" aria-label={en ? "Close diagram" : "그림 닫기"} title={en ? "Close diagram" : "그림 닫기"}><X size={19} aria-hidden="true"/></button>
        </Dialog.Close>}/>
        <p className="assay-figure-pan">{en ? "Scroll sideways to read the full diagram." : "그림을 좌우로 스크롤해 전체를 확인하세요."}</p>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

export default function AssayFigureBench({ id, en }) {
  return <div className="assay-plates">
    <FigureView View={AssayDiagram} title={en ? "Measurement diagram" : "측정 원리 모식도"} id={id} en={en}/>
    <FigureView View={SpecimenDiagram} title={en ? "Plant material diagram" : "식물 시료 모식도"} id={id} en={en}/>
  </div>;
}
