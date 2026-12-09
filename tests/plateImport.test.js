import test from "node:test";
import assert from "node:assert/strict";
import { buildPlatePreview, buildPlateSamples } from "../src/utils/plateImport.js";
import { analyzeSample, effectiveSampleParams } from "../src/utils/resultCalculations.js";

function channel(label, wavelength, values, repeat=1, kind="raw") {
  return {label,key:label,kind,wavelength,values,repeat,flags:{},cells:{}};
}
const config={selectedWells:new Set(["A1","A2"]),groups:{},names:{},defaultGroup:"Trial",fileName:"reader.xlsx",sheetName:"Plate",useCalibration:true};

test("plate curve uses the selected channel, original standards and sample-only scope",()=>{
  const sheet={layout:{A1:{label:"SPL1"},A2:{label:"SPL2"},B1:{label:"STD1",concentration:0},B2:{label:"STD2",concentration:1},B3:{label:"STD3",concentration:2}},
    metadata:{},blocks:[channel("415",415,{A1:.7,A2:1.2,B1:.1,B2:.5,B3:.9})]};
  const preview=buildPlatePreview(sheet,"total_flavonoid",{standardUnit:"μg/mL"});
  assert.equal(preview.calibration.overrides.std_a,.4);
  const samples=buildPlateSamples(preview,config);
  assert.equal(samples.length,2);
  const workspace={std_a:2,std_b:0,std_unit:"μg/mL",extractVolume:2,dryMass:.02};
  assert.ok(Math.abs(analyzeSample(samples[0],workspace).result-.15)<1e-10);
  assert.equal(analyzeSample(samples[1],workspace).issue,"outside_plate_curve");
  assert.equal(effectiveSampleParams(samples[0],workspace).extractVolume,2);
  assert.equal(workspace.std_a,2);
  assert.equal(analyzeSample({...samples[1],plate_import:null},workspace).result,.06);
});

test("DPPH imports the original A517 and uses control wells; matched SPLC stays a separate raw well",()=>{
  const sheet={layout:{A1:{label:"SPL1"},A2:{label:"SPLC1"},A3:{label:"CTL1"}},blocks:[channel("517",517,{A1:.4,A2:.1,A3:.6})]};
  const preview=buildPlatePreview(sheet,"dpph_scavenging");
  const samples=buildPlateSamples(preview,config);
  assert.equal(samples.length,1);
  assert.deepEqual(samples[0].absorbance_values,{"517":.4});
  assert.equal(preview.rows.find(r=>r.well==="A2").role,"sample_blank");
  assert.equal(samples[0].plate_import.channels.length,1);
  near(analyzeSample(samples[0]).result,100/3);
});

test("nominal wavelengths require review and corrected outputs are kept distinct from raw AU",()=>{
  const sheet={layout:{A1:{label:"SPL1"}},blocks:[channel("665",665,{A1:.5}),channel("652",652,{A1:.3}),channel("470",470,{A1:.4}),
    channel("Corrected [470]",470,{A1:.64},1,"corrected")]};
  const preview=buildPlatePreview(sheet,"chlorophyll_a_b");
  assert.equal(preview.needsWavelengthConsent,true);
  assert.deepEqual(preview.signals,["raw"]);
  const [sample]=buildPlateSamples(preview,config);
  assert.equal(sample.absorbance_values["665.2"],.5);
  assert.equal(sample.plate_import.channels[0].wavelength,665);
  assert.equal(buildPlatePreview(sheet,"mda").compatible,false);
  assert.deepEqual(buildPlateSamples(buildPlatePreview(sheet,"mda"),config),[]);
});

test("averaging technical repeats keeps zeros and withholds wells missing a chosen read",()=>{
  const sheet={layout:{A1:{label:"SPL1"},A2:{label:"SPL2"}},
    blocks:[channel("560",560,{A1:0,A2:.4}),channel("560[2]",560,{A1:.2},2)]};
  const preview=buildPlatePreview(sheet,"sod",{repeat:"mean"});
  assert.equal(preview.rows[0].values["560"],.1);
  assert.equal(preview.rows[1].valid,false);
  assert.deepEqual(preview.rows[0].source.map(c=>c.reading),[0,.2]);
});

