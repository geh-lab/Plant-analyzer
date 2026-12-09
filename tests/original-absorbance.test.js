import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSample, effectiveSampleParams, preserveSavedMethod, absorbanceMetrics } from '../src/utils/resultCalculations.js';
import { ORIGINAL_METHOD, PREVIOUS_METHOD, UNKNOWN_METHOD, sampleCalculationMethod } from '../src/utils/absorbanceMethods.js';

const read = (type, absorbance_values, params, extra) => analyzeSample({ calculation_method:ORIGINAL_METHOD, analysis_type: type, absorbance_values, ...extra }, params);
const close = (actual, wanted) => assert.ok(Number.isFinite(actual) && Math.abs(actual - wanted) < 1e-10, actual + ' vs ' + wanted);
const uuid = 'f3f9979d-9d78-4137-9a7c-814ade6f2010';

test('original pigment results reproduce fixed divisors and preserve signed readings from the uploaded calculator', () => {
  const v = { '665.2': .5, '652.4': .3, '470': .04 };
  const p = { dilutionFactor: 2, pathlength: .5, dryMass: .4, extractVolume: 10 };
  const chlorophyll = read('chlorophyll_a_b', v, p);
  close(chlorophyll.chl_a, 1.1252);
  close(chlorophyll.chl_b, .5612);
  close(chlorophyll.total_chl, 1.6864);
  const car = (40 - 1.91 * 5.626 - 95.15 * 2.806) * 2 / 2250;
  close(chlorophyll.carotenoid, car);
  close(read('carotenoid', v, p).result, car);
  for (const [type, wavelength] of [['total_phenol',765],['total_flavonoid',415]]) {
    close(read(type, {[wavelength]:.7}, {...p,std_a:.02,std_b:.1}).result, 3);
    assert.equal(read(type, {[wavelength]:.04}, {std_a:.02,std_b:.1}).result, 0);
    assert.equal(read(type, {[wavelength]:.04}, {std_a:0}).result, null);
    close(read(type, {[wavelength]:.04}, {std_a:-.02,std_b:.1}).result, .3);
  }
});

test('anthocyanin original uses only its five original parameters and has no standard-curve prerequisite', () => {
  const values = {530: .52,600: .12};
  const stale = {std_a:.01,std_b:.1,plateCalibrationSource:{curve:{key:'530',subtractKey:'600',a:.01,b:.1,range:[0,1]}}};
  const a = read('anthocyanin', values, stale);
  close(a.result,.4 * 2 * 449.2 / (26900 * .02));
  assert.equal(a.unit,'mg/g DW');
  assert.equal(a.calculation_method,ORIGINAL_METHOD);
  close(read('anthocyanin',values,{anthocyanin:{V:5,n:3,Mw:500,epsilon:20000,m:.05}}).result,3);
  assert.equal(read('anthocyanin',{530:0,600:0},{}).result,0);
  assert.ok(read('anthocyanin',{530:0,600:.1},{}).result < 0);
  assert.equal(read('anthocyanin',{530:.1},{}).result,null);
  assert.equal(read('anthocyanin',values,{anthocyanin:{epsilon:0}}).result,null);
  close(read('glucosinolate',{425:.3},stale).result,37.058);
  assert.equal(read('glucosinolate',{425:.3},{}).unit,'μmol/g DW');
});

test('original DPPH, peroxide, CAT, POD and SOD use their controls, units and exact scaling', () => {
  close(read('dpph_scavenging',{517:.5,sample_blank:.1},{dpph_control:.8}).result,37.5);
  assert.equal(read('dpph_scavenging',{517:1.2},{dpph_control:1}).result.toFixed(0),'-20');
  const hp = {h2o2:{a:.5,b:.1,vol:2,dw:.02,dilutionFactor:7}};
  const h = read('h2o2',{390:.3},hp,{weight:.2});
  close(h.result_dw,40); close(h.result_fw,4); assert.equal(h.freshWeightFallback,false);
  const fallback = read('h2o2',{390:.3},hp); close(fallback.result_fw,40); assert.equal(fallback.freshWeightFallback,true);
  close(read('h2o2',{390:.01},hp).result,0);
  close(read('cat',{240:-.05,control_slope:-.01},{cat:{h2o2_control_slope:-.03,l:.5,DF:3,aliquotUl:800}}).result,.04*152.9*3/.5);
  close(read('pod',{470:.05,blank_slope:.01},{pod:{blank_slope:.025,pathlength:.5,dilutionFactor:2}}).result,.04*.0376*2/.5);
  const sod = read('sod',{560:.45,sample_dark_blank:.05,endpoint_ul:1},{sod:{light_control_abs:.9,dark_blank_abs:.1,df:3}});
  close(sod.inhibition,50); close(sod.result,3); assert.equal(sod.unit,'unit/mg DW');
  assert.equal(sod.endpointActivity,undefined);
});

test('archived results, measured data, active coefficients and methods survive a workspace change and reload', () => {
  const raw = { analysis_type:'anthocyanin', absorbance_values:{530:.52,600:.12} };
  const workspace = {std_a:.02,std_b:.1,dryMass:.1,extractVolume:4,dilutionFactor:2};
  const prior = preserveSavedMethod({...raw,id:uuid},workspace);
  assert.equal(prior.calculation_method,PREVIOUS_METHOD);
  const restored = JSON.parse(JSON.stringify(prior));
  const current = {anthocyanin:{V:1,n:3,Mw:380,epsilon:20000,m:.02},std_a:50};
  const historical = analyzeSample(restored,current);
  close(historical.result,1.2); assert.equal(historical.unit,'mg C3G eq./g DW');
  assert.deepEqual(effectiveSampleParams(restored,current),workspace);
  const original = preserveSavedMethod({...raw,id:'1719521321321-0.532'},workspace);
  assert.equal(original.calculation_method,ORIGINAL_METHOD);
  close(analyzeSample(original,current).result,.4 * 2 * 449.2 / (26900 * .02));
  const fresh = preserveSavedMethod({...raw,id:uuid,calculation_method:ORIGINAL_METHOD},workspace);
  assert.equal(analyzeSample(fresh,current).unit,'mg/g DW');
  assert.equal(sampleCalculationMethod({...raw,plate_import:{overrides:{std_a:.1}}}),PREVIOUS_METHOD);
  assert.equal(absorbanceMetrics('anthocyanin',historical.unit,'en',PREVIOUS_METHOD)[0][1],'C3G equivalents');
  assert.notEqual(absorbanceMetrics('anthocyanin','mg/g DW','en',ORIGINAL_METHOD)[0][1],'C3G equivalents');
  const unknown = preserveSavedMethod({id:'unidentified-lab-id',analysis_type:'cat',result:12.7,unit:'prior units',absorbance_values:{240:-.06}});
  assert.equal(unknown.calculation_method,UNKNOWN_METHOD);
  assert.equal(analyzeSample(unknown,current).result,12.7); assert.equal(analyzeSample(unknown,current).unit,'prior units');
});
