import {sources,places,layers,epochs,MIN_YEAR,MAX_YEAR,epochIndex,project,bounds} from './history.mjs';
const $=id=>document.getElementById(id);
const svgNS="http://www.w3.org/2000/svg";
const el=(tag,attrs={},text)=>{const a=document.createElement(tag);for(const [k,v] of Object.entries(attrs)) a.setAttribute(k,v);if(text!=null)a.textContent=text;return a};
const svg=(tag,attrs={},text)=>{const a=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs)) a.setAttribute(k,v);if(text!=null)a.textContent=text;return a};
const activeLayers=new Set(Object.keys(layers));
let currentIndex=-1,year=MIN_YEAR,selected=null,timer=null,scale=1,panX=0,panY=0,drag=null;
const epoch=()=>epochs[currentIndex];
const nodeId=i=>'node-'+i,routeId=i=>'route-'+i;
const unit=()=>({width:bounds.width/scale,height:bounds.height/scale});
function applyView(){
 const {width,height}=unit();
 panX=Math.min(bounds.width-width,Math.max(0,panX));panY=Math.min(bounds.height-height,Math.max(0,panY));
 $('map').setAttribute('viewBox',[panX,panY,width,height].join(' '));
 $('map').classList.toggle('zoomed',scale>1);
 $('zoom-in').disabled=scale>=3;$('zoom-out').disabled=scale<=1;$('reset-view').disabled=scale<=1;
}
function resetView(){scale=1;panX=panY=0;applyView()}
function zoom(f){
 const old=unit(); const cx=panX+old.width/2,cy=panY+old.height/2;
 scale=Math.max(1,Math.min(3,scale*f));const u=unit();panX=cx-u.width/2;panY=cy-u.height/2;applyView();
}
function centerOn(point){if(scale<=1)return;const [x,y]=project(point),u=unit();panX=x-u.width/2;panY=y-u.height/2;applyView()}
$('zoom-in').addEventListener('click',()=>zoom(1.5));
$('zoom-out').addEventListener('click',()=>zoom(1/1.5));
$('reset-view').addEventListener('click',resetView);
const map=$('map');
map.addEventListener('pointerdown',e=>{
 if(scale<=1 || e.target.closest('.map-node,.route-node') || e.button!==0)return;
 drag={x:e.clientX,y:e.clientY,panX,panY,id:e.pointerId};
 map.setPointerCapture(e.pointerId);map.classList.add('dragging')
});
map.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;const ratio=unit().width/map.getBoundingClientRect().width;
 panX=drag.panX-(e.clientX-drag.x)*ratio;panY=drag.panY-(e.clientY-drag.y)*ratio;applyView()
});
function endDrag(){drag=null;map.classList.remove('dragging')}
map.addEventListener('pointerup',endDrag);map.addEventListener('pointercancel',endDrag);map.addEventListener('lostpointercapture',endDrag);
function drawGeography(){
 const entries=[['ARABIAN SEA',[64.2,15],true],['BAY OF BENGAL',[90.2,14],true],['HIMALAYAS',[83.3,31.4],false],['INDUS VALLEY',[68.3,28.5],false],['DECCAN PLATEAU',[78.5,13.4],false]];
 $('geography').replaceChildren(...entries.map(([label,pt,sea])=>{const [x,y]=project(pt);return svg('text',{x,y,class:'geo-label'+(sea?' sea':'')},label)}))
}
drawGeography();resetView();
function refLink(id,short=false){
 const s=sources[id];const a=el('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},short?s.title+' →':s.title);
 if(!short)a.append(el('small',{},s.author+' →'));return a
}
function symbol(layer){return el('span',{class:'symbol'+(layer==='routes'?' route':''),style:'--symbol:'+layers[layer].color,'aria-hidden':'true'})}
for(const [key,layer] of Object.entries(layers)){
 const b=el('button',{class:'layer-button','aria-pressed':'true',title:layer.description,'data-layer':key});
 b.append(symbol(key),document.createTextNode(layer.title));b.addEventListener('click',()=>{
  if(activeLayers.has(key))activeLayers.delete(key);else activeLayers.add(key);b.setAttribute('aria-pressed',String(activeLayers.has(key)));
  if(selected&&!visibleSelection(selected))selected=null;drawMap();drawList();drawDetails()
 });$('legend').append(b)
}
const chapterButtons=epochs.map((e,i)=>{
 const b=el('button',{class:'chapter-button','aria-label':e.period+': '+e.name,'aria-current':'false','data-epoch':i});
 b.append(el('small',{},e.start.toString()),el('span',{},e.short));b.addEventListener('click',()=>{pause();setYear(e.start,true)});$('chapters').append(b);return b
});
function visibleSelection(id){
 if(!id)return false;
 const [type,str]=id.split('-'),i=+str;
 return type==='node'?!!epoch().nodes[i]&&activeLayers.has(epoch().nodes[i].layer):!!epoch().routes[i]&&activeLayers.has('routes');
}
function keyboardClick(g,fn){g.addEventListener('click',fn);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
function selection(id,fromList=false){
 if(!visibleSelection(id))return;selected=id;
 if(fromList&&id.startsWith('node-'))centerOn(places[epoch().nodes[+id.split('-')[1]].place].point);
 for(const item of document.querySelectorAll('[data-selection]')){
   const match=item.dataset.selection===selected;item.classList.toggle('selected',match);item.setAttribute('aria-pressed',String(match));
   item.querySelector('.map-link')?.classList.toggle('selected',match)
 }
 drawDetails()
}
function drawMap(){
 const e=epoch();$('regions').replaceChildren();$('journeys').replaceChildren();$('nodes').replaceChildren();
 if(activeLayers.has('routes'))e.routes.forEach((route,i)=>{
  const [x1,y1]=project(places[route.from].point),[x2,y2]=project(places[route.to].point);
  const dx=x2-x1,dy=y2-y1;const cx=(x1+x2)/2-dy*route.bend,cy=(y1+y2)/2+dx*route.bend;
  const d='M '+x1+' '+y1+' Q '+cx+' '+cy+' '+x2+' '+y2;
  const id=routeId(i),title=places[route.from].name+' to '+places[route.to].name;
  const g=svg('g',{class:'route-node',role:'button',tabindex:'0','aria-label':title+' — '+route.kind,'data-selection':id,'aria-pressed':String(selected===id)});
  g.append(svg('title',{},title+': '+route.claim));
  const line=svg('path',{d,class:'map-link '+route.kind+(selected===id?' selected':'')});
  if(route.kind!=='exchange')line.setAttribute('marker-end','url(#arrow)');
  g.append(line,svg('path',{d,class:'link-hit'}));keyboardClick(g,()=>selection(id));$('journeys').append(g)
 });
 e.nodes.forEach((node,i)=>{
  if(!activeLayers.has(node.layer))return;
  const p=places[node.place],[x,y]=project(p.point),[lx,ly]=p.label??[10,-10],color=layers[node.layer].color,id=nodeId(i);
  if(p.region)$('regions').append(svg('ellipse',{cx:x,cy:y,rx:node.place==='north'?68:55,ry:node.place==='north'?40:34,fill:color,'fill-opacity':'.12',stroke:color,class:'map-region'}));
  const g=svg('g',{class:'map-node'+(selected===id?' selected':''),transform:'translate('+x+' '+y+')',role:'button',tabindex:'0','aria-label':p.name+' — '+layers[node.layer].title,'aria-pressed':String(selected===id),'data-selection':id});
  g.append(svg('title',{},p.name+': '+node.claim));
  g.append(svg('circle',{r:p.region?12:11,class:'dot-ring',stroke:color}),svg('circle',{r:p.region?6:6.5,class:'dot',fill:color}),svg('circle',{r:23,class:'hit'}));
  const label=svg('text',{x:lx,y:ly,class:'marker-label','text-anchor':lx===0?'middle':lx<0?'end':'start'},p.name);g.append(label);
  keyboardClick(g,()=>selection(id));$('nodes').append(g)
 });
}
function drawList(){
 const e=epoch();const list=$('places');list.replaceChildren();
 function button(id,label,layer){
  const b=el('button',{class:'place-select','aria-pressed':String(selected===id),'data-selection':id});
  b.append(symbol(layer),document.createTextNode(label));b.addEventListener('click',()=>selection(id,true));list.append(b)
 }
 e.nodes.forEach((n,i)=>{if(activeLayers.has(n.layer))button(nodeId(i),places[n.place].name,n.layer)});
 if(activeLayers.has('routes'))e.routes.forEach((r,i)=>button(routeId(i),places[r.from].name+(r.kind==='exchange'?' ↔ ':' → ')+places[r.to].name,'routes'));
 if(!list.children.length)list.append(el('p',{class:'uncertainty'},'No visible locations in this chapter. Turn on a map layer.'));
}
function drawDetails(){
 const d=$('details');d.replaceChildren();
 if(!visibleSelection(selected)){
   d.append(el('p',{},'Choose a place or connection to read its story and sources.'));return
 }
 const [type,str]=selected.split('-'),i=+str;let title,claim,refs;
 if(type==='node'){
  const n=epoch().nodes[i],p=places[n.place];title=p.name;claim=n.claim;refs=n.refs;
 }else{const r=epoch().routes[i];title=places[r.from].name+(r.kind==='exchange'?' ↔ ':' → ')+places[r.to].name;claim=r.claim;refs=r.refs}
 d.append(el('h4',{},title),el('p',{},claim));
 const sourceLinks=el('div',{class:'refs'});for(const ref of refs) sourceLinks.append(refLink(ref,true));d.append(sourceLinks)
}
function render(){
 const e=epoch();$('chapter-number').textContent='CHAPTER '+String(currentIndex+1).padStart(2,'0')+' / '+String(epochs.length).padStart(2,'0');
 $('chapter-urdu').textContent=e.urdu;$('period').textContent=e.period;$('chapter-title').textContent=e.name;
 $('register').textContent=e.register;$('summary').textContent=e.summary;$('change').textContent=e.change;
 $('uncertainty').textContent=e.uncertainty;$('map-period').textContent=e.period;$('map-name').textContent=e.name;
 $('chapter-sources').replaceChildren(...e.refs.map(id=>refLink(id)));
 for(const [i,b] of chapterButtons.entries())b.setAttribute('aria-current',String(i===currentIndex));
 $('previous').disabled=currentIndex===0;$('next').disabled=currentIndex===epochs.length-1;
 drawMap();drawList();drawDetails()
}
function setYear(value,scroll=false){
 const newIndex=epochIndex(value);year=Math.max(MIN_YEAR,Math.min(MAX_YEAR,Math.floor(Number(value)||MIN_YEAR)));
 $('year').value=year;$('year-value').value=String(year);
 $('year').setAttribute('aria-valuetext',year+' — '+epochs[newIndex].name);
 if(newIndex!==currentIndex){currentIndex=newIndex;selected=null;resetView();render()}
 if(scroll&&chapterButtons[currentIndex]) {
   const b=chapterButtons[currentIndex],rail=$('chapters');
   if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=Math.max(0,b.offsetLeft-rail.offsetLeft-(rail.clientWidth-b.clientWidth)/2)
 }
}
function pause(){if(timer!==null)clearInterval(timer);timer=null;$('play').setAttribute('aria-pressed','false');$('play').textContent='Play journey'}
function play(){
 if(timer!==null){pause();return}
 if(currentIndex===epochs.length-1)setYear(MIN_YEAR,true);
 $('play').setAttribute('aria-pressed','true');$('play').textContent='Pause journey';
 timer=setInterval(()=>{if(currentIndex===epochs.length-1){pause();return}setYear(epochs[currentIndex+1].start,true);if(currentIndex===epochs.length-1)pause()},4200)
}
$('play').addEventListener('click',play);
$('first').addEventListener('click',()=>{pause();setYear(MIN_YEAR,true)});
$('previous').addEventListener('click',()=>{pause();setYear(epochs[Math.max(0,currentIndex-1)].start,true)});
$('next').addEventListener('click',()=>{pause();setYear(epochs[Math.min(epochs.length-1,currentIndex+1)].start,true)});
$('year').addEventListener('input',e=>{pause();setYear(e.target.value,true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const modal=$('info-dialog');
const notes=[
 ['How to read this atlas','Move the slider through time, play the chapter sequence, or select a chapter. Choose a map marker or the corresponding button to inspect the evidence. Use the layer buttons to isolate linguistic contact, literature, institutions or connections. Zoom in with + and drag the map; reset with ⊙.'],
 ['What the map does not show','This is a qualitative, explicitly selective atlas of changing centres, not an animated reconstruction of language populations. No historical political borders or continuous spread are inferred. Broad influence regions are deliberately approximate. Connections are curves between regional or urban anchors: they represent scholarly accounts of migration, patronage or exchange, never measured routes. Chapter boundaries are editorial waypoints, not exact transitions.'],
 ['The caravan motif','The title celebrates Urdu’s history of circulation. It should not be read as an etymological explanation or a claim that the language began as a camp pidgin. The name Urdu is much later than the Indo-Aryan speech varieties from which Hindi-Urdu and Dakhani developed.'],
 ['Cartography','Natural Earth II shaded-relief raster and 1:50m land/river vectors, public domain; crop from 52–96° E and 6–38° N. WGS 84 plate carrée. Contemporary physical terrain is used as a constant point of orientation. Place coordinates are approximate contemporary city positions; labels identify historical places or regions.']
];
function showDialog(kind){
 $('dialog-title').textContent=kind==='sources'?'Bibliography':'How to read the atlas';const c=$('dialog-content');c.replaceChildren();
 if(kind==='sources'){
  for(const [id,s] of Object.entries(sources)){const row=el('div',{class:'dialog-source'});row.append(refLink(id,true),el('p',{},s.author));c.append(row)}
  const row=el('div',{class:'dialog-source'});row.append(el('a',{href:'https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/',target:'_blank',rel:'noopener noreferrer'},'Natural Earth II shaded relief →'),el('p',{},'Public domain cartographic basemap'));c.append(row)
 }else for(const [title,body] of notes)c.append(el('h3',{},title),el('p',{},body));
 modal.showModal()
}
$('about-open').addEventListener('click',()=>showDialog('about'));$('method-open').addEventListener('click',()=>showDialog('about'));$('sources-open').addEventListener('click',()=>showDialog('sources'));$('close-dialog').addEventListener('click',()=>modal.close());
setYear(MIN_YEAR);
