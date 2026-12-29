// DOM contract test; not a real-browser or visual test.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
class Element{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.hidden=false;this.open=false;this.dataset={};this.style={setProperty(){}};this.events={};this.attrs={};this.classList={toggle(){}};this.clientWidth=1440;}
 append(...x){this.children.push(...x)}
 replaceChildren(...x){this.children=x}
 addEventListener(n,f){this.events[n]=f}
 setAttribute(n,v){this.attrs[n]=v}
 createTHead(){const x=new Element('thead');this.append(x);return x}
 createTBody(){const x=new Element('tbody');this.append(x);return x}
 insertRow(){const x=new Element('tr');this.append(x);return x}
 insertCell(){const x=new Element('td');this.append(x);return x}
 focus(){}
 showModal(){this.open=true}
 close(){this.open=false;this.events.close?.()}
}
const ids={};const html=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const [,id] of html.matchAll(/id="([^"]+)"/g))ids[id]=new Element();
ids.gallery.hidden=true;
const switchButtons=['lower','upper'].map(l=>{const e=new Element('button');e.dataset.level=l;return e;});
const document={getElementById:id=>ids[id],createElement:tag=>new Element(tag),querySelectorAll:()=>switchButtons,body:new Element(),addEventListener(){}};
const ctx={document,window:{addEventListener(){}},location:{hash:'#home'},requestAnimationFrame:f=>f(),setTimeout};vm.createContext(ctx);
for(const f of ['assets/data/curriculum.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
for(const [l,num] of [['lower',6],['upper',9]]){
 run(`location.hash='#${l}';renderRoute()`);
 assert.equal(ids.track.children.length,num);
 for(let i=0;i<num;i++){
  assert.equal(ids['plan-count'].textContent,`${i+1} / ${num}`);
  for(let k=0;k<num;k++){
   const image=ids.track.children[k].children[0].children[0];
   assert.ok(image.src.includes(k===i?'canva-hd':'canva-thumb'));
   assert.ok(fs.existsSync(path.join(root,image.src)));
  }
  run('openDetails()');assert.equal(ids['detail-dialog'].open,true);
  assert.ok(ids['detail-art'].children[0].children[0].src.includes('canva-hd'));
  run('openZoom()');assert.equal(ids['image-dialog'].open,true);
  assert.equal(ids['zoom-value'].textContent,'100%');
  run('setZoom(4)');assert.equal(ids['zoom-value'].textContent,'300%');
  run('setZoom(0)');assert.equal(ids['zoom-value'].textContent,'100%');
  run('large.close()');assert.equal(ids['detail-dialog'].open,true);
  for(let j=0;j<3;j++){
   run(`grade=${j};renderCurriculum()`);
   assert.match(ids['curriculum-heading'].textContent,new RegExp(String(2570+j)));
   assert.ok(ids['course-table'].children[0].children[1].children.length>10);
   assert.ok(fs.existsSync(path.join(root,ids.download.href)));
  }
  if(l==='upper'&&i===0){run('variant=1;renderCurriculum()');assert.ok(!ids['curriculum-heading'].textContent.includes('พลังสิบ'));run('variant=0;renderCurriculum()');assert.ok(ids['curriculum-heading'].textContent.includes('พลังสิบ'))}
  run('detail.close()');assert.equal(ids['plan-count'].textContent,`${i+1} / ${num}`);run('rotate(1)');
 }
 assert.equal(ids['plan-count'].textContent,`1 / ${num}`);run('rotate(-1)');assert.equal(ids['plan-count'].textContent,`${num} / ${num}`);
 run("location.hash='#home';renderRoute()");
}
console.log('PASS: simulated DOM: 15 cards, 45 grade views, both science variants, looping, modal state, PDF references, selected HD images, thumbnail cards, zoom bounds, retained modal');
