import { pigmentProtocols } from "./pigmentProtocols.js";
import { oxidativeProtocols } from "./oxidativeProtocols.js";

const mda = {
  "ko": {
    "recipes": [
      {
        "name": "추출액 · 0.1% TCA (w/v)",
        "prep": "트라이클로로아세트산(TCA) 0.100 g을 증류수에 녹여 100.0 mL로 맞춥니다. 또는 20% (w/v) 원액 0.50 mL를 물로 100.0 mL까지 희석합니다."
      },
      {
        "name": "반응용 TCA · 20% (w/v)",
        "prep": "TCA 20.0 g을 일부 증류수에 녹이고 식힌 뒤 100.0 mL로 맞춥니다. 추출용 0.1% TCA와 반응용 20% TCA를 구분해 표시합니다."
      },
      {
        "name": "반응용 TBA · 0.5%",
        "prep": "0.5% (w/v) 기준은 티오바르비투르산(TBA) 0.50 g/최종 100 mL입니다. 첨부 자료에는 TBA 원액의 용매가 명시되어 있지 않습니다. 검증된 실험실 조제기록에서 용매를 확인한 뒤 별도 원액을 준비합니다."
      }
    ],
    "handling": [
      "TCA 원액은 내산성 용기에 농도·조제일을 표시하여 보관합니다. 서로 다른 TBA 용매나 보관 조건을 검증 없이 섞어 적용하지 않습니다.",
      "조직은 차갑게 취급하고 추출 후 곧바로 반응시킵니다. 첨부 자료는 시약이나 발색액의 보관기한을 제시하지 않습니다."
    ],
    "sources": [
      {
        "name": "MDA.pdf · 실험실 원본",
        "url": "/protocols/mda.pdf"
      }
    ]
  },
  "en": {
    "recipes": [
      {
        "name": "Extraction · 0.1% TCA (w/v)",
        "prep": "Dissolve 0.100 g trichloroacetic acid (TCA) in distilled water to 100.0 mL, or dilute 0.50 mL of 20% (w/v) stock to 100.0 mL with water."
      },
      {
        "name": "Reaction TCA · 20% (w/v)",
        "prep": "Dissolve 20.0 g TCA in a portion of distilled water, allow to cool and make up to 100.0 mL. Label the 0.1% extraction and 20% reaction solutions separately."
      },
      {
        "name": "Reaction TBA · 0.5%",
        "prep": "At 0.5% (w/v), weigh 0.50 g thiobarbituric acid (TBA) per 100 mL final volume. The supplied sheet omits the stock solvent. Confirm it in the validated laboratory preparation record before making this separate stock."
      }
    ],
    "handling": [
      "Label TCA stocks with concentration and preparation date and store in acid-compatible containers. Use the validated TBA solvent and storage conditions for that formulation.",
      "Keep tissue cold and react extracts promptly. The sheet gives no validated shelf life for stocks or the developed colour."
    ],
    "sources": [
      {
        "name": "MDA.pdf · laboratory protocol",
        "url": "/protocols/mda.pdf"
      }
    ]
  }
};

export function getAssayReagents(id, lang = "ko") {
  if (id === "mda") return mda[lang === "en" ? "en" : "ko"];
  const pigments = pigmentProtocols(lang);
  const oxidative = oxidativeProtocols(lang);
  const method = Object.hasOwn(pigments, id) ? pigments[id] : Object.hasOwn(oxidative, id) ? oxidative[id] : null;
  if (method) return { recipes: method.recipes, handling: method.storage_conditions, note: method.preparationNote, sources: [] };
}
