// Laboratory protocol; page numbers are displayed with each procedure.
const korean = {
  "chlorophyll_a_b": {
    "title": "엽록소 및 카로티노이드",
    "wavelengths": [
      "665.2",
      "652.4",
      "470"
    ],
    "protocol": [
      "시료마다 20 mg씩 3반복을 준비합니다.",
      "2 mL 튜브에 시료 20 mg과 90% MeOH 2 mL를 넣고 혼합합니다.",
      "20 °C에서 중간 강도로 20분간 초음파 추출합니다.",
      "4 °C, 15,000 rpm에서 10분간 원심분리합니다.",
      "상층액 1.5 mL를 회수해 냉장 보관합니다.",
      "96웰 플레이트에 200 µL씩 분주합니다. 엽록소는 652.4 nm와 665.2 nm, 카로티노이드는 470 nm에서 판독합니다."
    ],
    "reagents": [
      "90% MeOH"
    ],
    "storage_conditions": [
      "상층액 1.5 mL를 회수해 냉장 보관합니다."
    ],
    "recipes": [],
    "formulas": [
      "Ca = 16.82 × A665.2 − 9.28 × A652.4",
      "Cb = 36.92 × A652.4 − 16.54 × A665.2",
      "C(x+c) = (1,000 × A470 − 1.91 × Ca − 95.15 × Cb) / 225"
    ],
    "unit": "µg/mL",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 1쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 1쪽."
      }
    ],
    "interpretation": "Ca는 엽록소 a, Cb는 엽록소 b, C(x+c)는 총 카로티노이드의 추출액 농도입니다."
  },
  "total_flavonoid": {
    "title": "총 플라보노이드",
    "wavelengths": [
      "415"
    ],
    "protocol": [
      "엽록소·카로티노이드 측정 후 남은 90% MeOH 추출액을 사용합니다.",
      "추출액 100 µL에 95% EtOH 300 µL, 10% (w/v) AlCl₃ 20 µL, 1 M potassium acetate 20 µL, 3차 증류수 600 µL를 넣고 상온에서 40분간 반응시킵니다.",
      "96웰 플레이트에 반응액 200 µL씩 분주하고 415 nm에서 측정한 뒤 퀘르세틴 표준곡선으로 함량을 구합니다."
    ],
    "reagents": [
      "95% EtOH",
      "10% (w/v) AlCl₃",
      "1 M potassium acetate",
      "3차 증류수",
      "퀘르세틴 표준액"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "A = a × C + b",
      "C = (A − b) / a"
    ],
    "unit": "표준곡선의 농도 단위",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 1쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 1쪽."
      }
    ],
    "interpretation": "선형 표준곡선을 사용하면 C의 단위는 표준액 농도의 단위입니다. 원문은 건물중 환산식을 제시하지 않습니다.",
    "standard_curve_config": {
      "title": "Quercetin 표준곡선 계산기",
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
    }
  },
  "total_phenol": {
    "title": "총 페놀 함량",
    "wavelengths": [
      "765"
    ],
    "protocol": [
      "엽록소·카로티노이드 측정 후 남은 90% MeOH 추출액을 사용합니다.",
      "추출액 100 µL, Folin–Ciocalteu 시약 100 µL, 3차 증류수 1,500 µL를 섞어 5분간 둡니다.",
      "7.5% Na₂CO₃ 용액 300 µL를 넣고 상온에서 40분간 반응시킵니다.",
      "765 nm에서 흡광도를 측정하고 갈산 표준곡선으로 함량을 구합니다."
    ],
    "reagents": [
      "Folin–Ciocalteu 시약",
      "7.5% Na₂CO₃",
      "3차 증류수",
      "갈산 표준액"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "A = a × C + b",
      "C = (A − b) / a"
    ],
    "unit": "표준곡선의 농도 단위",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 2쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 2쪽."
      }
    ],
    "interpretation": "선형 표준곡선을 사용하면 C의 단위는 표준액 농도의 단위입니다. 원문은 건물중 환산식을 제시하지 않습니다.",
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
    }
  },
  "glucosinolate": {
    "title": "총 글루코시놀레이트",
    "wavelengths": [
      "425"
    ],
    "protocol": [
      "엽록소·카로티노이드 측정 후 남은 90% MeOH 추출액을 사용합니다.",
      "추출액 50 µL에 2 mM sodium tetrachloropalladate 1.5 mL와 3차 증류수 150 µL를 넣습니다.",
      "상온에서 1시간 반응시킨 후 425 nm에서 판독합니다."
    ],
    "reagents": [
      "2 mM sodium tetrachloropalladate",
      "3차 증류수"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "GSL (µmol/g) = 1.40 + 118.86 × A425"
    ],
    "unit": "µmol/g",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 2쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 2쪽."
      }
    ]
  },
  "dpph_scavenging": {
    "title": "DPPH 라디칼 소거능",
    "wavelengths": [
      "517"
    ],
    "protocol": [
      "엽록소·카로티노이드 측정 후 남은 90% MeOH 추출액을 사용합니다.",
      "96웰 플레이트에 90% MeOH 170 µL, DPPH 용액 10 µL, 시료 추출액 20 µL를 차례로 넣습니다.",
      "Parafilm으로 밀봉하고 암조건에서 1시간 반응시킨 뒤 517 nm에서 측정합니다."
    ],
    "reagents": [
      "90% MeOH",
      "DPPH 용액"
    ],
    "storage_conditions": [],
    "recipes": [
      {
        "name": "DPPH 용액",
        "prep": "DPPH 시약 200 mg을 90% MeOH 50 mL와 섞고, 호일로 감싸 냉장 보관합니다."
      }
    ],
    "formulas": [
      "DPPH inhibition (%) = (Acontrol − Asample) / Acontrol × 100"
    ],
    "unit": "%",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 2–3쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 2–3쪽."
      }
    ]
  },
  "anthocyanin": {
    "title": "안토시아닌",
    "wavelengths": [
      "530",
      "600"
    ],
    "protocol": [
      "시료마다 20 mg씩 3반복을 준비합니다.",
      "2 mL 튜브에 시료 20 mg과 1% HCl-MeOH 2 mL를 넣고 혼합합니다.",
      "40 °C에서 중간 강도로 1시간 초음파 추출합니다.",
      "4 °C, 15,000 rpm에서 10분간 원심분리합니다.",
      "상층액 1.5 mL를 회수해 냉장 보관합니다.",
      "1.5 mL 일회용 큐벳에 추출액을 넣고 530 nm와 600 nm에서 측정합니다."
    ],
    "reagents": [
      "1% HCl-MeOH"
    ],
    "storage_conditions": [
      "상층액 1.5 mL를 회수해 냉장 보관합니다."
    ],
    "recipes": [],
    "formulas": [
      "Anthocyanin (mg/g) = (A530 − A600) × V × n × Mw / (ε × m)",
      "V = 2 mL · Mw = 449.2 · ε = 26900 · m = 0.02 g"
    ],
    "unit": "mg/g",
    "sourceReadout": "연구실 원문 · 「흡광도 분석」 3쪽",
    "references": [
      {
        "citation": "연구실 제공 「흡광도 분석」, 3쪽."
      }
    ],
    "interpretation": "원문은 용매에 ‘90% MeOH + 10% HCl’도 병기합니다. 사용한 HCl 원액 농도는 조제 기록을 확인하세요. Mw는 시아니딘-3-글루코시드(C3G)의 분자량입니다. n은 희석배수이며, 흡광도가 1.0을 넘어 희석한 경우 실제 희석배수를 입력합니다."
  }
};

