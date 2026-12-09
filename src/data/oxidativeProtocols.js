// Laboratory protocol; page numbers are displayed with each procedure.
const korean = {
  "pod": {
    "title": "퍼옥시다아제 활성",
    "wavelengths": [
      "470"
    ],
    "protocol": [
      "시료마다 20 mg씩 3반복을 준비합니다.",
      "시료 20 mg을 2 mL 튜브에 넣고 pH 7.0의 50 mM PBS 2 mL와 혼합합니다.",
      "액체질소에 5분간 둔 뒤 20 °C에서 중간 강도로 10분간 초음파 처리합니다. 이 과정을 3회 반복합니다.",
      "4 °C, 15,000 rpm에서 10분간 원심분리합니다.",
      "상층액 1.5 mL를 회수하여 초저온 냉동고에 보관합니다.",
      "선택 전처리 · 원심분리 후 상층액에 입자가 남으면 완충액과 호환되는 저단백질결합 0.45 µm 필터로 여과할 수 있습니다.",
      "40 mM 인산나트륨 완충액(pH 6.1) 66.6 µL, 20 mM 구아이아콜 80 µL, 3% H₂O₂ 33.3 µL를 섞습니다.",
      "효소 추출액 20 µL를 넣고 470 nm에서 10초마다 측정합니다.",
      "효소 추출액을 넣지 않은 반응액으로 블랭크를 측정해 열평형을 확인합니다."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "40 mM 인산나트륨 완충액 (pH 6.1)",
      "20 mM 구아이아콜",
      "3% H₂O₂"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "R (µmol min⁻¹ mL⁻¹) = (A470/min) × Vtotal × 1,000 / (26.6 × Venzyme)",
      "POD (µmol min⁻¹ mg⁻¹ DW) = R / E"
    ],
    "unit": "µmol min⁻¹ mg⁻¹ DW",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 3–4쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 3–4쪽."
      }
    ],
    "interpretation": "E는 계산에 사용한 효소 추출액의 건물중 환산 농도(mg DW/mL)입니다."
  },
  "sod": {
    "title": "슈퍼옥사이드 디스뮤타아제 활성",
    "wavelengths": [
      "560"
    ],
    "protocol": [
      "시료마다 20 mg씩 3반복을 준비합니다.",
      "시료 20 mg을 2 mL 튜브에 넣고 pH 7.0의 50 mM PBS 2 mL와 혼합합니다.",
      "액체질소에 5분간 둔 뒤 20 °C에서 중간 강도로 10분간 초음파 처리합니다. 이 과정을 3회 반복합니다.",
      "4 °C, 15,000 rpm에서 10분간 원심분리합니다.",
      "상층액 1.5 mL를 회수하여 초저온 냉동고에 보관합니다.",
      "선택 전처리 · 원심분리 후 상층액에 입자가 남으면 완충액과 호환되는 저단백질결합 0.45 µm 필터로 여과할 수 있습니다.",
      "50 mM 인산나트륨(pH 7.0) 93.5 µL, 0.1 M 메티오닌 52 µL, 2.5 mM NBT 24.5 µL, 10 mM EDTA 2 µL, 0.5 mM 리보플라빈 8 µL를 차례로 섞습니다.",
      "시료와 효소 추출액을 넣지 않은 광 대조구를 PPFD 50 µmol m⁻² s⁻¹의 LED 광에 15분간 노출한 후 빛을 차단합니다.",
      "효소 추출액을 넣지 않은 암조건 블랭크로 열평형을 확인합니다. 본문의 측정 파장은 560 nm, 식 (2)에 적힌 파장은 517 nm입니다."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "50 mM 인산나트륨 (pH 7.0)",
      "0.1 M 메티오닌",
      "2.5 mM NBT",
      "10 mM EDTA",
      "0.5 mM 리보플라빈"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "Inhibition (%) = (Acontrol − Aenzyme) / Acontrol × 100",
      "U/mL = inhibition (%) × Vtotal / (50 × Venzyme)",
      "SOD (unit/mg DW) = (U/mL) / E"
    ],
    "unit": "unit/mg DW",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 3–5쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 3–5쪽."
      }
    ],
    "interpretation": "NBT 환원을 50% 억제하는 효소량을 1 unit으로 정의합니다. 계산에는 실측 파장과 실제 효소액 분주량을 사용합니다."
  },
  "cat": {
    "title": "카탈라아제 활성",
    "wavelengths": [
      "240"
    ],
    "protocol": [
      "시료마다 20 mg씩 3반복을 준비합니다.",
      "시료 20 mg을 2 mL 튜브에 넣고 pH 7.0의 50 mM PBS 2 mL와 혼합합니다.",
      "액체질소에 5분간 둔 뒤 20 °C에서 중간 강도로 10분간 초음파 처리합니다. 이 과정을 3회 반복합니다.",
      "4 °C, 15,000 rpm에서 10분간 원심분리합니다.",
      "상층액 1.5 mL를 회수하여 초저온 냉동고에 보관합니다.",
      "선택 전처리 · 원심분리 후 상층액에 입자가 남으면 완충액과 호환되는 저단백질결합 0.45 µm 필터로 여과할 수 있습니다.",
      "3% H₂O₂ 3.4 µL와 50 mM 인산나트륨 완충액(pH 7.0) 193.6 µL를 섞습니다.",
      "효소 추출액 3 µL를 넣고 240 nm에서 10초마다 10분간 측정합니다.",
      "효소 추출액을 넣지 않은 반응액으로 블랭크를 측정해 열평형을 확인합니다."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "3% H₂O₂",
      "50 mM 인산나트륨 완충액 (pH 7.0)"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "R (µmol min⁻¹ mL⁻¹) = (A240/min) × Vtotal × 1,000 / (43.6 × Venzyme)",
      "CAT (µmol min⁻¹ mg⁻¹ DW) = R / E"
    ],
    "unit": "µmol min⁻¹ mg⁻¹ DW",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 3, 5쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 3, 5쪽."
      }
    ],
    "interpretation": "E는 계산에 사용한 효소 추출액의 건물중 환산 농도(mg DW/mL)입니다. 원문은 A240/min의 부호 규약을 명시하지 않습니다."
  },
  "h2o2": {
    "title": "과산화수소 함량",
    "subtitle": "Hydrogen Peroxide Content",
    "wavelengths": [
      "390"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg + 0.1% TCA 2 mL 혼합 후 vortex",
      "액체질소 5분 → sonication 10분 (3회 반복) 후 vortex",
      "15,000 RPM, 4℃, 10 min centrifuge",
      "상층액 1~1.5 mL를 회수하고 차광·냉장(4℃) 상태에서 가능한 한 당일 반응. 장기 보관 시 −20℃ 소분 보관",
      "상층액에 입자가 남으면 KI를 넣기 전에 0.1% TCA와 호환되는 0.45 µm 필터로 여과할 수 있습니다.",
      "96-well에 시료 50 μL 또는 H₂O₂ 표준곡선 50 μL + 10 mM Potassium phosphate buffer 50 μL + 1 M KI 100 μL 혼합",
      "암실에서 1시간 반응 후 390 nm에서 측정"
    ],
    "reagents": [
      "0.1% TCA",
      "10 mM Potassium phosphate buffer (pH 7.0)",
      "1 M KI",
      "1 mM H₂O₂ Stock"
    ],
    "standard_curve_config": {
      "title": "1 mM H₂O₂ 표준곡선 계산기",
      "stock_name": "1 mM Stock",
      "solvent_name": "0.1% TCA",
      "stock_conc": 1,
      "unit": "mM",
      "default_total_vol": 2,
      "default_concs": [
        0,
        0.05,
        0.1,
        0.2,
        0.4,
        0.6,
        0.8,
        1
      ]
    },
    "storage_conditions": [
      "TCA 추출액: 4℃ 차광 보관 후 당일 반응 권장, 장기 보관 시 −20℃ 소분",
      "H₂O₂: 갈색병 또는 호일 보관 권장, 공기 노출 최소화",
      "KI: 냉장보관 (4℃)",
      "TCA, PBS 등 완충액: 냉장보관 (4℃) (제조 후) - 오염 주의"
    ],
    "formulas": [
      "H₂O₂ standard curve 사용하여 함량 계산",
      "농도(mM) = (흡광도 - b) / a",
      "μmol/g DW = (농도(mM) × 2 mL) / 0.02 g",
      "μmol/g FW = μmol/g DW × (0.02 g / 측정한 FW g)"
    ],
    "unit": "μmol/g DW",
    "references": [
      {
        "citation": "Alexieva, V. et al. (2001).",
        "doi": "10.1046/j.1365-3040.2001.00778.x"
      }
    ],
    "writing_guide": {
      "title": "논문 작성 가이드 (Methods)",
      "content": [
        {
          "type": "intro",
          "text": "Materials and Methods의 H₂O₂ determination 섹션 예시:"
        },
        {
          "type": "option",
          "text": "\"Hydrogen peroxide (H₂O₂) content was determined according to the method of Velikova et al. (2000), with minor modifications for microplate analysis as described by Junglee et al. (2014).\"",
          "note": "(해석: Velikova 등의 방법을 따르되, Junglee 등이 기술한 마이크로플레이트 분석법으로 변형하여 측정하였다.)"
        }
      ]
    },
    "recipes": [
      {
        "name": "0.1% TCA",
        "prep": "100 mL 증류수에 100 mg trichloroacetic acid 용해"
      },
      {
        "name": "10 mM Potassium phosphate buffer (pH 7.0)",
        "prep": "100 mL 증류수에 136 mg KH₂PO₄ + 174 mg K₂HPO₄ 용해"
      },
      {
        "name": "1 M KI",
        "prep": "100 mL 증류수에 16.6 g potassium iodide 용해"
      },
      {
        "name": "1 mM H₂O₂ Stock",
        "prep": "35% H₂O₂ 원액 5.1 μL + 0.1% TCA 49.995 mL(49,995 μL)"
      }
    ]
  }
};

