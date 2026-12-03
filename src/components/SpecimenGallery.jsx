import { useEffect, useId, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Expand, Images, Pause, Play, X } from "lucide-react";
import { LazyMotion, domMax, m, useReducedMotion } from "framer-motion";
import { Glass } from "glisse";
import { copyWithAttribution } from "@/utils/copyAttribution";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

const specimens = [
  { photo: "basil-closeup", ko: "바질", en: "Sweet basil", latin: "Ocimum basilicum" },
  { photo: "hemp-geh", ko: "대마", en: "Hemp", latin: "Cannabis sativa" },
  { photo: "agastache-geh", ko: "배초향", en: "Korean mint", latin: "Agastache rugosa" },
  { photo: "field-geh", ko: "노지 재배", en: "Field cultivation", caption: ["두둑을 따라 자라는 작물", "Crops growing in open field rows"] },
  { photo: "lettuce-closeup", ko: "상추", en: "Lettuce", latin: "Lactuca sativa" },
  { photo: "artemisia-closeup", ko: "쑥속 식물", en: "Artemisia", latin: "Artemisia sp." }
];

const rotationTime = 6000;
const carouselOptions = { loop: true, duration: 26, breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } } };
const photoUrl = item => `/specimens/${item.photo}.webp`;

// Thumbnail spring and press response adapted from Vengeance UI's Glass Dock.
// https://www.vengenceui.com/components/glass-dock · /licenses/vengeance-ui.txt
function PhotoDock({ english, index, onSelect }) {
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const reduced = useReducedMotion();
  const highlighted = hovered ?? focused;
  const indicatorId = useId();
  return <LazyMotion features={domMax}>
    <div className="gallery-strip" role="group" aria-label={english ? 'Choose a photo' : '사진 선택'} onPointerLeave={() => setHovered(null)}>
      {specimens.map((item, position) => {
        const label = english ? item.en : item.ko;
        const active = highlighted === position;
        return <button key={item.photo} type="button" aria-label={english ? 'Show ' + label : label + ' 사진 보기'} aria-pressed={position === index}
          onClick={() => onSelect(position)} onPointerEnter={event => setHovered(event.pointerType === 'mouse' ? position : null)}
          onFocus={event => setFocused(event.currentTarget.matches(':focus-visible') ? position : null)} onBlur={() => setFocused(null)}>
          {/* EasyUI SlidePagination's shared indicator follows the selected specimen. */}
          {index === position && <m.span aria-hidden="true" className="gallery-selected"
            layoutId={reduced ? undefined : `slide-pagination-indicator-${indicatorId}`}
            transition={{ type: 'spring', stiffness: 390, damping: 34 }}/>}
          <m.img src={photoUrl(item)} alt="" loading="lazy" width="84" height="56" draggable="false"
            animate={{ scale: active && !reduced ? 1.1 : 1, y: active && !reduced ? -3 : 0 }}
            whileTap={reduced ? undefined : { scale: .95 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}/>
          {active && <span className="gallery-tooltip" aria-hidden="true">{label}</span>}
        </button>;
      })}
    </div>
  </LazyMotion>;
}

export default function SpecimenGallery({ english }) {
  const [api, setApi] = useState(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(() => !document.hidden);
  const [expanded, setExpanded] = useState(false);
  const running = playing && visible && !expanded;
  const specimen = specimens[index];
  const name = english ? specimen.en : specimen.ko;
  const subtitle = specimen.latin || specimen.caption[Number(english)];
  const previous = english ? 'Previous plant photo' : '이전 식물 사진';
  const next = english ? 'Next plant photo' : '다음 식물 사진';

  useEffect(() => {
    if (!api) return;
    const sync = () => setIndex(api.selectedScrollSnap());
    const pauseDrag = () => setPlaying(false);
    sync();
    api.on('select', sync).on('reInit', sync).on('pointerDown', pauseDrag);
    return () => { api.off('select', sync).off('reInit', sync).off('pointerDown', pauseDrag); };
  }, [api]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => { if (preference.matches) setPlaying(false); };
    const syncVisibility = () => setVisible(!document.hidden);
    preference.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      preference.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!api || !running) return;
    const timer = window.setTimeout(() => api.scrollNext(), rotationTime);
    return () => window.clearTimeout(timer);
  }, [api, running, index]);

  return <Dialog.Root open={expanded} onOpenChange={setExpanded}>
    <Carousel className="home-specimen" opts={carouselOptions} setApi={setApi} aria-label={english ? 'GEH Lab photo gallery' : 'GEH Lab 사진 갤러리'}
      onFocusCapture={event => { if (!event.currentTarget.contains(event.relatedTarget) && event.target.matches(':focus-visible')) setPlaying(false); }}>
      <div className="home-specimen-image">
        <CarouselContent className="gallery-track">
          {specimens.map((item, position) => <CarouselItem key={item.photo} className="gallery-slide" aria-hidden={position !== index}>
            <img src={photoUrl(item)} alt="" draggable="false" width="1672" height="941" loading={position === 0 ? 'eager' : 'lazy'} decoding="async"
              className={position === index ? 'is-current' : undefined} data-glisse-backdrop={position === index ? '' : undefined}/>
          </CarouselItem>)}
        </CarouselContent>
      </div>
      <div className="gallery-top">
        <span className="gallery-title"><Images size={16} aria-hidden="true"/>{english ? 'Lab photographs' : '연구실 사진'}</span>
        <div className="gallery-tools">
          <Dialog.Trigger asChild><button className="home-rotation" type="button" title={english ? 'Enlarge photo' : '사진 크게 보기'} aria-label={english ? 'Enlarge photo' : '사진 크게 보기'}><Expand size={15}/></button></Dialog.Trigger>
          <button type="button" className="home-rotation" onClick={() => setPlaying(current => !current)}
            aria-label={playing ? (english ? 'Pause automatic photo rotation' : '사진 자동 전환 일시정지') : (english ? 'Start automatic photo rotation' : '사진 자동 전환 재생')}>
            {running && <svg key={index} viewBox="0 0 40 40" aria-hidden="true" className="gallery-clock" style={{animationDuration:rotationTime + 'ms'}}><circle cx="20" cy="20" r="18" pathLength="1"/></svg>}
            {playing ? <Pause size={15}/> : <Play size={15}/>}
          </button>
        </div>
      </div>
      <div className="gallery-bottom">
        <div className="gallery-name" aria-live={playing ? 'off' : 'polite'} aria-atomic="true"><strong key={name}>{name}</strong>
          {specimen.latin ? <i key={subtitle} lang="la">{subtitle}</i> : <span key={subtitle}>{subtitle}</span>}
        </div>
        <div className="gallery-controls">
          <Glass className="gallery-glass" variant="clear" aria-hidden="true"/>
          <PhotoDock english={english} index={index} onSelect={position => api?.scrollTo(position)}/>
          <div className="gallery-pager">
            <CarouselPrevious variant="ghost" aria-label={previous}/><span aria-hidden="true">{index + 1} / {specimens.length}</span><CarouselNext variant="ghost" aria-label={next}/>
          </div>
        </div>
      </div>
    </Carousel>
    <Dialog.Portal>
      <Dialog.Overlay className="photo-lightbox-overlay"/>
      <Dialog.Content className="photo-lightbox" aria-describedby={undefined} onCopy={event => copyWithAttribution(event, english)} onKeyDown={event => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); api?.scrollPrev(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); api?.scrollNext(); }
      }}>
        <img src={photoUrl(specimen)} alt={name} width="1672" height="941"/>
        <Dialog.Close asChild><button type="button" className="photo-close" aria-label={english ? 'Close photo' : '사진 닫기'}><X size={20}/></button></Dialog.Close>
        <div className="photo-lightbox-caption"><div aria-live="polite"><Dialog.Title>{name}</Dialog.Title><span lang={specimen.latin ? 'la' : undefined}>{subtitle}</span></div>
          <div className="photo-lightbox-nav"><button type="button" aria-label={previous} onClick={() => api?.scrollPrev()}><ArrowLeft size={18}/></button>
            <span>{index + 1} / {specimens.length}</span><button type="button" aria-label={next} onClick={() => api?.scrollNext()}><ArrowRight size={18}/></button></div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