const english = {
  "chlorophyll_a_b": {
    "title": "Chlorophyll and carotenoids",
    "wavelengths": [
      "665.2",
      "652.4",
      "470"
    ],
    "protocol": [
      "Prepare three 20 mg portions of each sample.",
      "Vortex 20 mg of sample with 2 mL of 90% MeOH in a 2 mL tube.",
      "Sonicate at medium intensity for 20 min at 20 °C.",
      "Centrifuge at 15,000 rpm for 10 min at 4 °C.",
      "Collect 1.5 mL of supernatant and refrigerate.",
      "Dispense 200 µL per well. Read at 652.4 and 665.2 nm for chlorophyll and at 470 nm for carotenoids."
    ],
    "reagents": [
      "90% MeOH"
    ],
    "storage_conditions": [
      "Collect 1.5 mL of supernatant and refrigerate."
    ],
    "recipes": [],
    "formulas": [
      "Ca = 16.82 × A665.2 − 9.28 × A652.4",
      "Cb = 36.92 × A652.4 − 16.54 × A665.2",
      "C(x+c) = (1,000 × A470 − 1.91 × Ca − 95.15 × Cb) / 225"
    ],
    "unit": "µg/mL",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 1",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 1."
      }
    ],
    "interpretation": "Ca, Cb and C(x+c) are the extract concentrations of chlorophyll a, chlorophyll b and total carotenoids."
  },
  "total_flavonoid": {
    "title": "Total flavonoids",
    "wavelengths": [
      "415"
    ],
    "protocol": [
      "Use the remaining 90% MeOH extract from the chlorophyll and carotenoid measurement.",
      "Combine 100 µL extract with 300 µL 95% EtOH, 20 µL 10% (w/v) AlCl₃, 20 µL 1 M potassium acetate and 600 µL triply distilled water. React for 40 min at room temperature.",
      "Dispense 200 µL of reaction mixture per well, read at 415 nm and determine the result using the quercetin standard curve."
    ],
    "reagents": [
      "95% EtOH",
      "10% (w/v) AlCl₃",
      "1 M potassium acetate",
      "Triply distilled water",
      "Quercetin standards"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "A = a × C + b",
      "C = (A − b) / a"
    ],
    "unit": "Standard concentration unit",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 1",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 1."
      }
    ],
    "interpretation": "For a linear standard curve, C has the concentration unit of the standards. The protocol does not specify a dry-mass conversion.",
    "standard_curve_config": {
      "title": "Quercetin standard dilution planner",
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
    }
  },
  "total_phenol": {
    "title": "Total phenolic content",
    "wavelengths": [
      "765"
    ],
    "protocol": [
      "Use the remaining 90% MeOH extract from the chlorophyll and carotenoid measurement.",
      "Mix 100 µL extract, 100 µL Folin–Ciocalteu reagent and 1,500 µL triply distilled water. Wait 5 min.",
      "Add 300 µL of 7.5% Na₂CO₃ solution and react for 40 min at room temperature.",
      "Measure absorbance at 765 nm and determine the result using the gallic acid standard curve."
    ],
    "reagents": [
      "Folin–Ciocalteu reagent",
      "7.5% Na₂CO₃",
      "Triply distilled water",
      "Gallic acid standards"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "A = a × C + b",
      "C = (A − b) / a"
    ],
    "unit": "Standard concentration unit",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 2",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 2."
      }
    ],
    "interpretation": "For a linear standard curve, C has the concentration unit of the standards. The protocol does not specify a dry-mass conversion.",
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
    }
  },
  "glucosinolate": {
    "title": "Total glucosinolates",
    "wavelengths": [
      "425"
    ],
    "protocol": [
      "Use the remaining 90% MeOH extract from the chlorophyll and carotenoid measurement.",
      "Combine 50 µL extract with 1.5 mL of 2 mM sodium tetrachloropalladate and 150 µL triply distilled water.",
      "React for 1 h at room temperature and read at 425 nm."
    ],
    "reagents": [
      "2 mM sodium tetrachloropalladate",
      "Triply distilled water"
    ],
    "storage_conditions": [],
    "recipes": [],
    "formulas": [
      "GSL (µmol/g) = 1.40 + 118.86 × A425"
    ],
    "unit": "µmol/g",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 2",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 2."
      }
    ]
  },
  "dpph_scavenging": {
    "title": "DPPH radical scavenging",
    "wavelengths": [
      "517"
    ],
    "protocol": [
      "Use the remaining 90% MeOH extract from the chlorophyll and carotenoid measurement.",
      "Add 170 µL of 90% MeOH, 10 µL DPPH solution and 20 µL extract to each well in that order.",
      "Seal with Parafilm, leave in darkness for 1 h and read at 517 nm."
    ],
    "reagents": [
      "90% MeOH",
      "DPPH solution"
    ],
    "storage_conditions": [],
    "recipes": [
      {
        "name": "DPPH solution",
        "prep": "Mix 200 mg DPPH with 50 mL of 90% MeOH, wrap in foil and refrigerate."
      }
    ],
    "formulas": [
      "DPPH inhibition (%) = (Acontrol − Asample) / Acontrol × 100"
    ],
    "unit": "%",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 2–3",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 2–3."
      }
    ]
  },
  "anthocyanin": {
    "title": "Anthocyanin",
    "wavelengths": [
      "530",
      "600"
    ],
    "protocol": [
      "Prepare three 20 mg portions of each sample.",
      "Vortex 20 mg sample with 2 mL of 1% HCl-MeOH in a 2 mL tube.",
      "Sonicate at medium intensity for 1 h at 40 °C.",
      "Centrifuge at 15,000 rpm for 10 min at 4 °C.",
      "Collect 1.5 mL of supernatant and refrigerate.",
      "Transfer the extract to a 1.5 mL disposable cuvette and read at 530 and 600 nm."
    ],
    "reagents": [
      "1% HCl-MeOH"
    ],
    "storage_conditions": [
      "Collect 1.5 mL of supernatant and refrigerate."
    ],
    "recipes": [],
    "formulas": [
      "Anthocyanin (mg/g) = (A530 − A600) × V × n × Mw / (ε × m)",
      "V = 2 mL · Mw = 449.2 · ε = 26900 · m = 0.02 g"
    ],
    "unit": "mg/g",
    "sourceReadout": "Laboratory protocol · 흡광도 분석, pp. 3",
    "references": [
      {
        "citation": "Laboratory protocol supplied by GEH Lab, 흡광도 분석, pp. 3."
      }
    ],
    "interpretation": "The source also lists “90% MeOH + 10% HCl”. Check the preparation record for the HCl stock concentration. Mw is the molecular weight of cyanidin-3-glucoside (C3G). Enter the actual dilution factor n if the extract was diluted because absorbance exceeded 1.0."
  }
};

export function pigmentProtocols(lang = "ko") {
  return lang === "en" ? english : korean;
}
