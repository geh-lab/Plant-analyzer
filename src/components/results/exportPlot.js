import { downloadFile } from '@/utils/resultData';
import { xmlLabel } from '@/utils/distributionPlot';
import { labHomepage } from '@/utils/copyAttribution';

export function downloadPlot(svg, name) {
  if (!svg) return;
  const copy = svg.cloneNode(true);
  copy.removeAttribute('class');
  copy.removeAttribute('style');
  const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'metadata');
  metadata.textContent = 'Generated with GEH Lab Plant Analyzer · ' + labHomepage;
  copy.append(metadata);
  const xml = new XMLSerializer().serializeToString(copy);
  const sanitized = xmlLabel(xml);
  downloadFile(name.replace(/[/\\:*?"<>|]/g, '-') + '.svg', new Blob([sanitized], { type: 'image/svg+xml;charset=utf-8' }));
}
