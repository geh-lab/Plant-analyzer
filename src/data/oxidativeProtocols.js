// GEH Lab worksheets. Reagent amounts are recorded with the preparation notes below.
const korean = {
  "cat": {
    "title": "카탈라아제 활성",
    "subtitle": "Catalase (CAT) Activity",
    "wavelengths": [
      "240"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg + 50 mM PBS (pH 7.0) 2 mL 순서대로 혼합 후 vortex",
      "액체질소 5분 → sonication 10분 (3회 반복) 후 vortex",
      "15,000 RPM, 4℃, 10 min centrifuge",
      "Centrifuge 후 상층액 1~1.5 mL를 회수하고 얼음 위에서 보관하며 가능한 한 즉시 분석. 장기 보관이 필요하면 소분하여 −80℃ 보관하고 반복 동결·해동 금지",
      "Sample: 반응 혼합물 197 μL + 상층액 3 μL 혼합",
      "H₂O₂ control: 상층액 대신 PBS 3 μL를 넣어 같은 조건에서 slope 측정",
      "시료 반응액과 H₂O₂ 대조구 반응액을 각각 96웰 플레이트에 웰당 200 µL로 준비하고 240 nm에서 10초마다 10분간 측정합니다."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "3% H₂O₂",
      "반응 혼합물"
    ],
    "storage_conditions": [
      "효소 추출액: 얼음 위에서 유지하고 즉시 분석. 장기 보관 시 소분하여 −80℃ 보관, 반복 동결·해동 금지",
      "H₂O₂: 냉장보관 (4℃), 갈색병 또는 호일 보관 권장, 공기 노출 최소화",
      "PBS 완충액: 냉장보관 (4℃) (제조 후) - 오염 주의"
    ],
    "formulas": [
      "ΔA (corr)/min = slope (H₂O₂ control) − slope (sample)",
      "CAT activity (μmol/min/mg DW) = ΔA (corr)/min × 152.9 / l × DF"
    ],
    "unit": "μmol/min/mg DW",
    "references": [
      {
        "citation": "Aebi H. (1984).",
        "doi": "10.1016/S0076-6879(84)05016-3"
      }
    ],
    "optionalFiltration": "선택 사항 · 원심분리 후 상층액에 입자가 남으면 추출 완충액에 적합한 저단백질결합 0.45 µm 필터로 여과할 수 있습니다.",
    "preparationNote": "원문의 인산염 질량을 합산한 농도는 표기된 50 mM와 일치하지 않습니다. 실제 시약의 수화 상태와 최종 부피, pH를 배치 조제 기록에서 확인하세요.",
    "interpretation": "두 기울기는 같은 시간 구간에서 얻은 흡광도 변화량(AU/min)입니다. l은 실제 광경로 길이(cm), DF는 희석배수입니다.",
    "recipes": [
      {
        "name": "50 mM PBS (pH 7.0)",
        "prep": "100 mL 증류수에 0.68 g KH₂PO₄ + 0.87 g K₂HPO₄ 용해"
      },
      {
        "name": "3% H₂O₂",
        "prep": "30% H₂O₂ 1 mL + 증류수 9 mL"
      },
      {
        "name": "반응 혼합물",
        "prep": "3% H₂O₂ 3.4 μL + 50 mM PBS 193.6 μL"
      }
    ]
  },
  "pod": {
    "title": "퍼옥시다아제 활성",
    "subtitle": "Peroxidase (POD) Activity",
    "wavelengths": [
      "470"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg + 50 mM PBS (pH 7.0) 2 mL 순서대로 혼합 후 vortex",
      "액체질소 5분 → sonication 10분 (3회 반복) 후 vortex",
      "15,000 RPM, 4℃, 10 min centrifuge",
      "Centrifuge 후 상층액 1~1.5 mL를 회수하고 얼음 위에서 보관하며 가능한 한 즉시 분석. 장기 보관이 필요하면 소분하여 −80℃ 보관하고 반복 동결·해동 금지",
      "반응 혼합물 + 상층액 20 μL 혼합",
      "Blank는 상층액 대신 PBS를 넣은 반응 혼합물로 준비",
      "시료와 PBS 블랭크 반응액을 각각 96웰 플레이트에서 웰당 200 µL 기준으로 측정합니다. 470 nm에서 10초마다 판독한 뒤 시료 기울기에서 블랭크 기울기를 뺍니다."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "40 mM Phosphate buffer",
      "20 mM Guaiacol",
      "3% H₂O₂",
      "반응 혼합물"
    ],
    "storage_conditions": [
      "효소 추출액: 얼음 위에서 유지하고 즉시 분석. 장기 보관 시 소분하여 −80℃ 보관, 반복 동결·해동 금지",
      "H₂O₂: 냉장보관 (4℃), 갈색병 또는 호일 보관 권장, 공기 노출 최소화",
      "Guaiacol: 실온 보관 가능 (장기 보관 시 냉장), 휘발성 강하므로 밀폐",
      "PBS 완충액(pH 7.0): 냉장보관 (4℃) (제조 후) - 오염 주의"
    ],
    "formulas": [
      "ΔA (corr)/min = slope (sample) − slope (blank)",
      "POD activity (μmol/min/mg DW) = ΔA (corr)/min × 0.0376 / l × DF",
      "ε = 26.6 mM⁻¹ cm⁻¹ 기준이므로 ×1000을 넣지 않음"
    ],
    "unit": "μmol/min/mg DW",
    "references": [
      {
        "citation": "Rao, M.V. et al. (1996).",
        "doi": "10.1104/pp.110.1.125"
      }
    ],
    "optionalFiltration": "선택 사항 · 원심분리 후 상층액에 입자가 남으면 추출 완충액에 적합한 저단백질결합 0.45 µm 필터로 여과할 수 있습니다.",
    "preparationNote": "원문의 인산염 질량을 합산한 농도는 표기된 50 mM, 40 mM와 일치하지 않습니다. 실제 시약의 수화 상태와 최종 부피, pH를 배치 조제 기록에서 확인하세요.",
    "interpretation": "두 기울기는 같은 시간 구간에서 얻은 흡광도 변화량(AU/min)입니다. l은 실제 광경로 길이(cm), DF는 희석배수입니다.",
    "recipes": [
      {
        "name": "50 mM PBS (pH 7.0)",
        "prep": "100 mL 증류수에 0.68 g KH₂PO₄ + 0.87 g K₂HPO₄ 용해"
      },
      {
        "name": "40 mM Phosphate buffer",
        "prep": "100 mL 증류수에 0.54 g KH₂PO₄ + 0.70 g K₂HPO₄ 용해"
      },
      {
        "name": "20 mM Guaiacol",
        "prep": "100 mL 증류수에 248 mg guaiacol (20 mM) 용해"
      },
      {
        "name": "3% H₂O₂",
        "prep": "30% H₂O₂ 1 mL + 증류수 9 mL"
      },
      {
        "name": "반응 혼합물",
        "prep": "40 mM phosphate buffer 66.6 μL + 20 mM guaiacol 80 μL + 3% H₂O₂ 33.3 μL"
      }
    ]
  },
  "sod": {
    "title": "슈퍼옥사이드 디스뮤타아제",
    "subtitle": "Superoxide Dismutase (SOD) Activity",
    "wavelengths": [
      "560"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg + 50 mM PBS (pH 7.0) 2 mL 순서대로 혼합 후 vortex",
      "액체질소 5분 → sonication 10분 (3회 반복) 후 vortex",
      "15,000 RPM, 4℃, 10 min centrifuge",
      "Centrifuge 후 상층액 1~1.5 mL를 회수하고 얼음 위에서 보관하며 가능한 한 즉시 분석. 장기 보관이 필요하면 소분하여 −80℃ 보관하고 반복 동결·해동 금지",
      "Sample: 시료 상층액 20 μL + SOD 반응혼합물 180 μL",
      "Light control: PBS 20 μL + SOD 반응혼합물 180 μL, LED 노출",
      "Dark blank: PBS 20 μL + SOD 반응혼합물 180 μL, 암조건",
      "Sample dark blank: 선택 사항, 시료 상층액 20 μL + 반응혼합물 180 μL, 암조건",
      "PPFD 50 μmol m⁻²s⁻¹의 LED 광에 15분간 노출시킨 후 빛을 차단",
      "시료·광 대조구·암조건 블랭크의 반응액을 각각 96웰 플레이트에서 웰당 200 µL로 560 nm에서 판독합니다. 시료 암조건 블랭크를 준비했다면 같은 부피로 판독합니다."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "0.1 M Methionine",
      "2.5 mM NBT",
      "10 mM EDTA",
      "0.5 mM Riboflavin",
      "반응 혼합물용 50 mM 인산나트륨 완충액 (pH 7.0)"
    ],
    "storage_conditions": [
      "효소 추출액: 얼음 위에서 유지하고 즉시 분석. 장기 보관 시 소분하여 −80℃ 보관, 반복 동결·해동 금지",
      "Riboflavin: 냉장보관 (4℃), 갈색병 또는 호일 보관 권장, 광분해 민감, 즉시 사용 권장",
      "NBT: 냉장보관 (4℃), 갈색병 또는 호일 보관 권장, 암조건 유지",
      "Methionine: 냉장보관 (4℃), 갈색병 또는 호일 보관 권장",
      "EDTA, PBS 완충액(pH 7.0): 냉장보관 (4℃) - 오염 주의"
    ],
    "formulas": [
      "Controlcorr = Light control − Dark blank",
      "Samplecorr = Sample − Sample dark blank 또는 Dark blank",
      "SOD inhibition (%) = ((Controlcorr − Samplecorr) / Controlcorr) × 100",
      "SOD activity (unit/mg DW) = inhibition × 0.02 × DF"
    ],
    "unit": "unit/mg DW",
    "references": [
      {
        "citation": "Gupta, A.S. et al. (1993).",
        "doi": "10.1104/pp.103.4.1067"
      }
    ],
    "optionalFiltration": "선택 사항 · 원심분리 후 상층액에 입자가 남으면 추출 완충액에 적합한 저단백질결합 0.45 µm 필터로 여과할 수 있습니다.",
    "preparationNote": "원문의 인산염 질량을 합산한 농도는 표기된 50 mM와 일치하지 않습니다. 실제 시약의 수화 상태와 최종 부피, pH를 배치 조제 기록에서 확인하세요. EDTA의 염·수화 형태와 반응 혼합물에 사용한 인산나트륨도 확인하세요.",
    "interpretation": "시료 암조건 블랭크를 측정했다면 그 값을 시료에서 빼고, 없으면 공통 암조건 블랭크를 사용합니다. 최종 식에는 억제율의 백분율 수치와 희석배수(DF)를 넣습니다.",
    "recipes": [
      {
        "name": "50 mM PBS (pH 7.0)",
        "prep": "100 mL 증류수에 0.68 g KH₂PO₄ + 0.87 g K₂HPO₄ 용해"
      },
      {
        "name": "0.1 M Methionine",
        "prep": "100 mL 증류수에 1.49 g methionine 용해"
      },
      {
        "name": "2.5 mM NBT",
        "prep": "100 mL 증류수에 205 mg nitro blue tetrazolium 용해"
      },
      {
        "name": "10 mM EDTA",
        "prep": "100 mL 증류수에 372 mg EDTA 용해"
      },
      {
        "name": "0.5 mM Riboflavin",
        "prep": "100 mL 증류수에 18.8 mg riboflavin 용해"
      },
      {
        "name": "반응 혼합물",
        "prep": "50mM pH 7.0 Sodium phosphate (93.5 μL) + 0.1M methionine (52 μL), 2.5 mM NBT (24.5 μL) + 10mM EDTA (2μL), 0.5mM riboflavin (8μL)"
      }
    ]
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
      "96웰 플레이트에서 시료 상층액 또는 H₂O₂ 표준액 50 µL, 10 mM 인산칼륨 완충액 50 µL, 1 M KI 100 µL를 섞습니다. 반응액의 최종 부피는 웰당 200 µL입니다.",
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
      },
      {
        "citation": "Velikova, V. et al. (2000).",
        "doi": "10.1016/S0168-9452(99)00197-1"
      },
      {
        "citation": "Junglee, S. et al. (2014).",
        "doi": "10.4236/ajac.2014.511081"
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
    "optionalFiltration": "선택 사항 · 원심분리 후 상층액에 입자가 남으면 KI를 넣기 전에 0.1% TCA에 적합한 0.45 µm 필터로 여과할 수 있습니다.",
    "preparationNote": "원문의 인산염 질량을 합산한 농도는 표기된 10 mM와 일치하지 않습니다. 실제 시약의 수화 상태와 최종 부피, pH를 배치 조제 기록에서 확인하세요. 1 mM H₂O₂ 원액은 35% 원액의 실제 몰농도에 따라 달라지므로 시약 라벨과 조제 기록을 대조하세요.",
    "interpretation": "생체중 기준 결과에는 같은 시료의 실측 생체중(g)을 사용합니다.",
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
  "cat": {
    "title": "Catalase Activity",
    "subtitle": "Catalase (CAT) Activity",
    "wavelengths": [
      "240"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 50 mM PBS (pH 7.0) and vortex.",
      "Repeat 5 min in liquid nitrogen followed by 10 min of sonication three times, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL supernatant, keep on ice, and analyze immediately when possible. For storage, aliquot at −80℃ and avoid repeated freeze-thaw cycles",
      "Sample: mix 197 μL reaction mixture + 3 μL enzyme extract",
      "H₂O₂ control: use 3 μL PBS instead of enzyme extract and record its slope under the same condition",
      "Prepare sample and H₂O₂ control reactions in separate wells of a 96-well plate, 200 µL per well. Read at 240 nm every 10 s for 10 min."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "3% H₂O₂",
      "Reaction mixture"
    ],
    "formulas": [
      "ΔA (corr)/min = slope (H₂O₂ control) − slope (sample)",
      "CAT activity (μmol/min/mg DW) = ΔA (corr)/min × 152.9 / l × DF"
    ],
    "storage_conditions": [
      "Enzyme extract: Keep on ice and assay promptly. Aliquot at −80 °C for longer storage and avoid repeated freeze–thaw cycles.",
      "H₂O₂: Refrigerate at 4 °C and minimize exposure to air. An amber or foil-wrapped bottle is recommended.",
      "PBS (pH 7.0): Refrigerate at 4 °C and prevent contamination."
    ],
    "unit": "μmol/min/mg DW",
    "references": [
      {
        "citation": "Aebi H. Catalase in vitro. Meth Enzymol. 1984;105:121–6.",
        "doi": "10.1016/S0076-6879(84)05016-3"
      }
    ],
    "optionalFiltration": "Optional · If particles remain after centrifugation, the supernatant may be filtered through a low-protein-binding 0.45 µm filter compatible with the extraction buffer.",
    "preparationNote": "The two phosphate salt amounts together do not give the stated 50 mM concentration. Check the salt hydration states, final volume and pH in the batch record.",
    "interpretation": "Use signed slopes (AU/min) from the same time interval. l is the actual optical path length (cm) and DF is the dilution factor.",
    "recipes": [
      {
        "name": "50 mM PBS (pH 7.0)",
        "prep": "Dissolve 0.68 g KH₂PO₄ + 0.87 g K₂HPO₄ in 100 mL distilled water"
      },
      {
        "name": "3% H₂O₂",
        "prep": "1 mL 30% H₂O₂ + 9 mL distilled water"
      },
      {
        "name": "Reaction mixture",
        "prep": "3.4 μL 3% H₂O₂ + 193.6 μL 50 mM PBS"
      }
    ]
  },
  "pod": {
    "title": "Peroxidase Activity",
    "subtitle": "Peroxidase (POD) Activity",
    "wavelengths": [
      "470"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 50 mM PBS (pH 7.0) and vortex.",
      "Repeat 5 min in liquid nitrogen followed by 10 min of sonication three times, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL supernatant, keep on ice, and analyze immediately when possible. For storage, aliquot at −80℃ and avoid repeated freeze-thaw cycles",
      "Prepare reaction mixture and add 20 μL sample extract",
      "Prepare blank by adding PBS instead of sample extract",
      "Read the sample and PBS blank reactions in separate wells of a 96-well plate, using a nominal 200 µL per well. Read at 470 nm every 10 s and subtract the blank slope from the sample slope."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "40 mM Phosphate buffer",
      "20 mM Guaiacol",
      "3% H₂O₂",
      "Reaction mixture"
    ],
    "formulas": [
      "ΔA (corr)/min = slope (sample) − slope (blank)",
      "POD activity (μmol/min/mg DW) = ΔA (corr)/min × 0.0376 / l × DF",
      "Because ε = 26.6 mM⁻¹ cm⁻¹, do not multiply by 1000"
    ],
    "storage_conditions": [
      "Enzyme extract: Keep on ice and assay promptly. Aliquot at −80 °C for longer storage and avoid repeated freeze–thaw cycles.",
      "H₂O₂: Refrigerate at 4 °C and minimize exposure to air. An amber or foil-wrapped bottle is recommended.",
      "Guaiacol: Can be stored at room temp (refrigerate for long-term), highly volatile, so keep sealed.",
      "PBS (pH 7.0): Refrigerate at 4 °C and prevent contamination."
    ],
    "unit": "μmol/min/mg DW",
    "references": [
      {
        "citation": "Rao, M.V.; Paliyath, G.; Ormrod, D.P. Ultraviolet-B-and ozone-induced biochemical changes in antioxidant enzymes of Arabidopsis thaliana. Plant Physiol. 1996, 110, 125–136.",
        "doi": "10.1104/pp.110.1.125"
      }
    ],
    "optionalFiltration": "Optional · If particles remain after centrifugation, the supernatant may be filtered through a low-protein-binding 0.45 µm filter compatible with the extraction buffer.",
    "preparationNote": "The two phosphate salt amounts together do not give the stated 50 mM, 40 mM concentration. Check the salt hydration states, final volume and pH in the batch record.",
    "interpretation": "Use signed slopes (AU/min) from the same time interval. l is the actual optical path length (cm) and DF is the dilution factor.",
    "recipes": [
      {
        "name": "50 mM PBS (pH 7.0)",
        "prep": "Dissolve 0.68 g KH₂PO₄ + 0.87 g K₂HPO₄ in 100 mL distilled water"
      },
      {
        "name": "40 mM Phosphate buffer",
        "prep": "Dissolve 0.54 g KH₂PO₄ + 0.70 g K₂HPO₄ in 100 mL distilled water"
      },
      {
        "name": "20 mM Guaiacol",
        "prep": "Dissolve 248 mg guaiacol in 100 mL distilled water"
      },
      {
        "name": "3% H₂O₂",
        "prep": "1 mL 30% H₂O₂ + 9 mL distilled water"
      },
      {
        "name": "Reaction mixture",
        "prep": "66.6 μL 40 mM phosphate buffer + 80 μL 20 mM guaiacol + 33.3 μL 3% H₂O₂"
      }
    ]
  },
  "sod": {
    "title": "Superoxide Dismutase Activity",
    "subtitle": "Superoxide Dismutase (SOD) Activity",
    "wavelengths": [
      "560"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 50 mM PBS (pH 7.0) and vortex.",
      "Repeat 5 min in liquid nitrogen followed by 10 min of sonication three times, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL supernatant, keep on ice, and analyze immediately when possible. For storage, aliquot at −80℃ and avoid repeated freeze-thaw cycles",
      "Sample: 20 μL enzyme extract + 180 μL SOD reaction mixture",
      "Light control: 20 μL PBS + 180 μL SOD reaction mixture, LED exposure",
      "Dark blank: 20 μL PBS + 180 μL SOD reaction mixture, dark condition",
      "Sample dark blank: optional, 20 μL enzyme extract + 180 μL reaction mixture, dark condition",
      "Expose to LED light at PPFD 50 μmol m⁻²s⁻¹ for 15 min, then block light",
      "Read the sample, light control and dark blank reactions at 560 nm in a 96-well plate, 200 µL per well. Use the same volume for the optional sample dark blank."
    ],
    "reagents": [
      "50 mM PBS (pH 7.0)",
      "0.1 M Methionine",
      "2.5 mM NBT",
      "10 mM EDTA",
      "0.5 mM Riboflavin",
      "50 mM sodium phosphate buffer (pH 7.0) for the reaction mixture"
    ],
    "formulas": [
      "Controlcorr = light control − dark blank",
      "Samplecorr = sample − sample dark blank or dark blank",
      "SOD inhibition (%) = ((Controlcorr − Samplecorr) / Controlcorr) × 100",
      "SOD activity (unit/mg DW) = inhibition × 0.02 × DF"
    ],
    "storage_conditions": [
      "Enzyme extract: Keep on ice and assay promptly. Aliquot at −80 °C for longer storage and avoid repeated freeze–thaw cycles.",
      "Riboflavin: Refrigerate at 4 °C. It is light-sensitive. An amber or foil-wrapped bottle and prompt use are recommended.",
      "NBT: Refrigerate at 4 °C and keep in the dark. An amber or foil-wrapped bottle is recommended.",
      "Methionine: Refrigerate at 4 °C. An amber or foil-wrapped bottle is recommended.",
      "EDTA and PBS (pH 7.0): Refrigerate at 4 °C and prevent contamination."
    ],
    "unit": "unit/mg DW",
    "references": [
      {
        "citation": "Gupta, A.S.; Webb, R.P.; Holaday, A.S.; Allen, R.D. Overexpression of superoxide dismutase protects plants from oxidative stress (induction of ascorbate peroxidase in superoxide dismutase-overexpressing plants). Plant Physiol. 1993, 103, 1067–1073.",
        "doi": "10.1104/pp.103.4.1067"
      }
    ],
    "optionalFiltration": "Optional · If particles remain after centrifugation, the supernatant may be filtered through a low-protein-binding 0.45 µm filter compatible with the extraction buffer.",
    "preparationNote": "The two phosphate salt amounts together do not give the stated 50 mM concentration. Check the salt hydration states, final volume and pH in the batch record. Also verify the EDTA salt and hydration state and the sodium phosphate specified for the reaction mixture.",
    "interpretation": "Subtract the sample dark blank when measured, or use the common dark blank. Use inhibition in percentage points and the dilution factor DF in the activity equation.",
    "recipes": [
      {
        "name": "50 mM PBS (pH 7.0)",
        "prep": "Dissolve 0.68 g KH₂PO₄ + 0.87 g K₂HPO₄ in 100 mL distilled water"
      },
      {
        "name": "0.1 M Methionine",
        "prep": "Dissolve 1.49 g methionine in 100 mL distilled water"
      },
      {
        "name": "2.5 mM NBT",
        "prep": "Dissolve 205 mg nitro blue tetrazolium in 100 mL distilled water"
      },
      {
        "name": "10 mM EDTA",
        "prep": "Dissolve 372 mg EDTA in 100 mL distilled water"
      },
      {
        "name": "0.5 mM Riboflavin",
        "prep": "Dissolve 18.8 mg riboflavin in 100 mL distilled water"
      },
      {
        "name": "Reaction mixture",
        "prep": "93.5 µL of 50 mM sodium phosphate (pH 7.0), 52 µL of 0.1 M methionine, 24.5 µL of 2.5 mM NBT, 2 µL of 10 mM EDTA and 8 µL of 0.5 mM riboflavin."
      }
    ]
  },
  "h2o2": {
    "title": "Hydrogen Peroxide Content",
    "subtitle": "Hydrogen Peroxide Content",
    "wavelengths": [
      "390"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 0.1% TCA and vortex.",
      "Repeat 5 min in liquid nitrogen followed by 10 min of sonication three times, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant and refrigerate protected from light at 4 °C. React the same day when possible. Aliquot at −20 °C for longer storage.",
      "Combine 50 µL of sample supernatant or H₂O₂ standard, 50 µL of 10 mM potassium phosphate buffer and 100 µL of 1 M KI in a 96-well plate for a final reaction volume of 200 µL per well.",
      "React in the dark for 1 h, then read at 390 nm."
    ],
    "reagents": [
      "0.1% TCA",
      "10 mM potassium phosphate buffer (pH 7.0)",
      "1 M KI",
      "1 mM H₂O₂ stock"
    ],
    "storage_conditions": [
      "TCA extract: Refrigerate protected from light at 4 °C and react the same day when possible. Aliquot at −20 °C for longer storage.",
      "H₂O₂: Minimize exposure to air. An amber or foil-wrapped bottle is recommended.",
      "KI: Refrigerate at 4 °C.",
      "TCA and phosphate buffer: Refrigerate at 4 °C after preparation and prevent contamination."
    ],
    "formulas": [
      "Use the H₂O₂ standard curve to calculate content.",
      "Concentration (mM) = (A − b) / a",
      "μmol/g DW = concentration (mM) × 2 mL / 0.02 g",
      "μmol/g FW = μmol/g DW × (0.02 g / measured fresh weight in g)"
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
    "optionalFiltration": "Optional · If particles remain after centrifugation, the supernatant may be filtered through a 0.45 µm filter compatible with 0.1% TCA before adding KI.",
    "preparationNote": "The two phosphate salt amounts together do not give the stated 10 mM concentration. Check the salt hydration states, final volume and pH in the batch record. The 1 mM peroxide stock also depends on the actual molarity of the 35% starting solution. Check the reagent label and batch record.",
    "interpretation": "For a fresh-weight result, use the measured fresh mass (g) of the same sample.",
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
        "prep": "Dissolve 100 mg of trichloroacetic acid in 100 mL of distilled water."
      },
      {
        "name": "10 mM potassium phosphate buffer (pH 7.0)",
        "prep": "Dissolve 136 mg of KH₂PO₄ and 174 mg of K₂HPO₄ in 100 mL of distilled water."
      },
      {
        "name": "1 M KI",
        "prep": "Dissolve 16.6 g of potassium iodide in 100 mL of distilled water."
      },
      {
        "name": "1 mM H₂O₂ stock",
        "prep": "5.1 µL of 35% H₂O₂ and 49.995 mL (49,995 µL) of 0.1% TCA."
      }
    ],
    "writing_guide": {
      "title": "Writing the Methods section",
      "content": [
        {
          "type": "intro",
          "text": "Example for a study that followed the cited method and microplate adaptation:"
        },
        {
          "type": "option",
          "text": "\"Hydrogen peroxide (H₂O₂) content was determined according to the method of Velikova et al. (2000), with minor modifications for microplate analysis as described by Junglee et al. (2014).\""
        }
      ]
    }
  }
};

export function oxidativeProtocols(lang = "ko") {
  return lang === "en" ? english : korean;
}
