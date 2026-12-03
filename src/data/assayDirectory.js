import { assayFigures } from "@/components/assay/assayFigures";

export const assayGroups = [
  { ko: "색소 및 대사산물", en: "Pigments & metabolites", keys: ["chlorophyll_a_b", "total_phenol", "total_flavonoid", "glucosinolate", "anthocyanin"] },
  { ko: "산화 스트레스", en: "Oxidative stress", keys: ["dpph_scavenging", "sod", "pod", "cat", "h2o2", "mda"] }
];

export const assayName = (id, protocol, en) => assayFigures[id].title?.[Number(en)] || protocol.title;