test("identifies the compatible assay for a file dropped in a different workspace",async()=>{
  const {identifyPlateAssays}=await import("../src/utils/plateImport.js");
  const cat={blocks:[],kinetics:[{kind:"raw",wavelength:240}]};
  assert.deepEqual(identifyPlateAssays(cat),["cat"]);
  assert.deepEqual(identifyPlateAssays({blocks:[channel("530",530,{}),channel("600",600,{})]}),["anthocyanin"]);
  assert.deepEqual(identifyPlateAssays({blocks:[]}),[]);
});

function standardPlate(wavelength, xs, values, metadata={}) {
  const layout={A1:{label:"SPL1"}}, wells={A1:.2};
  xs.forEach((x,i)=>{
    const well="B"+(i+1);
    layout[well]={label:"STD"+(i+1),concentration:x};
    wells[well]=values[i];
  });
  return {layout,metadata,blocks:[channel(String(wavelength),wavelength,wells)],curves:[]};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);

test("Epoch phenol, flavonoid and peroxide standards match independent fits from the exported readings",()=>{
  for(const [method,nm,x,y,a,b,r2] of [
    ["total_phenol",765,[0,20,40,60,80,100],[.04,.086,.128,.174,.248,.285],.00251,.034666667,.991810757],
    ["total_flavonoid",415,[0,10,20,40,60,80,100],[.042,.064,.114,.16,.233,.315,.342],.003160410,.041467577,.989300636],
    ["h2o2",390,[.05,.1,.2,.4,.6,.8,1],[.056,.067,.083,.117,.151,.186,.219],.170754717,.048731806,.999837754]
  ]) {
    const sheet=standardPlate(nm,x,y,method==="h2o2"?{concentrationUnit:"mM"}:{});
    const {calibration,calibrationStatus}=buildPlatePreview(sheet,method);
    assert.equal(calibrationStatus.state,"ready");assert.equal(calibration.points.length,x.length);
    assert.equal(calibration.curve.source,"standards");assert.equal(calibration.curve.unitAssumed,method!=="h2o2");
    near(calibration.curve.a,a);near(calibration.curve.b,b);near(calibration.curve.r2,r2);
    if (method==="h2o2") {
      const blanked=[.006,.017,.033,.068,.102,.136,.169];
      sheet.blocks.push(channel("Blank 390",390,Object.fromEntries(blanked.map((v,i)=>["B"+(i+1),v])),1,"blanked"));
      const blank=buildPlatePreview(sheet,method,{signal:"blank"}).calibration;
      near(blank.curve.a,.170880503);near(blank.curve.b,-.001039084);near(blank.curve.r2,.999795822);
      assert.deepEqual(blank.curve.range,[.05,1]);
    }
  }
});

test("new glucosinolate and anthocyanin XLSX samples use original measurements even on plates containing standards",()=>{
  const gsl=standardPlate(425,[0,.01,.02],[.1,.4,.7],{concentrationUnit:"mg/mL"});
  const antho=standardPlate(530,[0,10,20],[.2,.45,.55],{concentrationUnit:"mg/L"});
  antho.blocks.push(channel("600",600,{A1:.08,B1:.1,B2:.25,B3:.25}));
  for(const [sheet,type,expected] of [[gsl,"glucosinolate",1.40+118.86*.2],[antho,"anthocyanin",(.2-.08)*2*449.2/(26900*.02)]]) {
    const preview=buildPlatePreview(sheet,type);
    assert.equal(preview.calibration,null);assert.equal(preview.calibrationStatus,undefined);
    if (type === "anthocyanin") for (const lang of ["ko","en"]) {
      const notices=preview.notices.map(n=>n[lang]).join(" ");
      assert.match(notices,/200 µL/);assert.match(notices,/96/);assert.doesNotMatch(notices,/cuvette|큐벳/i);
    }
    const [sample]=buildPlateSamples(preview,config);
    assert.equal(sample.plate_import.overrides,undefined);
    near(analyzeSample(sample,{std_a:12,std_b:8}).result,expected);
  }
});

