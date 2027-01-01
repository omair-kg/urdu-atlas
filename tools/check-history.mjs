import assert from 'node:assert/strict';
import {epochs,epochIndex,MIN_YEAR,MAX_YEAR,places,sources,layers,project,bounds} from '../history.mjs';
assert.equal(MIN_YEAR,1000);assert.equal(MAX_YEAR,2025);assert.equal(epochs.length,10);
for(let y=MIN_YEAR;y<=MAX_YEAR;y++){
 const e=epochs[epochIndex(y)];assert(e&&y>=e.start&&y<=e.end);assert.equal(epochs.filter(e=>e.start<=y&&e.end>=y).length,1)
}
assert.equal(epochIndex(0),0);assert.equal(epochIndex(3000),epochs.length-1);assert.equal(epochIndex(NaN),0);
const valid=(refs)=>{assert(refs.length);for(const r of refs)assert(sources[r],r)};
for(const e of epochs){
 valid(e.refs);assert(e.nodes.length);assert(e.uncertainty);assert(e.change);assert(e.summary);
 const seen=new Set();
 for(const n of e.nodes){assert(places[n.place]);assert(layers[n.layer]);assert(n.layer!=='routes');assert(!seen.has(n.place));seen.add(n.place);assert(n.claim);valid(n.refs)}
 for(const r of e.routes){assert(seen.has(r.from)&&seen.has(r.to));assert.notEqual(r.from,r.to);assert(['movement','exchange','influence'].includes(r.kind));assert(Number.isFinite(r.bend));assert(r.claim);valid(r.refs)}
}
for(const p of Object.values(places)){const [x,y]=project(p.point);assert(x>0&&x<bounds.width&&y>0&&y<bounds.height,p.name)}
assert.deepEqual(project([bounds.west,bounds.north]),[0,0]);assert.deepEqual(project([bounds.east,bounds.south]),[bounds.width,bounds.height]);
for(const s of Object.values(sources)){assert(s.title&&s.author);assert.equal(new URL(s.url).protocol,'https:')}
assert(epochs[epochIndex(1700)].routes.some(r=>r.to==='delhi'&&r.from==='aurangabad'));
assert(epochs[epochIndex(1947)].routes.some(r=>r.to==='lahore'&&r.from==='delhi'));
console.log('PASS: all 1,026 years map to one chapter; every node, connection and citation is valid.');
