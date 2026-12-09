// GEH Lab worksheets. Reagent amounts are recorded with the preparation notes below.
const korean = {
  "chlorophyll_a_b": {
    "title": "엽록소 및 카로티노이드",
    "subtitle": "Total Chlorophyll & Total Carotenoid",
    "wavelengths": [
      "652.4",
      "665.2",
      "470"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg과 2 mL의 90% MeOH 순서대로 혼합 후 vortex",
      "20℃에서 중간 강도로 sonication 20분간 추출 후 vortex",
      "15,000 RPM, 4℃, 10 min 조건으로 centrifuge",
      "상층액 1~1.5 mL를 회수하고 색소 분해를 줄이기 위해 차광·냉장 상태로 보관",
      "색소 추출 상층액을 96웰 플레이트에 웰당 200 µL씩 분주한 뒤 652.4, 665.2, 470 nm에서 흡광도를 측정합니다."
    ],
    "reagents": [
      "90% MeOH"
    ],
    "storage_conditions": [
      "시료 분말: 동결건조 또는 저온건조 후 밀봉·차광·방습 상태로 −20℃ 보관 권장",
      "90% MeOH 추출액: 호일 또는 갈색 용기로 차광하고 4℃에서 보관, 가능하면 당일 측정"
    ],
    "formulas": [
      "Chl a (mg/g) = (16.82 × A665.2 − 9.28 × A652.4) / 10",
      "Chl b (mg/g) = (36.92 × A652.4 − 16.54 × A665.2) / 10",
      "Carotenoid (mg/g) = (1000 × A470 − 1.91 × Chl a − 95.15 × Chl b) / 2250"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Lichtenthaler, H.K.; Buschmann, C. (2001).",
        "doi": "10.1002/0471142913.faf0403s01"
      }
    ],
    "recipes": [
      {
        "name": "90% MeOH",
        "prep": "90 mL 메탄올 + 10 mL 증류수"
      }
    ]
  },
  "total_phenol": {
    "title": "총 페놀 함량",
    "subtitle": "Total Phenolic Content",
    "wavelengths": [
      "765"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg과 90% MeOH 2 mL 순서대로 혼합 후 vortex",
      "20℃에서 중간 강도로 sonication 20분간 추출 후 vortex",
      "15,000 RPM, 4℃, 10 min 조건으로 centrifuge",
      "상층액 1~1.5 mL를 회수하고 차광·냉장 상태에서 가능한 한 당일 반응",
      "상층액 & gallic acid stock 100 μL + Folin-Ciocalteu reagent 100 μL + 증류수 1500 μL 순서대로 넣은 후 5분 방치",
      "7.5% Na₂CO₃ 용액 300 μL 넣기",
      "40분간 상온에서 반응",
      "발색이 끝난 시료 반응액과 갈산 표준 반응액을 96웰 플레이트의 서로 다른 웰에 웰당 200 µL씩 분주합니다.",
      "표준곡선과 동시에 765 nm에서 흡광도 측정"
    ],
    "reagents": [
      "7.5% Na₂CO₃",
      "Folin-Ciocalteu reagent",
      "갈산 표준원액",
      "90% MeOH",
      "증류수"
    ],
    "standard_curve_config": {
      "title": "Gallic Acid 표준곡선 계산기",
      "stock_name": "1 mg/mL Stock",
      "solvent_name": "90% MeOH",
      "stock_conc": 1000,
      "unit": "μg/mL",
      "default_total_vol": 1,
      "default_concs": [
        0,
        20,
        40,
        60,
        80,
        100
      ]
    },
    "storage_conditions": [
      "시료 분말: 동결건조 또는 저온건조 후 밀봉·차광·방습 상태로 −20℃ 보관 권장",
      "90% MeOH 추출액: 4℃ 차광 보관, 가능하면 24~48시간 내 측정",
      "Folin-Ciocalteu reagent 및 gallic acid 표준용액: 갈색 용기에 소분하여 냉장 또는 −20℃ 보관",
      "7.5% Na₂CO₃: 냉장 보관 (제조 후)"
    ],
    "formulas": [
      "함량 (mg/g) = ((A − b) / a) / 10"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Severo, J. et al. (2011).",
        "doi": "10.1016/j.foodchem.2010.11.107"
      }
    ],
    "interpretation": "A는 시료 흡광도이고, a와 b는 갈산 표준곡선의 기울기와 절편입니다.",
    "recipes": [
      {
        "name": "7.5% Na₂CO₃",
        "prep": "100 mL 증류수에 7.5 g Sodium Carbonate 용해"
      },
      {
        "name": "Folin-Ciocalteu reagent",
        "prep": "상업적으로 구입 (Sigma-Aldrich 등)"
      },
      {
        "name": "갈산 표준원액",
        "prep": "Gallic acid 10 mg + 90% MeOH 10 mL = 1 mg/mL"
      }
    ]
  },
  "total_flavonoid": {
    "title": "총 플라보노이드",
    "subtitle": "Total Flavonoid",
    "wavelengths": [
      "415"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg과 90% MeOH 2 mL 순서대로 혼합 후 vortex",
      "20℃에서 중간 강도로 sonication 20분간 추출 후 vortex",
      "15,000 RPM, 4℃, 10 min 조건으로 centrifuge",
      "상층액 1~1.5 mL를 회수하고 차광·냉장 상태에서 가능한 한 당일 반응",
      "상층액 & Quercetin stock 100 μL + 95% EtOH 300 μL + 10% AlCl₃ 20 μL + 1 M potassium acetate 20 μL + 증류수 600 μL 순서대로 넣기",
      "상온에서 40분간 반응",
      "발색이 끝난 시료 반응액과 퀘르세틴 표준 반응액을 96웰 플레이트의 서로 다른 웰에 웰당 200 µL씩 분주한 뒤 415 nm에서 판독합니다."
    ],
    "reagents": [
      "95% EtOH",
      "10% AlCl₃",
      "1 M Potassium acetate",
      "퀘르세틴 표준원액",
      "90% MeOH",
      "증류수"
    ],
    "standard_curve_config": {
      "title": "Quercetin 표준곡선 계산기",
      "volumeHint": "2 mL 튜브 사용 시 총 부피에 2.0 mL 입력을 권장합니다.",
      "stock_name": "1 mg/mL Stock",
      "solvent_name": "90% MeOH",
      "stock_conc": 1000,
      "unit": "μg/mL",
      "default_total_vol": 1,
      "default_concs": [
        0,
        10,
        20,
        40,
        60,
        80,
        100
      ]
    },
    "storage_conditions": [
      "시료 분말: 동결건조 또는 저온건조 후 밀봉·차광·방습 상태로 −20℃ 보관 권장",
      "90% MeOH 추출액: 4℃ 차광 보관, 가능하면 24~48시간 내 측정",
      "Quercetin 표준용액: 갈색 용기에 소분하여 −20℃ 차광 보관",
      "AlCl₃ 및 potassium acetate 용액: 냉장 보관 (제조 후)"
    ],
    "formulas": [
      "함량 (mg/g) = ((A − b) / a) / 10"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Chang, C.-C. et al. (2002).",
        "doi": "10.38212/2224-6614.2748"
      }
    ],
    "interpretation": "A는 시료 흡광도이고, a와 b는 퀘르세틴 표준곡선의 기울기와 절편입니다.",
    "recipes": [
      {
        "name": "95% EtOH",
        "prep": "95 mL 에탄올 + 5 mL 증류수"
      },
      {
        "name": "10% AlCl₃",
        "prep": "100 mL 증류수에 10 g Aluminum Chloride 용해"
      },
      {
        "name": "1 M Potassium acetate",
        "prep": "100 mL 증류수에 9.82 g CH₃COOK 용해"
      },
      {
        "name": "퀘르세틴 표준원액",
        "prep": "Quercetin 10 mg + 90% MeOH 10 mL = 1 mg/mL"
      }
    ]
  },
  "glucosinolate": {
    "title": "글루코시놀레이트",
    "subtitle": "Total Glucosinolate",
    "wavelengths": [
      "425"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg과 90% MeOH 2 mL 순서대로 혼합 후 vortex",
      "20℃에서 중간 강도로 sonication 20분간 추출 후 vortex",
      "15,000 RPM, 4℃, 10 min 조건으로 centrifuge",
      "상층액 1~1.5 mL를 회수하고 차광·냉장 상태에서 가능한 한 당일 반응",
      "2 mL 튜브에 상층액 50 μL + 2 mM sodium tetrachloropalladate 1.5 mL + 증류수 150 μL 순서대로 넣기",
      "1시간 동안 상온에서 반응",
      "발색이 끝난 팔라듐 반응액을 96웰 플레이트에 웰당 200 µL씩 분주한 뒤 425 nm에서 흡광도를 측정합니다."
    ],
    "reagents": [
      "2 mM Sodium tetrachloropalladate",
      "90% MeOH",
      "증류수"
    ],
    "storage_conditions": [
      "시료 분말: 건조 후 방습 상태로 −20℃ 보관, myrosinase에 의한 분해를 줄이기 위해 장시간 실온 방치 금지",
      "MeOH 추출액: 4℃ 차광 보관, 장기 보관은 피하고 가능하면 24~48시간 내 측정",
      "Sodium tetrachloropalladate 용액: 4℃ 차광 보관, 침전 또는 변색 시 새로 제조"
    ],
    "formulas": [
      "Total glucosinolate (μmol/g) = 1.40 + 118.86 × A₄₂₅"
    ],
    "unit": "μmol/g",
    "references": [
      {
        "citation": "Mawlong, I. et al. (2017).",
        "doi": "10.1080/10942912.2017.1286353"
      }
    ],
    "preparationNote": "원문 표기인 36.5 mg Na₂PdCl₄와 증류수 100 mL는 기재된 2 mM와 일치하지 않습니다. 사용한 배치의 농도를 조제 기록에서 확인하세요.",
    "recipes": [
      {
        "name": "2 mM Sodium tetrachloropalladate",
        "prep": "100 mL 증류수에 36.5 mg Na₂PdCl₄ 용해"
      }
    ]
  },
  "dpph_scavenging": {
    "title": "DPPH 라디칼 소거능",
    "subtitle": "DPPH Radical Scavenging",
    "wavelengths": [
      "517"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg과 90% MeOH 2 mL 순서대로 혼합 후 vortex",
      "20℃에서 중간 강도로 sonication 20분간 추출 후 vortex",
      "15,000 RPM, 4℃, 10 min 조건으로 centrifuge",
      "상층액 1~1.5 mL를 회수하고 차광·냉장 상태에서 가능한 한 당일 반응",
      "96-well plate에 90% MeOH 170 μL + DPPH 용액 10 μL + 상층액 20 μL 순서대로 넣기",
      "Control(Blank)의 경우 90% MeOH 20uL를 사용",
      "Parafilm으로 밀봉 후 암조건에서 1시간 동안 반응",
      "96웰 플레이트에서 반응시킨 시료와 대조구를 그대로 517 nm에서 판독합니다. 반응액의 최종 부피는 웰당 200 µL입니다."
    ],
    "reagents": [
      "90% MeOH",
      "DPPH 용액"
    ],
    "storage_conditions": [
      "DPPH: 냉장보관 (4℃), 갈색병 또는 호일 포장 권장",
      "시료 추출액: 4℃ 차광 보관, 항산화 반응성 변화를 줄이기 위해 당일 측정 권장"
    ],
    "formulas": [
      "DPPH Inhibition (%) = ((Control - Sample) / Control) × 100%"
    ],
    "unit": "% inhibition",
    "references": [
      {
        "citation": "Blois, M.S. (1958).",
        "doi": "10.1038/1811199a0"
      }
    ],
    "recipes": [
      {
        "name": "90% MeOH",
        "prep": "90 mL 메탄올 + 10 mL 증류수"
      },
      {
        "name": "DPPH 용액",
        "prep": "50 mL 90% MeOH에 200 mg DPPH (최종농도 4 mg/mL) 용해 후 호일로 포장"
      }
    ]
  },
  "anthocyanin": {
    "title": "안토시아닌",
    "subtitle": "Total Anthocyanin",
    "wavelengths": [
      "530",
      "600"
    ],
    "protocol": [
      "2 mL 튜브에 시료 20 mg과 1% HCl-MeOH 2 mL 순서대로 혼합 후 vortex",
      "40℃에서 중간 강도로 sonication 1시간 추출 후 vortex",
      "15,000 RPM, 4℃, 10 min 조건으로 centrifuge",
      "상층액 1~1.5 mL를 회수하고 산성 MeOH 추출액은 차광·냉장 상태로 보관",
      "1% HCl-MeOH로 추출한 상층액을 96웰 플레이트에 웰당 200 µL씩 분주한 뒤 530 nm와 600 nm에서 측정합니다."
    ],
    "reagents": [
      "1% HCl-MeOH",
      "1 M HCl"
    ],
    "storage_conditions": [
      "시료 분말: 동결건조 또는 저온건조 후 −20℃ 차광·방습 보관",
      "1% HCl-MeOH 추출액: 색소 안정성을 위해 4℃ 차광 보관하고 가능한 당일 측정",
      "산성 MeOH는 휘발성·부식성이 있으므로 밀봉하여 냉장 보관하고 후드에서 취급"
    ],
    "formulas": [
      "Anthocyanin (mg/g) = (A₅₃₀ - A₆₀₀) × V × n × Mw / (ε × m)",
      "V = 추출부피(mL), n = 희석배수, Mw = 449.2, ε = 26900, m = 시료무게(g)"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Yang, Y.-C. et al. (2015).",
        "doi": "10.1016/j.postharvbio.2015.02.008"
      }
    ],
    "preparationNote": "별도 1 M HCl 조제표의 100 mL는 첨가 전 물의 부피입니다. 실제 최종 부피에 따라 농도가 달라지므로 조제 기록을 확인하세요. 추출에는 위의 1% HCl-MeOH를 사용합니다.",
    "recipes": [
      {
        "name": "1% HCl-MeOH",
        "prep": "99 mL 메탄올에 1 mL 진한 염산(37%, 약 12 M)을 천천히 가하여 혼합"
      },
      {
        "name": "1 M HCl",
        "prep": "100 mL 증류수에 진한 염산(37%, 12 M) 약 8.3 mL를 천천히 첨가하여 혼합"
      }
    ]
  }
};

