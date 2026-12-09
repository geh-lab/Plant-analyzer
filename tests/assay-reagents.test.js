import { test } from "node:test";
import assert from "node:assert/strict";
import { getAssayReagents } from "../src/data/assayReagents.js";
import { pigmentProtocols } from "../src/data/pigmentProtocols.js";
import { oxidativeProtocols } from "../src/data/oxidativeProtocols.js";

test("both translations preserve the worksheet preparation amounts, vessels, controls and units", () => {
  for (const lang of ["ko", "en"]) {
    const pigments = pigmentProtocols(lang);
    const oxidative = oxidativeProtocols(lang);
    const assays = {...pigments,...oxidative};
    const ant = pigments.anthocyanin;
    assert.equal(ant.unit,"mg/g");
    assert.deepEqual(ant.reagents,["1% HCl-MeOH","1 M HCl"]);
    assert.match(ant.recipes[0].prep,/99 mL/);
    assert.match(ant.recipes[0].prep,/1 mL/);
    assert.match(ant.recipes[0].prep,/37%/);
    assert.match(ant.recipes[1].prep,/8\.3 mL/);
    assert.match(ant.preparationNote,/100 mL/);
    assert.match(ant.protocol.at(-1),/200 [μµ]L/);
    assert.match(ant.protocol.at(-1),/96/);
    assert.doesNotMatch(JSON.stringify(ant),/cuvette|큐벳|C3G|standard_curve_config/i);
    assert.match(pigments.chlorophyll_a_b.formulas[2],/1\.91 × Chl a − 95\.15 × Chl b\) \/ 2250/);
    assert.equal(pigments.chlorophyll_a_b.unit,"mg/g");
    assert.equal(pigments.glucosinolate.unit,"μmol/g");
    assert.match(pigments.glucosinolate.preparationNote,/36\.5 mg/);
    assert.match(pigments.dpph_scavenging.recipes[1].prep,/200 mg/);
    for (const [k,method] of Object.entries(assays)) {
      const reagent = getAssayReagents(k,lang);
      assert.equal(reagent.recipes.length, method.reagents.length,k);
      assert.ok(reagent.handling.length > 0,k);
      if (["cat","pod","sod","h2o2"].includes(k)) assert.match(method.optionalFiltration,/0\.45 µm/);
      else assert.equal(method.optionalFiltration,undefined,k);
    }
    for(const [id,n] of [["total_phenol",6],["total_flavonoid",7]]){
      assert.equal(assays[id].unit,"mg/g");
      assert.equal(assays[id].standard_curve_config.default_concs.length,n);
      assert.equal(assays[id].standard_curve_config.default_total_vol,1);
      assert.match(assays[id].formulas[0],/\/ 10$/);
    }
    assert.match(oxidative.cat.formulas[0],/H₂O₂ control\).*−.*sample\)/i);
    assert.match(oxidative.pod.formulas[0],/sample\).*−.*blank\)/i);
    assert.match(oxidative.cat.formulas[1],/152\.9/);
    assert.match(oxidative.pod.formulas[1],/0\.0376/);
    assert.deepEqual(oxidative.sod.wavelengths,["560"]);
    assert.match(oxidative.sod.recipes.at(-1).prep,/93\.5 [μµ]L/);
    assert.match(oxidative.sod.formulas.at(-1),/0\.02 × DF/);
    assert.ok(oxidative.h2o2.formulas.some(s=>/FW.+(측정한 FW|measured fresh weight)/.test(s)));
    assert.match(getAssayReagents("mda",lang).sources[0].url,/mda.pdf/);
  }
  assert.equal(getAssayReagents("__proto__"),undefined);
});
