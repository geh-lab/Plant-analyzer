import test from 'node:test';
import assert from 'node:assert/strict';
import { heatmapColour, heatmapPalette, heatmapScales, heatmapText, orientHeatmap, wrapHeatmapText } from '../src/components/results/heatmapData.js';

test('heatmap uses independent per-column ranges and distinguishes zero, flat and missing cells', () => {
  const columns = ['pigment','activity','fixed','empty'].map(key => ({key}));
  const rows = [{values:{pigment:0,activity:-100,fixed:1}}, {values:{pigment:1,activity:100,fixed:1,empty:Infinity}}, {values:{pigment:null,activity:0}}];
  const scales = heatmapScales(columns,rows);
  assert.deepEqual(scales, [{min:0,max:1},{min:-100,max:100},{min:1,max:1},null]);
  assert.deepEqual(heatmapColour(0,scales[0]), heatmapPalette[0]);
  assert.deepEqual(heatmapColour(0,scales[1]), heatmapPalette[2]);
  assert.deepEqual(heatmapColour(1,scales[2]), heatmapPalette[2]);
  assert.deepEqual(heatmapColour(1,scales[0]), heatmapPalette[4]);
  assert.notDeepEqual(heatmapColour(null,scales[0]), heatmapColour(0,scales[0]));
  assert.deepEqual(heatmapColour(0,{min:-1e308,max:1e308}),heatmapPalette[2]);
});

test('long identifiers wrap without truncation and downloaded labels are XML-safe', () => {
  const name='온실처리구실험반복1';
  const lines=wrapHeatmapText(name,4,text => Array.from(text).length);
  assert.equal(lines.join(''),name);
  assert.ok(lines.every(s => s.length <= 4));
  assert.equal(heatmapText('A\u0000\ud800B'),'A  B');
});

test('transposition moves original samples, units and independent metric scales together', () => {
  const matrix = {
    columns: [
      {key:'mass',label:'Dry mass',unit:'mg'}, {key:'rate',label:'Rate',unit:'µmol/s'},
      {key:'empty',label:'Missing'}, {key:'constant',label:'Fixed',unit:'%'}
    ],
    rows: [
      {name:'Leaf 1',group:'Control',values:{mass:0,rate:10000,constant:'2'}},
      {name:'Leaf 2',group:'Control',values:{mass:'1',rate:100,empty:' ',constant:2}},
      {name:'Leaf 1',group:'Treated',values:{mass:2,rate:-9800,empty:'invalid'}}
    ]
  };
  const normal = orientHeatmap(matrix, false);
  const flipped = orientHeatmap(matrix, true);
  assert.equal(normal.hasConstant, true);
  assert.deepEqual(flipped.rows.map(r => r.detail), ['mg', 'µmol/s', '', '%']);
  assert.deepEqual(flipped.columns.map(c => c.detail), ['Control', 'Control', 'Treated']);
  for (const [i, row] of normal.rows.entries()) for (const [j, column] of normal.columns.entries()) {
    const original = normal.cell(row, column);
    const transposed = flipped.cell(flipped.rows[j], flipped.columns[i]);
    assert.deepEqual(original, transposed);
  }
  assert.equal(flipped.cell(flipped.rows[0], flipped.columns[1]).value, 1);
  assert.deepEqual(flipped.rows[1].scale, { min:-9800, max:10000 });
  assert.equal(flipped.rows[2].scale, null);
  assert.equal(flipped.cell(flipped.rows[3], flipped.columns[2]).value, null);
});

test('nearby values have continuously interpolated colours and high-contrast text', () => {
  const scale = { min:0, max:100 };
  const luminance = hex => {
    const rgb = [1,3,5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255)
      .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  };
  const fills = new Set();
  let previous = -1;
  for (let n = 0; n <= 100; n++) {
    const [fill, ink] = heatmapColour(n, scale);
    const bg = luminance(fill), fg = luminance(ink);
    assert.ok((Math.max(bg, fg) + .05) / (Math.min(bg, fg) + .05) >= 4.5);
    assert.ok(bg > previous);
    previous = bg;
    fills.add(fill);
  }
  assert.equal(fills.size, 101);
});