const english = {
  "chlorophyll_a_b": {
    "title": "Chlorophyll & Carotenoid",
    "subtitle": "Total Chlorophyll & Total Carotenoid",
    "wavelengths": [
      "652.4",
      "665.2",
      "470"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 90% MeOH and vortex.",
      "Sonicate at medium intensity for 20 min at 20 °C, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant and refrigerate protected from light to limit pigment degradation.",
      "Dispense the clarified pigment extract into a 96-well plate, 200 µL per well, and read at 652.4, 665.2 and 470 nm."
    ],
    "reagents": [
      "90% MeOH"
    ],
    "storage_conditions": [
      "Sample powder: freeze-dry or low-temperature dry, then store sealed, protected from light and moisture at −20℃.",
      "90% MeOH extract: keep in amber/foil-wrapped tubes at 4℃ and measure on the same day when possible."
    ],
    "formulas": [
      "Chl a (mg/g) = (16.82 × A665.2 − 9.28 × A652.4) / 10",
      "Chl b (mg/g) = (36.92 × A652.4 − 16.54 × A665.2) / 10",
      "Carotenoid (mg/g) = (1000 × A470 − 1.91 × Chl a − 95.15 × Chl b) / 2250"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Lichtenthaler, H.K.; Buschmann, C. Chlorophylls and carotenoids: Measurement and characterization by UV-VIS spectroscopy. Curr. Protoc. Food Anal. Chem. 2001, 1, F4.3.1–F4.3.8.",
        "doi": "10.1002/0471142913.faf0403s01"
      }
    ],
    "recipes": [
      {
        "name": "90% MeOH",
        "prep": "90 mL methanol + 10 mL distilled water"
      }
    ]
  },
  "total_phenol": {
    "title": "Total Phenolic Content",
    "subtitle": "Total Phenolic Content",
    "wavelengths": [
      "765"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 90% MeOH and vortex.",
      "Sonicate at medium intensity for 20 min at 20 °C, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant. Refrigerate protected from light and run the reaction the same day when possible.",
      "In separate tubes for supernatant and each gallic acid standard, add 100 µL of sample or standard, 100 µL of Folin–Ciocalteu reagent and 1,500 µL of distilled water, in that order. Leave for 5 min.",
      "Add 300 µL of 7.5% Na₂CO₃.",
      "React at room temperature for 40 min.",
      "After colour development, dispense the sample and gallic acid standard reaction mixtures into separate wells of a 96-well plate, 200 µL per well.",
      "Read samples and standards together at 765 nm."
    ],
    "reagents": [
      "7.5% Na₂CO₃",
      "Folin-Ciocalteu reagent",
      "Gallic acid stock",
      "90% MeOH",
      "Distilled water"
    ],
    "storage_conditions": [
      "Sample powder: freeze-dry or low-temperature dry, then store sealed, protected from light and moisture at −20℃.",
      "90% MeOH extract: store protected from light at 4℃ and measure within 24–48 h when possible.",
      "Folin-Ciocalteu reagent and gallic acid standards: aliquot in amber containers and store refrigerated or at −20℃.",
      "7.5% Na₂CO₃: store refrigerated after preparation."
    ],
    "formulas": [
      "Content (mg/g) = ((A − b) / a) / 10"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Severo, J.; Tiecher, A.; Chaves, F.C.; Silva, J.A.; Rombaldi, C.V. Gene transcript accumulation associated with physiological and chemical changes during developmental stages of strawberry cv. Camarosa. Food Chem. 2011, 126, 995–1000.",
        "doi": "10.1016/j.foodchem.2010.11.107"
      }
    ],
    "interpretation": "A is the sample absorbance. Use the slope a and intercept b of the gallic acid standard curve.",
    "standard_curve_config": {
      "title": "Gallic acid standard dilution planner",
      "stock_name": "1 mg/mL Stock",
      "solvent_name": "90% MeOH",
      "stock_conc": 1000,
      "unit": "μg/mL",
      "default_total_vol": 1,
      "default_concs": [
        0,
        20,
        40,
        60,
        80,
        100
      ]
    },
    "recipes": [
      {
        "name": "7.5% Na₂CO₃",
        "prep": "Dissolve 7.5 g Sodium Carbonate in 100 mL distilled water"
      },
      {
        "name": "Folin-Ciocalteu reagent",
        "prep": "Commercial purchase (Sigma-Aldrich etc.)"
      },
      {
        "name": "Gallic acid stock",
        "prep": "10 mg gallic acid in 10 mL of 90% MeOH (1 mg/mL)."
      }
    ]
  },
  "total_flavonoid": {
    "title": "Total Flavonoid",
    "subtitle": "Total Flavonoid",
    "wavelengths": [
      "415"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 90% MeOH and vortex.",
      "Sonicate at medium intensity for 20 min at 20 °C, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant. Refrigerate protected from light and run the reaction the same day when possible.",
      "Treat supernatant and each quercetin standard separately. Combine 100 µL of sample or standard with 300 µL of 95% EtOH, 20 µL of 10% AlCl₃, 20 µL of 1 M potassium acetate and 600 µL of distilled water, in that order.",
      "React at room temperature for 40 min.",
      "After colour development, dispense the sample and quercetin standard reaction mixtures into separate wells of a 96-well plate, 200 µL per well, and read at 415 nm."
    ],
    "reagents": [
      "95% EtOH",
      "10% AlCl₃",
      "1 M Potassium acetate",
      "Quercetin stock",
      "90% MeOH",
      "Distilled water"
    ],
    "storage_conditions": [
      "Sample powder: freeze-dry or low-temperature dry, then store sealed, protected from light and moisture at −20℃.",
      "90% MeOH extract: store protected from light at 4℃ and measure within 24–48 h when possible.",
      "Store aliquots of quercetin standards in amber containers at −20 °C, protected from light.",
      "AlCl₃ and potassium acetate solutions: store refrigerated after preparation."
    ],
    "formulas": [
      "Content (mg/g) = ((A − b) / a) / 10"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Chang, C.-C.; Yang, M.-H.; Wen, H.-M.; Chern, J.-C. Estimation of total flavonoid content in propolis by two complementary colometric methods. J. Food Drug Anal. 2002, 10, 3.",
        "doi": "10.38212/2224-6614.2748"
      }
    ],
    "interpretation": "A is the sample absorbance. Use the slope a and intercept b of the quercetin standard curve.",
    "standard_curve_config": {
      "title": "Quercetin standard dilution planner",
      "volumeHint": "For a 2 mL tube, the recommended final volume is 2.0 mL.",
      "stock_name": "1 mg/mL Stock",
      "solvent_name": "90% MeOH",
      "stock_conc": 1000,
      "unit": "μg/mL",
      "default_total_vol": 1,
      "default_concs": [
        0,
        10,
        20,
        40,
        60,
        80,
        100
      ]
    },
    "recipes": [
      {
        "name": "95% EtOH",
        "prep": "95 mL ethanol + 5 mL distilled water"
      },
      {
        "name": "10% AlCl₃",
        "prep": "Dissolve 10 g Aluminum Chloride in 100 mL distilled water"
      },
      {
        "name": "1 M Potassium acetate",
        "prep": "Dissolve 9.82 g CH₃COOK in 100 mL distilled water"
      },
      {
        "name": "Quercetin stock",
        "prep": "10 mg quercetin in 10 mL of 90% MeOH (1 mg/mL)."
      }
    ]
  },
  "glucosinolate": {
    "title": "Glucosinolate",
    "subtitle": "Total Glucosinolate",
    "wavelengths": [
      "425"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 90% MeOH and vortex.",
      "Sonicate at medium intensity for 20 min at 20 °C, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant. Refrigerate protected from light and run the reaction the same day when possible.",
      "In a 2 mL tube, mix 50 μL of supernatant + 1.5 mL of 2 mM sodium tetrachloropalladate + 150 μL of distilled water.",
      "React at room temperature for 1 hour.",
      "After colour development, dispense the palladate reaction mixture into a 96-well plate, 200 µL per well, and read at 425 nm."
    ],
    "reagents": [
      "2 mM Sodium tetrachloropalladate",
      "90% MeOH",
      "Distilled water"
    ],
    "storage_conditions": [
      "Dry powder: store moisture-proof at −20℃ and avoid long room-temperature exposure to reduce myrosinase-related degradation.",
      "Keep the MeOH extract at 4 °C, protected from light. Avoid long-term storage and measure within 24–48 h when possible.",
      "Sodium tetrachloropalladate solution: store protected from light at 4℃; prepare fresh if precipitation or color change appears."
    ],
    "formulas": [
      "Total glucosinolate (μmol/g) = 1.40 + 118.86 × A₄₂₅"
    ],
    "unit": "μmol/g",
    "references": [
      {
        "citation": "Mawlong, I., M. Sujith Kumar, B. Gurung, K. Singh, and D. Singh. 2017. \"A Simple Spectrophotometric Method for Estimating Total Glucosinolates in Mustard de-Oiled Cake.\" International Journal of Food Properties 20 (12): 3274–81",
        "doi": "10.1080/10942912.2017.1286353"
      }
    ],
    "preparationNote": "The recorded 36.5 mg Na₂PdCl₄ in 100 mL water does not give the stated 2 mM. Check the batch concentration against its preparation record.",
    "recipes": [
      {
        "name": "2 mM Sodium tetrachloropalladate",
        "prep": "Dissolve 36.5 mg Na₂PdCl₄ in 100 mL distilled water"
      }
    ]
  },
  "dpph_scavenging": {
    "title": "DPPH Radical Scavenging",
    "subtitle": "DPPH Radical Scavenging",
    "wavelengths": [
      "517"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 90% MeOH and vortex.",
      "Sonicate at medium intensity for 20 min at 20 °C, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant. Refrigerate protected from light and run the reaction the same day when possible.",
      "In a 96-well plate, add 170 μL of 90% MeOH + 10 μL of DPPH solution + 20 μL of supernatant in order.",
      "For the Control (Blank), use 20 μL of 90% MeOH instead of the supernatant.",
      "Seal with Parafilm and react in the dark for 1 hour.",
      "Read the sample and control reactions in the same 96-well plate at 517 nm. The final reaction volume is 200 µL per well."
    ],
    "reagents": [
      "90% MeOH",
      "DPPH solution"
    ],
    "storage_conditions": [
      "Refrigerate DPPH at 4 °C. An amber bottle or foil wrapping is recommended for light protection.",
      "Keep the sample extract at 4 °C, protected from light. Measure on the same day when possible to limit changes in antioxidant activity."
    ],
    "formulas": [
      "DPPH Inhibition (%) = ((Control - Sample) / Control) × 100%"
    ],
    "unit": "% inhibition",
    "references": [
      {
        "citation": "Blois, M.S. Antioxidant determinations by the use of a stable free radical. Nature 1958, 181, 1199–1200.",
        "doi": "10.1038/1811199a0"
      }
    ],
    "recipes": [
      {
        "name": "90% MeOH",
        "prep": "90 mL methanol + 10 mL distilled water"
      },
      {
        "name": "DPPH solution",
        "prep": "Dissolve 200 mg of DPPH in 50 mL of 90% MeOH (4 mg/mL) and wrap the container in foil."
      }
    ]
  },
  "anthocyanin": {
    "title": "Anthocyanin",
    "subtitle": "Total Anthocyanin",
    "wavelengths": [
      "530",
      "600"
    ],
    "protocol": [
      "Place 20 mg of sample in a 2 mL tube, add 2 mL of 1% HCl-MeOH and vortex.",
      "Sonicate at medium intensity for 1 h at 40 °C, then vortex.",
      "Centrifuge at 15,000 rpm and 4 °C for 10 min.",
      "Collect 1–1.5 mL of supernatant and refrigerate the acidified methanol extract protected from light.",
      "Dispense the clarified 1% HCl-MeOH extract into a 96-well plate, 200 µL per well, and read at 530 and 600 nm."
    ],
    "reagents": [
      "1% HCl-MeOH",
      "1 M HCl"
    ],
    "storage_conditions": [
      "Sample powder: freeze-dry or low-temperature dry and store at −20℃ protected from light and moisture.",
      "1% HCl-MeOH extract: keep protected from light at 4℃ and measure on the same day when possible.",
      "Acidified MeOH is volatile/corrosive; keep tightly sealed, refrigerated, and handle in a fume hood."
    ],
    "formulas": [
      "Anthocyanin (mg/g) = (A₅₃₀ - A₆₀₀) × V × n × Mw / (ε × m)",
      "V = extraction volume(mL), n = dilution factor, Mw = 449.2, ε = 26900, m = sample weight(g)"
    ],
    "unit": "mg/g",
    "references": [
      {
        "citation": "Yang, Y.-C., D.-W. Sun, H. Pu, N.-N. Wang, and Z. Zhu. 2015. \"Rapid Detection of Anthocyanin Content in Lychee Pericarp During Storage Using Hyperspectral Imaging Coupled with Model Fusion.\" Postharvest Biology and Technology 103: 55–65.",
        "doi": "10.1016/j.postharvbio.2015.02.008"
      }
    ],
    "preparationNote": "The separate 1 M HCl recipe specifies 100 mL of water before the acid is added. Check the final volume and concentration against the preparation record. The extraction uses the 1% HCl-MeOH above.",
    "recipes": [
      {
        "name": "1% HCl-MeOH",
        "prep": "Slowly add 1 mL of concentrated HCl (37%, approximately 12 M) to 99 mL of methanol and mix."
      },
      {
        "name": "1 M HCl",
        "prep": "Slowly add about 8.3 mL of concentrated HCl (37%, 12 M) to 100 mL of distilled water and mix."
      }
    ]
  }
};

export function pigmentProtocols(lang = "ko") {
  return lang === "en" ? english : korean;
}