test("reported-only linear curves require an unambiguous signal and preserve missing bounds and fit quality",()=>{
  const sheet=standardPlate(415,[],[]);
  const reported={name:"StdCurve",formula:"Y=A*X+B",slope:.4,intercept:.02,unit:"mg/mL"};
  sheet.curves=[reported];
  const outcome=()=>buildPlatePreview(sheet,"total_flavonoid");
  assert.equal(outcome().calibration.curve.source,"reader");near(outcome().calibration.curve.a,.0004);
  assert.equal(outcome().calibration.curve.unitAssumed,false);
  assert.equal(outcome().calibration.curve.range,null);assert.equal(outcome().calibration.curve.r2,null);
  assert.deepEqual(outcome().calibration.points,[]);
  reported.signal="A765";assert.equal(outcome().calibration,null);delete reported.signal;
  sheet.blocks.push(channel("415[2]",415,{A1:.21},2));
  assert.equal(outcome().calibration,null);reported.signal="415";assert.equal(outcome().calibration,null);
  reported.signal="415[2]";assert.equal(outcome().calibration,null);
  assert.equal(buildPlatePreview(sheet,"total_flavonoid",{repeat:2}).calibration.curve.source,"reader");
  assert.equal(buildPlatePreview(sheet,"total_flavonoid",{repeat:"mean"}).calibration,null);
  reported.formula="Y=A*X^2+B";assert.equal(buildPlatePreview(sheet,"total_flavonoid",{repeat:2}).calibration,null);
});

test("reader equations stay visible as provenance but never supply the new GSL or anthocyanin result",()=>{
  const gsl=standardPlate(425,[],[]);
  gsl.blocks.push(channel("Corrected [425]",425,{A1:.4},1,"corrected"));
  const antho=standardPlate(530,[],[]);
  antho.blocks.push(channel("600",600,{A1:.08}));
  for(const [sheet,type,signal] of [[gsl,"glucosinolate","425"],[antho,"anthocyanin","A530 − A600"]]) {
    sheet.curves=[{name:"StdCurve",formula:"Y=A*X+B",slope:.1,intercept:.2,signal}];
    const p=buildPlatePreview(sheet,type);assert.equal(p.calibration,null);assert.equal(p.calibrationStatus,undefined);
    assert.deepEqual(p.reportedCurve,sheet.curves[0]);
  }
});

test("plate guidance distinguishes the matched reader equation from other reported signals", () => {
  const sheet=standardPlate(415,[],[]);
  const other={name:"Other",formula:"Y=A*X+B",slope:.2,intercept:.02,unit:"mg/L",signal:"765"};
  const used={...other,name:"Matching",signal:"415",slope:.4};
  sheet.curves=[other,used];
  assert.equal(buildPlatePreview(sheet,"total_flavonoid").calibration.reader, used);
  const standardSheet=standardPlate(415,[0,10,20],[.1,.2,.3]);
  standardSheet.curves=[other,used];
  assert.equal(buildPlatePreview(standardSheet,"total_flavonoid").calibration.reader,null);
});

test('a phenol or flavonoid file has its own confirmed concentration unit, without borrowing one from another fit',()=>{
  const file=standardPlate(765,[0,10,20],[.1,.2,.3]);
  const base=buildPlatePreview(file,'total_phenol');
  assert.equal(base.calibration.curve.unit,null);
  assert.equal(base.calibration.overrides.std_unit,null);
  const [row]=buildPlateSamples(base,config);
  assert.equal(analyzeSample(row,{std_unit:'mg/mL'}).issue,'confirm_mass_curve_unit');
  const confirmed=buildPlatePreview(file,'total_phenol',{standardUnit:'mg/L'});
  near(confirmed.calibration.curve.a,.01);
  assert.equal(confirmed.calibration.curve.unitConfirmed,true);
  const [confirmedRow]=buildPlateSamples(confirmed,config);
  near(analyzeSample(confirmedRow,{std_unit:'mg/mL'}).result,1);
  assert.equal(analyzeSample(confirmedRow).unit,'mg/g');
  file.metadata.concentrationUnit='µM';
  assert.equal(buildPlatePreview(file,'total_phenol').calibration,null);
  file.metadata.concentrationUnit='mg/mL';
  const declared=buildPlatePreview(file,'total_phenol');
  assert.equal(declared.calibration.curve.unitAssumed,false);
  near(declared.calibration.curve.a,.00001);assert.equal(declared.calibration.overrides.std_unit,'μg/mL');
});

