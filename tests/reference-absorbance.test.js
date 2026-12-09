import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSample, preserveSavedMethod, reportedSampleParams } from '../src/utils/resultCalculations.js';
import { SCREENSHOT_METHOD, LAB_PDF_METHOD, ORIGINAL_METHOD, PREVIOUS_METHOD, MDA_METHOD, defaultAbsorbanceMethod } from '../src/utils/absorbanceMethods.js';
import { readCurrentAbsorbanceParameters, readHistoricalAbsorbanceParameters } from '../src/utils/calibrationStorage.js';
const sample=(analysis_type,absorbance_values,extra={})=>({analysis_type,absorbance_values,...extra});
const calc=(type,v,p,extra)=>analyzeSample(sample(type,v,extra),p);
const close=(n,v)=>assert.ok(Number.isFinite(n) && Math.abs(n-v)<1e-12*Math.max(1,Math.abs(v)),n+' vs '+v);

test('reference pigment formulas use the displayed concentrations inside the carotenoid equation',()=>{
  const v={'665.2':.5,'652.4':.3,470:.4};
  const c=calc('chlorophyll_a_b',v,{dilutionFactor:10});
  close(c.chl_a,.5626);close(c.chl_b,.2806);
  close(c.carotenoid,(400-1.91*.5626-95.15*.2806)/2250);
  close(calc('carotenoid',v).result,c.carotenoid);
  assert.equal(c.unit,'mg/g');assert.equal(c.calculation_method,SCREENSHOT_METHOD);
  assert.notEqual(calc('chlorophyll_a_b',v,{}, {calculation_method:ORIGINAL_METHOD}).carotenoid,c.carotenoid);
  close(calc('glucosinolate',{425:.2}).result,25.172);
  assert.equal(calc('glucosinolate',{425:.2}).unit,'μmol/g');
  close(calc('dpph_scavenging',{517:.7},{dpph_control:.8}).result,12.5);
  close(calc('anthocyanin',{530:.52,600:.12}).result,.4*2*449.2/(26900*.02));
  assert.equal(calc('anthocyanin',{530:.52,600:.12}).unit,'mg/g');
});

test('reference TPC and TFC use mass-axis equivalents, allow negative inversion and preserve zero',()=>{
  for(const [type,key] of [['total_phenol',765],['total_flavonoid',415]]) {
    for(const [unit,a] of [['μg/mL',.02],['mg/L',.02],['mg/mL',20],['ng/mL',.00002],['μg/L',.00002]]) {
      const p={std_a:a,std_b:.1,std_unit:unit};
      close(calc(type,{[key]:.5},p).result,2);
      close(calc(type,{[key]:.05},p).result,-.25);
      close(calc(type,{[key]:.1},p).result,0);
      assert.equal(calc(type,{[key]:.5},p).unit,'mg/g');
    }
    for(const unit of [null,'mM','invalid']) assert.equal(calc(type,{[key]:.5},{std_a:.02,std_b:.1,std_unit:unit}).result,null);
  }
});

test('each enzyme uses its own measured control, correction sign and per-assay defaults',()=>{
  close(calc('cat',{240:-.035},{cat:{h2o2_control_slope:-.005,pathlength:.5,dilutionFactor:2}}).result,.03*152.9*4);
  close(calc('pod',{470:.09,blank_slope:.01},{pod:{blank_slope:.04,pathlength:.5,dilutionFactor:2}}).result,.08*.0376*4);
  assert.equal(calc('cat',{240:-.035},{}).result,null);
  assert.equal(calc('pod',{470:.09},{}).result,null);
  close(calc('pod',{470:.09},{pod:{blank_slope:0}}).result,.09*.0376);
  const p={sod:{light_control_abs:.8,dark_blank_abs:.1,dilutionFactor:3}};
  const a=calc('sod',{560:.45,sample_dark_blank:.1},p);
  close(a.inhibition,50); close(a.result,3);assert.equal(a.unit,'unit/mg DW');
  close(calc('sod',{560:.45},p).result,3);
  close(calc('sod',{560:.45,sample_dark_blank:.05},p).result,100*(1-.4/.7)*.02*3);
  assert.equal(calc('sod',{560:.45},{sod:{light_control_abs:.8}}).result,null);
});

test('per-sample control alone supports custom optical path and dilution and survives export',()=>{
  for (const [type, sampleSlope, key, referenceSlope, factor] of [
    ['cat', -.0732, 'h2o2_control_slope', -.0066, 152.9],
    ['pod', .118, 'blank_slope', .0132, .0376]
  ]) {
    const settings = { [type]:{[key]:null,pathlength:.62,dilutionFactor:2.5} };
    const measured = sample(type,{sample_slope:sampleSlope,[key]:referenceSlope});
    const rate = type === 'cat' ? referenceSlope - sampleSlope : sampleSlope - referenceSlope;
    close(analyzeSample(measured,settings).result,rate*factor/.62*2.5);
    assert.equal(reportedSampleParams(measured,settings)[type][key],referenceSlope);
    assert.equal(analyzeSample(sample(type,{sample_slope:sampleSlope}),settings).result,null);
  }
});

test('peroxide DW/FW use actual measured fresh mass for current results only',()=>{
  const p={h2o2:{a:.5,b:.1,vol:2,dw:.02}};
  const h=calc('h2o2',{390:.3},p);
  close(h.result,40);assert.equal(h.result_fw,null);
  close(calc('h2o2',{390:.3},p,{weight:.1}).result_fw,8);
  close(calc('h2o2',{390:.05},p).result,-10);
  close(calc('h2o2',{390:.3},p,{calculation_method:ORIGINAL_METHOD}).result_fw,40);
  const workbook = { ...p, plateCalibrationSource:{curve:{unit:null,unitAssumed:true}} };
  assert.equal(calc('h2o2',{390:.3},workbook).issue,'confirm_peroxide_curve_unit');
  assert.equal(defaultAbsorbanceMethod('mda'),MDA_METHOD);
});

test('older workspace keys retain historic PDF, earlier Studio and original per-row settings',()=>{
  const data={reference_calc_params_total_phenol:{std_a:.1,std_b:0,std_unit:'μg/mL'},lab_pdf_calc_params_total_phenol:{std_a:.02,std_b:.1,std_unit:'mg/L'},calc_params_total_phenol:{std_a:.04,std_b:.1,extractVolume:4,dryMass:.1}};
  const read=(k,d)=>data[k]??d;
  const v={765:.5}, current=readCurrentAbsorbanceParameters('total_phenol',read);
  close(calc('total_phenol',v,current).result,.5);
  for(const [method,expected,unit] of [[LAB_PDF_METHOD,20,'mg/L'],[ORIGINAL_METHOD,1,'mg GAE/g DW'],[PREVIOUS_METHOD,.4,'mg GAE/g DW']]){
    const past=sample('total_phenol',v,{calculation_method:method});
    const frozen=preserveSavedMethod(past,readHistoricalAbsorbanceParameters('total_phenol',method,read));
    const r=analyzeSample(JSON.parse(JSON.stringify(frozen)),current);
    close(r.result,expected);assert.equal(r.unit,unit);
  }
  const exported=reportedSampleParams(sample('pod',{470:.09,blank_slope:.01}),{pod:{blank_slope:.04,aliquotUl:20}});
  assert.deepEqual(exported,{pod:{blank_slope:.01,dilutionFactor:1,pathlength:1}});
});
