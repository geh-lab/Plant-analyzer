import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distributionData, makeLineWrapper, tukeySummary, valueAxis, xmlLabel } from '../src/utils/distributionPlot.js';
import { summarize } from '../src/utils/resultData.js';

test('box plot uses interpolated quartiles, Tukey fences and all outliers', () => {
  const stats = tukeySummary([1,2,3,4,5,6,100,null,'']);
  assert.deepEqual(stats,{q1:2.5,median:4,q3:5.5,whiskerLow:1,whiskerHigh:6,outliers:[100]});
  assert.deepEqual(tukeySummary([0,0,0,0,-5,0,9]).outliers,[-5,9]);
  assert.deepEqual(tukeySummary([3]),{q1:3,median:3,q3:3,whiskerLow:3,whiskerHigh:3,outliers:[]});
  assert.equal(tukeySummary([]),null);
  const atFence=tukeySummary([0,2,2,3,4,4,7]);
  assert.equal(atFence.whiskerHigh,7);
  assert.equal(atFence.outliers.length,0);
});
test('chart data keeps signed samples and genuine zeroes, discards missing readings, and forces grouping for boxes', () => {
  const obs=[{group:'G',name:'A',value:-2},{group:'G',name:'B',value:0},{group:'A',name:'C',value:8},{group:'A',name:'D',value:null}];
  const grouped=distributionData(obs,'bar','group');
  assert.deepEqual(grouped.rows.map(r=>[r.name,r.mean,r.count,r.se]),[['A',8,1,null],['G',-1,2,1]]);
  assert.equal(grouped.low,-2);
  assert.equal(grouped.high,8);
  const samples=distributionData(obs,'point','sample');
  assert.deepEqual(samples.rows.map(r=>r.name),['A','B','C']);
  assert.equal(samples.rows[1].mean,0);
  assert.equal(distributionData(obs,'box','sample').rows.length,2);
  assert.equal(distributionData(obs.slice(2,3),'bar','sample').low,0);
  assert.equal(distributionData(obs.slice(0,1),'bar','sample').high,0);
  assert.deepEqual(distributionData([],'point','group'),{rows:[],grouped:true,low:0,high:1});
});
test('formatting preserves complete names and chart data is not sliced', () => {
  const name='긴 이름🌱 <A & B> '.repeat(25);
  assert.equal(makeLineWrapper('ko')(name,120,14).join(''),name);
  assert.deepEqual(makeLineWrapper('en')('Open circles show outliers.',150,10),['Open circles ','show outliers.']);
  assert.equal(xmlLabel('A\u0001B'),'A B');
  const many=Array.from({length:6000},(_,i)=>({group:'A',name:'S'+i,value:i}));
  assert.equal(distributionData(many,'point','sample').rows.length,6000);
  assert.equal(distributionData(many,'box','group').rows[0].box.median,2999.5);
});

test('plotted domain tracks the selected uncertainty and individual observation overlay', () => {
  const obs = [1,3,5].map((value,i)=>({name:'Sample '+i,group:'Leaf',value}));
  const sd = distributionData(obs,'point','group','en','sd');
  assert.equal(sd.rows[0].error,2);
  assert.deepEqual([sd.low,sd.high],[1,5]);
  assert.equal(distributionData(obs,'point','group','en','se').rows[0].error,2/Math.sqrt(3));
  const hidden = distributionData(obs,'point','group','en','none');
  assert.ok(hidden.low>1 && hidden.high<5);
  assert.equal(hidden.rows[0].error,null);
  const overlay = distributionData(obs,'point','group','en','none',true);
  assert.deepEqual([overlay.low,overlay.high],[1,5]);
  assert.deepEqual(overlay.rows[0].samples,obs);
  assert.equal(distributionData(obs,'point','sample','en','sd').rows[0].error,null);
  assert.equal(distributionData(obs.slice(1,2),'bar','group','en','sd').rows[0].error,null);
});

test('readable Cartesian ticks cover opposite extremes and retain finite sample errors', () => {
  for(const [minimum,maximum] of [[-1e300,1.7e300],[1e-310,2.4e-310],[-Number.MAX_VALUE,Number.MAX_VALUE],[Number.MIN_VALUE,2*Number.MIN_VALUE],[2,2+Number.EPSILON*2]]){
    const a=valueAxis(minimum,maximum);
    assert.ok(a.ticks.length>=2 && a.ticks.length<=9);
    assert.equal(new Set(a.ticks.map(t=>t.label)).size,a.ticks.length);
    assert.ok(a.fraction(minimum)>=-1e-12 && a.fraction(maximum)<=1+1e-12);
    assert.ok(a.ticks.every(t=>Number.isFinite(t.fraction)&&Number.isFinite(Number(t.label))));
  }
  const values=[1e308,1.6e308];
  const {mean,sd,se}=summarize(values);
  assert.ok(Math.abs(mean/1e308-1.3)<1e-12);
  assert.ok(Math.abs(se/1e308-.3)<1e-12);
  assert.ok(Math.abs(sd/1e308-Math.sqrt(.18))<1e-12);
  assert.equal(summarize([-Number.MAX_VALUE,Number.MAX_VALUE]).se,Number.MAX_VALUE);
  assert.ok(summarize([1e-280,2e-280]).sd>0);
});
