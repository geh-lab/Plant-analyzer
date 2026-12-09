import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeSample, confirmSavedCurveUnit, preserveSavedMethod, reportedSampleParams } from '../src/utils/resultCalculations.js';
import { LAB_PDF_METHOD, ORIGINAL_METHOD, MDA_METHOD, PREVIOUS_METHOD, SCREENSHOT_METHOD, defaultAbsorbanceMethod } from '../src/utils/absorbanceMethods.js';
import { readAbsorbanceParameters,readCurrentAbsorbanceParameters,currentAbsorbanceParameterKey } from '../src/utils/calibrationStorage.js';

const sample=(analysis_type,absorbance_values,extra={})=>({analysis_type,absorbance_values,calculation_method:LAB_PDF_METHOD,...extra});
const calc=(type,readings,settings={},extra)=>analyzeSample(sample(type,readings,extra),settings);
const near=(v,expected)=>assert.ok(Number.isFinite(v) && Math.abs(v-expected)<1e-10*Math.max(1,Math.abs(expected)),v+' vs '+expected);

test('lab PDF pp. 1–3 uses extract concentration, confirmed standard-axis units, and the printed mass basis',()=>{
  const chl=calc('chlorophyll_a_b',{'665.2':.5,'652.4':.3,470:.4},{dilutionFactor:9});
  near(chl.chl_a,5.626); near(chl.chl_b,2.806); near(chl.carotenoid,(400-1.91*5.626-95.15*2.806)/225);
  assert.equal(chl.unit,'μg/mL'); assert.equal(chl.calculation_method,LAB_PDF_METHOD);
  for (const [type,key] of [['total_phenol',765],['total_flavonoid',415]]) {
    const p={std_a:.02,std_b:.1,std_unit:'mg/L',dryMass:99};
    near(calc(type,{[key]:.5},p).result,20);
    assert.equal(calc(type,{[key]:.5},p).unit,'mg/L');
    assert.equal(calc(type,{[key]:.05},p).issue,'below_calibration');
    assert.equal(calc(type,{[key]:.5},{...p,std_unit:null}).result,null);
  }
  const gsl=calc('glucosinolate',{425:.3});
  near(gsl.result,37.058); assert.equal(gsl.unit,'μmol/g');
  assert.deepEqual(reportedSampleParams(sample('glucosinolate',{425:.3}),{std_a:10}),{});
  near(calc('dpph_scavenging',{517:.5,sample_blank:.1},{dpph_control:.8}).result,37.5);
  const antho=calc('anthocyanin',{530:.52,600:.12});
  near(antho.result,.4*2*449.2/(26900*.02)); assert.equal(antho.unit,'mg/g');
  assert.equal(defaultAbsorbanceMethod('h2o2'),SCREENSHOT_METHOD);
  assert.equal(defaultAbsorbanceMethod('mda'),MDA_METHOD);
});

test('PDF POD ×1000 and CAT coefficient, volume ratio and dry tissue normalization are independent of any blank',()=>{
  const pod=calc('pod',{470:.07,blank_slope:.02},{pod:{tissueMgPerMl:10}});
  near(pod.activityPerMl,.07*199.9*1000/(26.6*20)); near(pod.result,pod.activityPerMl/10);
  const cat=calc('cat',{240:-.03,control_slope:-.005},{cat:{tissueMgPerMl:5}});
  near(cat.activityPerMl,.03*200*1000/(43.6*3)); near(cat.result,cat.activityPerMl/5);
  assert.equal(calc('cat',{240:-.03}).result,null); near(calc('cat',{240:-.03}).activityPerMl,cat.activityPerMl);
  near(calc('cat',{240:.03},{cat:{slopeConvention:'as-entered',tissueMgPerMl:5}}).result,cat.result);
  near(calc('cat',{240:-.03},{cat:{slopeConvention:'as-entered',tissueMgPerMl:5}},{plate_import:{fit:{slope:-.03}}}).result,cat.result);
});

test('SOD uses matched channel and direct control; missing wavelength or aliquot is never silently filled',()=>{
  const v={517:.3,560:.35,sample_dark_blank:.023};
  const p={wavelength:'560',light_control_abs:.7,aliquotUl:20,tissueMgPerMl:10,dark_blank_abs:.1};
  const sod=calc('sod',v,{sod:p});
  near(sod.inhibition,50); near(sod.activityPerMl,10); near(sod.result,1);
  near(calc('sod',v,{sod:{...p,wavelength:'517'}}).inhibition,100*(1-.3/.7));
  assert.equal(calc('sod',{560:.35},{sod:{...p,wavelength:'517'}}).issue,'missing_reading');
  assert.equal(calc('sod',v,{sod:{...p,wavelength:''}}).issue,'confirm_sod_wavelength');
  const partial=calc('sod',v,{sod:{...p,aliquotUl:null}});
  near(partial.inhibition,50); assert.equal(partial.activityPerMl,null);
});

test('previous original and Studio calculations cannot inherit the lab PDF settings',()=>{
  const raw=sample('anthocyanin',{530:.52,600:.12});
  const archive=preserveSavedMethod({...raw,id:'1719521321321',calculation_method:ORIGINAL_METHOD},{anthocyanin:{V:5}});
  near(analyzeSample(archive,{anthocyanin:{V:99}}).result,.4*5*449.2/(26900*.02));
  assert.equal(analyzeSample(archive,{}).unit,'mg/g DW');
  const older=preserveSavedMethod({...raw,id:'f3f9979d-9d78-4137-9a7c-814ade6f2010',calculation_method:PREVIOUS_METHOD},{std_a:.02,std_b:.1,dryMass:.1,extractVolume:4,dilutionFactor:2});
  near(analyzeSample(older,{}).result,1.2); assert.equal(analyzeSample(older,{}).unit,'mg C3G eq./g DW');
  const storage={calc_params_anthocyanin:{std_a:.02,anthocyanin:{V:5}}};
  const read=(key,fallback)=>storage[key]??fallback;
  assert.deepEqual(readCurrentAbsorbanceParameters('anthocyanin',read),{});
  assert.equal(readAbsorbanceParameters('anthocyanin',read).std_a,.02);
  storage[currentAbsorbanceParameterKey('anthocyanin')]={anthocyanin:{V:4}};
  assert.equal(readCurrentAbsorbanceParameters('anthocyanin',read).anthocyanin.V,4);
});

test('manual deferred unit confirmation is bound to matching source, signal, repeat and curve',()=>{
  const curve={key:'765',a:2,b:1,range:[0,12],unit:null,source:'standards',unitAssumed:true};
  const row=sample('total_phenol',{765:5},{calculation_method:LAB_PDF_METHOD,plate_import:{file:'run.xlsx',sheet:'plate',signal:'raw',repeat:2,curve,overrides:{std_a:2,std_b:1,std_unit:null}}});
  const p={std_unit:'mM',plateCalibrationSource:{fileName:'run.xlsx',sheetName:'plate',signal:'raw',repeat:2,curve}};
  assert.equal(analyzeSample(row,p).issue,'confirm_standard_unit');
  const confirmed=confirmSavedCurveUnit(row,p);
  assert.equal(analyzeSample(confirmed,{}).unit,'mM'); near(analyzeSample(confirmed,{}).result,2);
  assert.equal(confirmSavedCurveUnit(row,{...p,plateCalibrationSource:{...p.plateCalibrationSource,repeat:1}}),row);
});