const english = {
  "pod": {
    "title": "Peroxidase activity",
    "wavelengths": [
      "470"
    ],
    "protocol": [
      "Prepare three 20 mg portions of each sample.",
      "Vortex 20 mg sample with 2 mL of 50 mM PBS (pH 7.0) in a 2 mL tube.",
      "Treat with liquid nitrogen for 5 min, then sonicate at medium intensity for 10 min at 20 °C. Repeat the cycle three times.",
      "Centrifuge at 15,000 rpm for 10 min at 4 °C.",
      "Collect 1.5 mL of supernatant and store in a deep freezer.",
      "Optional preparation · If particles remain after centrifugation, a buffer-compatible, low-protein-binding 0.45 µm filter may be used.",
      "Mix 66.6 µL of 40 mM sodium phosphate buffer (pH 6.1), 80 µL of 20 mM guaiacol and 33.3 µL of 3% H₂O₂.",
      "Add 20 µL enzyme extract and read A470 every 10 s.",
      "Read a reaction mixture without enzyme extract as a blank to check thermal equilibration."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "40 mM sodium phosphate buffer (pH 6.1)",
      "20 mM guaiacol",
      "3% H₂O₂"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "R (µmol min⁻¹ mL⁻¹) = (A470/min) × Vtotal × 1,000 / (26.6 × Venzyme)",
      "POD (µmol min⁻¹ mg⁻¹ DW) = R / E"
    ],
    "unit": "µmol min⁻¹ mg⁻¹ DW",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 3–4",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 3–4."
      }
    ],
    "interpretation": "E is the dry-mass equivalent concentration of the enzyme extract used for normalisation (mg DW/mL)."
  },
  "sod": {
    "title": "Superoxide dismutase activity",
    "wavelengths": [
      "560"
    ],
    "protocol": [
      "Prepare three 20 mg portions of each sample.",
      "Vortex 20 mg sample with 2 mL of 50 mM PBS (pH 7.0) in a 2 mL tube.",
      "Treat with liquid nitrogen for 5 min, then sonicate at medium intensity for 10 min at 20 °C. Repeat the cycle three times.",
      "Centrifuge at 15,000 rpm for 10 min at 4 °C.",
      "Collect 1.5 mL of supernatant and store in a deep freezer.",
      "Optional preparation · If particles remain after centrifugation, a buffer-compatible, low-protein-binding 0.45 µm filter may be used.",
      "Mix 93.5 µL 50 mM sodium phosphate (pH 7.0), 52 µL 0.1 M methionine, 24.5 µL 2.5 mM NBT, 2 µL 10 mM EDTA and 8 µL 0.5 mM riboflavin in that order.",
      "Expose samples and an extract-free light control to LED light at 50 µmol m⁻² s⁻¹ PPFD for 15 min, then exclude light.",
      "Use an extract-free dark blank to check thermal equilibration. The measurement step specifies 560 nm, while equation (2) labels the readings 517 nm."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "50 mM sodium phosphate (pH 7.0)",
      "0.1 M methionine",
      "2.5 mM NBT",
      "10 mM EDTA",
      "0.5 mM riboflavin"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "Inhibition (%) = (Acontrol − Aenzyme) / Acontrol × 100",
      "U/mL = inhibition (%) × Vtotal / (50 × Venzyme)",
      "SOD (unit/mg DW) = (U/mL) / E"
    ],
    "unit": "unit/mg DW",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 3–5",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 3–5."
      }
    ],
    "interpretation": "One unit is the amount of enzyme that inhibits NBT reduction by 50%. Use the recorded wavelength and actual enzyme aliquot volume."
  },
  "cat": {
    "title": "Catalase activity",
    "wavelengths": [
      "240"
    ],
    "protocol": [
      "Prepare three 20 mg portions of each sample.",
      "Vortex 20 mg sample with 2 mL of 50 mM PBS (pH 7.0) in a 2 mL tube.",
      "Treat with liquid nitrogen for 5 min, then sonicate at medium intensity for 10 min at 20 °C. Repeat the cycle three times.",
      "Centrifuge at 15,000 rpm for 10 min at 4 °C.",
      "Collect 1.5 mL of supernatant and store in a deep freezer.",
      "Optional preparation · If particles remain after centrifugation, a buffer-compatible, low-protein-binding 0.45 µm filter may be used.",
      "Mix 3.4 µL of 3% H₂O₂ and 193.6 µL of 50 mM sodium phosphate buffer (pH 7.0).",
      "Add 3 µL enzyme extract. Read A240 every 10 s for 10 min.",
      "Read a reaction mixture without enzyme extract as a blank to check thermal equilibration."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "3% H₂O₂",
      "50 mM sodium phosphate buffer (pH 7.0)"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "R (µmol min⁻¹ mL⁻¹) = (A240/min) × Vtotal × 1,000 / (43.6 × Venzyme)",
      "CAT (µmol min⁻¹ mg⁻¹ DW) = R / E"
    ],
    "unit": "µmol min⁻¹ mg⁻¹ DW",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 3, 5",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 3, 5."
      }
    ],
    "interpretation": "E is the dry-mass equivalent concentration of the enzyme extract used for normalisation (mg DW/mL). The source does not specify the sign convention for A240/min."
  },
  "h2o2": {
    "title": "Hydrogen Peroxide Content",
    "subtitle": "Hydrogen Peroxide (H₂O₂) Content",
    "wavelengths": [
      "390"
    ],
    "protocol": [
      "Mix 20 mg sample + 2 mL 0.1% TCA and vortex",
      "Liquid nitrogen 5 min + sonication 10 min (3 times repeat)",
      "Centrifuge at 15,000 RPM, 4℃, 10 min",
      "Collect 1–1.5 mL supernatant and keep protected from light at 4℃; react on the same day when possible",
      "If particles remain in the supernatant, a 0.45 µm filter compatible with 0.1% TCA may be used before adding KI.",
      "Mix 50 μL sample or H₂O₂ standard with 50 μL 10 mM potassium phosphate buffer and 100 μL 1 M KI. React for 1 h in the dark.",
      "Measure at 390 nm"
    ],
    "reagents": [
      "0.1% TCA",
      "10 mM Potassium phosphate buffer (pH 7.0)",
      "1 M KI",
      "1 mM H₂O₂ Stock"
    ],
    "storage_conditions": [
      "TCA extract: keep protected from light at 4℃ and react on the same day when possible; aliquot at −20℃ for longer storage.",
      "H₂O₂: Refrigerated storage (4℃), sealed, brown bottle - Use immediately after dilution, minimize air exposure",
      "KI: Refrigerated storage - Prevent contamination, filter-sterilize for long-term storage",
      "TCA, PBS buffers: Refrigerated storage (after preparation) - Prevent contamination, filter-sterilize for long-term storage"
    ],
    "formulas": [
      "Calculate content using H₂O₂ standard curve",
      "Concentration (mM) = (Absorbance - b) / a",
      "μmol/g DW = concentration (mM) × extraction volume (mL) / dry weight (g)",
      "μmol/g FW = μmol/g DW × dry weight (g) / measured fresh weight (g)"
    ],
    "unit": "μmol/g DW",
    "references": [
      {
        "citation": "Alexieva, V., Sergiev, I., Mapelli, S., & Karanov, E. (2001). The effect of drought and ultraviolet radiation on growth and stress markers in pea and wheat. Plant, Cell & Environment, 24(12), 1337-1344.",
        "doi": "10.1046/j.1365-3040.2001.00778.x"
      },
      {
        "citation": "Velikova, V., Yordanov, I., & Edreva, A. J. P. S. (2000). Oxidative stress and some antioxidant systems in acid rain-treated bean plants: protective role of exogenous polyamines. Plant science, 151(1), 59-66.",
        "doi": "10.1016/S0168-9452(99)00197-1"
      },
      {
        "citation": "Junglee, S., Urban, L., Sallanon, H., & Lopez-Lauri, F. (2014). Optimized assay for hydrogen peroxide determination in plant tissue using potassium iodide. American Journal of Analytical Chemistry, 5(11), 730-736.",
        "doi": "10.4236/ajac.2014.511081"
      }
    ],
    "standard_curve_config": {
      "title": "H₂O₂ standard dilution planner",
      "stock_name": "1 mM Stock",
      "solvent_name": "0.1% TCA",
      "stock_conc": 1,
      "unit": "mM",
      "default_total_vol": 2,
      "default_concs": [
        0,
        0.05,
        0.1,
        0.2,
        0.4,
        0.6,
        0.8,
        1
      ]
    },
    "recipes": [
      {
        "name": "0.1% TCA",
        "prep": "Dissolve 100 mg trichloroacetic acid in 100 mL distilled water, store refrigerated (after preparation)"
      },
      {
        "name": "10 mM Potassium phosphate buffer (pH 7.0)",
        "prep": "Dissolve 136 mg KH₂PO₄ + 174 mg K₂HPO₄ in 100 mL distilled water, store refrigerated (after preparation)"
      },
      {
        "name": "1 M KI",
        "prep": "Dissolve 16.6 g potassium iodide in 100 mL distilled water, store refrigerated"
      },
      {
        "name": "1 mM H₂O₂ Stock",
        "prep": "35% H₂O₂ stock solution 5.1 μL + 0.1% TCA 49.995 mL (35% H₂O₂ is approximately 9.89 M), store refrigerated (4℃), brown bottle, use immediately"
      }
    ]
  }
};

export function oxidativeProtocols(lang = "ko") {
  return lang === "en" ? english : korean;
}
