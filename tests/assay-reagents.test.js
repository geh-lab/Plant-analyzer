import { test } from "node:test";
import assert from "node:assert/strict";
import { getAssayReagents } from "../src/data/assayReagents.js";
import { pigmentProtocols } from "../src/data/pigmentProtocols.js";
import { oxidativeProtocols } from "../src/data/oxidativeProtocols.js";

test("both languages reflect the reagents, vessels and units in the laboratory PDF", () => {
  for (const lang of ["ko", "en"]) {
    const pigments = pigmentProtocols(lang);
    const oxidative = oxidativeProtocols(lang);
    const ant = pigments.anthocyanin;
    assert.deepEqual(ant.reagents, ["1% HCl-MeOH"]);
    assert.match(ant.protocol.join(" "), /1.5 mL (일회용 큐벳|disposable cuvette)/);
    assert.doesNotMatch(ant.protocol.join(" "), /96|200 [µμ]L|C3G/);
    assert.match(ant.interpretation, /C3G/);
    assert.equal(pigments.chlorophyll_a_b.unit, "µg/mL");
    assert.equal(pigments.glucosinolate.unit, "µmol/g");
    assert.match(pigments.glucosinolate.reagents[0], /2 mM/);
    assert.match(getAssayReagents("dpph_scavenging", lang).recipes[0].prep, /200 mg/);
    for (const k of ["cat", "pod", "sod", "h2o2"]) {
      assert.match(oxidative[k].protocol.join(" "), /0.45 µm/);
    }
    assert.doesNotMatch(pigments.dpph_scavenging.protocol.join(" "), /0.45/);
    assert.match(oxidative.pod.protocol.join(" "), /pH 6.1/);
    assert.match(oxidative.sod.protocol.join(" "), /0.5 mM/);
    assert.match(oxidative.sod.protocol.join(" "), /560 nm.+517 nm/);
    for (const k of ["cat", "pod"]) {
      assert.match(oxidative[k].formulas.join(" "), /1,000/);
    }
    assert.match(getAssayReagents("mda", lang).sources[0].url, /mda.pdf/);
  }
  assert.equal(getAssayReagents("__proto__"), undefined);
});