test('SOD imports only A560 and applies the chosen light and dark wells, including a measured zero',()=>{
  const sheet={layout:{A1:{label:'SPL1'},B1:{label:'Light'},C1:{label:'Dark'}},blocks:[
    channel('560',560,{A1:.3,B1:.8,C1:0}),channel('517',517,{A1:.19,B1:.5,C1:.1})
  ]};
  const p=buildPlatePreview(sheet,'sod'),[raw]=buildPlateSamples(p,{...config,useCalibration:false});
  assert.deepEqual(raw.absorbance_values,{'560':.3});assert.equal(analyzeSample(raw).issue,'invalid_control');
  assert.deepEqual(p.calibration.overrides.sod,{light_control_abs:.8,dark_blank_abs:0});
  const [sample]=buildPlateSamples(p,{...config,sampleDarkBlanks:{A1:.1}});
  near(analyzeSample(sample).inhibition,75);near(analyzeSample(sample).result,1.5);
  assert.deepEqual(sample.plate_import.lightWells,['B1']);assert.deepEqual(sample.plate_import.darkWells,['C1']);
  sheet.blocks.shift();assert.equal(buildPlatePreview(sheet,'sod').compatible,false);
});

test('CAT/POD keep signed slopes and explicitly selected controls fitted to the same time window',()=>{
  for (const [type,lambda,readings,reference,key] of [['cat',240,[.7,.6,.5],-.05,'h2o2_control_slope'],['pod',470,[.2,.3,.4],.02,'blank_slope']]) {
    const sheet={layout:{A1:{label:'SPL1'},B1:{label:'BLK1'},C1:{label:'CTL1'}},kinetics:[{
      wavelength:lambda,kind:'raw',times:[0,30,60],values:{A1:readings,B1:[.1,.11,.12],C1:[.6,.57,.55]}
    }]};
    const p=buildPlatePreview(sheet,type),[record]=buildPlateSamples(p,config);
    near(record.absorbance_values.sample_slope,type==='cat'?-.2:.2);
    const overrides=record.plate_import.overrides[type];near(overrides[key],reference);
    near(analyzeSample(record).result,type==='cat'?.15*152.9:.18*.0376);
    assert.equal(record.plate_import.fit.wavelength,lambda);assert.equal(record.plate_import.fit.unit,'ΔA/min');
    const [raw]=buildPlateSamples(p,{...config,useCalibration:false});
    assert.equal(analyzeSample(raw).issue,'invalid_control');
  }
});

test('H₂O₂ import attaches measured per-well fresh mass and the confirmed standard unit',()=>{
  const sheet=standardPlate(390,[0,100,200],[.1,.2,.3]);
  const p=buildPlatePreview(sheet,'h2o2');
  assert.equal(p.calibration.curve.unit,null);
  const known=buildPlatePreview(sheet,'h2o2',{standardUnit:'μM'});
  assert.equal(known.calibration.curve.confirmedInputUnit,'μM');assert.equal(known.calibration.curve.unit,'mM');
  const [row]=buildPlateSamples(known,{...config,freshWeights:{A1:.25}});
  near(analyzeSample(row).result_fw,.8);near(analyzeSample(row).result,10);
  assert.equal(analyzeSample(buildPlateSamples(known,config)[0]).result_fw,null);
});
