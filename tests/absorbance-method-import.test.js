import assert from 'node:assert/strict';
import test from 'node:test';
import { assayTemplate, readAssayCsv } from '../src/utils/assayCsv.js';
import { analyzeSample } from '../src/utils/resultCalculations.js';
import { makeCsv } from '../src/utils/resultData.js';
import { defaultAbsorbanceMethod, LAB_PDF_METHOD, SCREENSHOT_METHOD, ORIGINAL_METHOD, PREVIOUS_METHOD, UNKNOWN_METHOD } from '../src/utils/absorbanceMethods.js';
import { plottedResult, resultCohorts } from '../src/utils/absorbanceResultView.js';
import { exampleAbsorbance } from '../src/components/results/exampleReadings.js';

test('anthocyanin template uses actual paired wavelengths and CSV archives retain their original per-sample equation', () => {
  const [sample] = readAssayCsv(assayTemplate('anthocyanin'),'anthocyanin','en');
  assert.equal(sample.calculation_method,SCREENSHOT_METHOD);
  const current = analyzeSample(sample,{std_a:200,std_b:10});
  assert.equal(current.unit,'mg/g');
  assert.ok(Math.abs(current.result-(.283-.063)*2*449.2/(26900*.02))<1e-12);
  const oldCsv = makeCsv([['Sample Name','Treatment Name','530','600','C3G equivalents (mg C3G eq./g DW)','QC','Calculation parameters'],
    ['Leaf A','T',.53,.03, .25,'OK',JSON.stringify({std_a:.2,std_b:0,extractVolume:2,dryMass:.02})]]);
  const [old] = readAssayCsv(oldCsv,'anthocyanin','en');
  assert.equal(old.calculation_method,PREVIOUS_METHOD);
  const oldResult = analyzeSample(old,{std_a:100});
  assert.equal(oldResult.unit,'mg C3G eq./g DW');assert.ok(Math.abs(oldResult.result-.25)<1e-12);
  const groups=resultCohorts([{...old,...oldResult},{...sample,...current}],'anthocyanin','en');
  assert.deepEqual(groups.map(g=>g.unit),['mg/g','mg C3G eq./g DW']);
  assert.ok(groups.every(g=>g.samples.length===1));
});

test('original and earlier calculations stay in separate figure cohorts even with identical units',()=>{
  const groups=resultCohorts([ORIGINAL_METHOD,PREVIOUS_METHOD].map(method=>({
    analysis_type:'cat',calculation_method:method,unit:'μmol/min/mg DW',result:5
  })),'cat','ko');
  assert.equal(groups.length,2);assert.notEqual(groups[0].id,groups[1].id);
  const [missing]=readAssayCsv(makeCsv([['Sample Name','Treatment Name','530','600','Result unit','Recorded result','Calculation method','Calculation parameters','QC'],
    ['Legacy','G',null,null,'a.u.',7,UNKNOWN_METHOD,'{}','Unknown']]),'anthocyanin');
  assert.equal(analyzeSample(missing).result,7);assert.equal(analyzeSample(missing).unit,'a.u.');
  assert.equal(plottedResult({result_fw:5,freshWeightFallback:true},'result_fw'),null);
  assert.equal(plottedResult({result_fw:5,freshWeightFallback:false},'result_fw'),5);
});

test('each absorbance example is for its selected assay and uses the real calculation engine',()=>{
  const assays=['chlorophyll_a_b','carotenoid','total_flavonoid','total_phenol','glucosinolate','anthocyanin','cat','pod','sod','h2o2','dpph_scavenging','mda'];
  for (const lang of ['ko','en']) for (const assay of assays) {
    const samples=exampleAbsorbance(lang,assay);
    assert.equal(samples.length,10);
    for (const s of samples) {
      assert.equal(s.analysis_type,assay);assert.equal(s.calculation_method,defaultAbsorbanceMethod(assay));
      assert.ok(Number.isFinite(s.result),assay+' must have a numeric example');
      assert.ok(!s.issue,assay+' unexpected issue '+s.issue);
    }
  }
});


test('previous PDF-era SOD readings retain their recorded 517 nm channel on CSV reimport',()=>{
  const text=makeCsv([['Sample Name','Treatment Name','560','517','Calculation method','QC','Calculation parameters'],
    ['Sample','G',null,.25,LAB_PDF_METHOD,'OK',JSON.stringify({sod:{wavelength:'517',light_control_abs:.5,aliquotUl:20,reactionUl:200,tissueMgPerMl:10}})]]);
  const [archive]=readAssayCsv(text,'sod','en');
  assert.deepEqual(archive.absorbance_values,{'517':.25}); assert.equal(analyzeSample(archive).inhibition,50);
  assert.throws(()=>readAssayCsv('treatment_name,sample_name,517\nG,Sample,0.25','sod'));
  const [actual]=readAssayCsv('treatment_name,sample_name,560,sample_dark_blank\nG,Sample,0.4,0.1','sod');
  assert.equal(actual.calculation_method,SCREENSHOT_METHOD);
  assert.equal(analyzeSample(actual,{sod:{light_control_abs:.8,dark_blank_abs:.2}}).inhibition,50);
});

test('CAT and POD CSV entry distinguish a per-minute slope from one optical reading', () => {
  for (const [type, nm, control] of [['cat','240','h2o2_control_slope'],['pod','470','blank_slope']]) {
    const imported = header => readAssayCsv(makeCsv([
      ['sample_name','treatment_name',header,control], ['S','G',.24,0]
    ]),type,'en');
    for (const header of [nm,'delta_A','slope']) assert.throws(() => imported(header), /numeric reading/);
    for (const header of ['sample_slope','dA_min','ΔA/min','ΔA'+nm+'/min']) {
      const [row] = imported(header);
      assert.equal(row.absorbance_values.sample_slope,.24);
      assert.equal(row.absorbance_values[control],0);
    }
  }
});

test('archive and template imports reject mismatched assays with shared or missing channels', () => {
  assert.throws(()=>readAssayCsv(assayTemplate('cat'),'pod','en'), /different assay/);
  const makeArchive = (channel, params, type='') => makeCsv([
    ['Sample Name','Treatment Name',channel,'Calculation method','Calculation parameters','QC', ...(type ? ['Analysis type'] : [])],
    ['S','G',.2,SCREENSHOT_METHOD,JSON.stringify(params),'OK', ...(type ? [type] : [])]
  ]);
  assert.throws(()=>readAssayCsv(makeArchive('sample_slope',{cat:{h2o2_control_slope:0}},'cat'),'pod','en'), /different assay/);
  assert.throws(()=>readAssayCsv(makeArchive('sample_slope',{cat:{h2o2_control_slope:0}}),'pod','en'), /different assay/);
  assert.throws(()=>readAssayCsv(makeArchive('425',{}),'total_phenol','en'), /different assay/);
  const [old] = readAssayCsv(makeArchive('425',{}),'glucosinolate','en');
  assert.equal(analyzeSample(old).result,1.4+118.86*.2);
});
