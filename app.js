'use strict';
const $=id=>document.getElementById(id);
const plans={
 lower:[
 ['วิทยาศาสตร์พลังสิบ',2,'top',[0]],
 ['วิทยาศาสตร์–คณิตศาสตร์',2,'bottom',[1]],
 ['ภาษา',3,'top',[2]],
 ['ทั่วไป',3,'bottom',[3]],
 ['วิทยาศาสตร์–คณิตศาสตร์ (Gifted)',4,'top',[4]],
 ['ภาษาอังกฤษ–ภาษาจีน (ECGP)',4,'bottom',[5]]
 ],
 upper:[
 ['วิทยาศาสตร์–คณิตศาสตร์',6,'top',[0,1]],
 ['ศิลป์–คำนวณ',6,'bottom',[2]],
 ['ศิลป์–ภาษา',7,'top',[3]],
 ['ภาษาญี่ปุ่น',7,'bottom',[4]],
 ['ภาษาเกาหลี',8,'top',[4]],
 ['ภาษาจีน',8,'bottom',[5]],
 ['วิทยาศาสตร์–คณิตศาสตร์ (Gifted)',9,'top',[6]],
 ['ภาษาอังกฤษ–ภาษาจีน (ECGP)',9,'bottom',[7]],
 ['วิทยาศาสตร์ AI และโลกอนาคต',10,'full',[8]]
 ]
};
const levelNames={lower:'มัธยมศึกษาตอนต้น',upper:'มัธยมศึกษาตอนปลาย'};
let level='lower',active=0,grade=0,variant=0,cards=[],dots=[],pointer=null,ignoreClick=false;
const detail=$('detail-dialog'),large=$('image-dialog');
// Original artwork is never redrawn; crop only the displayed viewport at the page divider.
const divider={2:1052,3:1024,4:1060,6:1052,7:1052,8:1052,9:1060};
const assetUrl=path=>window.ASSETS?.[path]||path;
function artImage(img,plan,hd){
 const path='assets/canva-'+(hd?'hd':'thumb')+'/page-'+plan[1]+'.webp';
 if(img.dataset.asset!==path){img.dataset.asset=path;img.src=assetUrl(path);}
}
function art(plan,hd=false){
 const a=document.createElement('div');a.className='art '+plan[2];
 const cut=divider[plan[1]]||1024;
 const height=plan[2]==='full'?2048:plan[2]==='top'?cut:2048-cut;
 a.style.setProperty('--art-ratio','1448 / '+height);
 const img=document.createElement('img');img.alt='ภาพแนะนำแผนการเรียน '+plan[0];img.draggable=false;img.decoding='async';
 artImage(img,plan,hd);a.append(img);return a;
}
let zoomScale=1;
function setZoom(value){
 zoomScale=Math.max(1,Math.min(3,value));
 $('large-art').style.width=(zoomScale*100)+'%';
 $('zoom-value').textContent=Math.round(zoomScale*100)+'%';
 $('zoom-out').disabled=zoomScale===1;$('zoom-in').disabled=zoomScale===3;
}
function openZoom(){
 $('large-art').replaceChildren(art(plans[level][active],true));
 setZoom(1);large.showModal();$('zoom-scroll').scrollTop=0;$('zoom-scroll').scrollLeft=0;
 $('close-image').focus();
}
function navigate(target){if(target==='home'){if(location.hash!=='#home')location.hash='home';else renderRoute();}else if(location.hash!== '#'+target)location.hash=target;else renderRoute();}
function renderRoute(){const key=location.hash.slice(1);if(!plans[key]){$('home').hidden=false;$('gallery').hidden=true;return;}if(level!==key||$('gallery').hidden){level=key;active=0;buildGallery();}$('home').hidden=true;$('gallery').hidden=false;requestAnimationFrame(layout);}
function buildGallery(){const track=$('track');track.replaceChildren();$('dots').replaceChildren();cards=[];dots=[];$('level-title').textContent=levelNames[level];document.querySelectorAll('.switch button').forEach(b=>{b.classList.toggle('active',b.dataset.level===level);b.setAttribute('aria-pressed',String(b.dataset.level===level));});plans[level].forEach((plan,i)=>{const button=document.createElement('button');button.className='plan';button.setAttribute('aria-label','ดูแผนการเรียน '+plan[0]);button.append(art(plan,i===active));const label=document.createElement('span');label.className='plan-label';label.textContent=plan[0];button.append(label);button.addEventListener('click',()=>{if(ignoreClick)return;active=i;layout();openDetails();});track.append(button);cards.push(button);const dot=document.createElement('button');dot.setAttribute('aria-label',plan[0]);dot.addEventListener('click',()=>{active=i;layout();});$('dots').append(dot);dots.push(dot);});}
function layout(){if($('gallery').hidden||!cards.length)return;const n=cards.length,w=$('stage').clientWidth;const step=2*Math.PI/n;const spread=Math.min(w*.39,530);cards.forEach((card,i)=>{let offset=(i-active+n)%n;if(offset>n/2)offset-=n;const angle=offset*step;const depth=(Math.cos(angle)+1)/2;const scale=.45+.55*depth;const x=Math.sin(angle)*spread;const y=-38*(1-depth);card.style.setProperty('--x',x+'px');card.style.setProperty('--y',y+'px');card.style.setProperty('--s',scale);card.style.setProperty('--rot',(-Math.sin(angle)*25)+'deg');card.style.zIndex=String(Math.round(depth*70)+(offset===0?5:0));card.style.opacity=String(.42+.58*depth);card.style.filter=offset===0?'none':'saturate(.85)';artImage(card.children[0].children[0],plans[level][i],offset===0);card.tabIndex=offset===0?0:-1;card.setAttribute('aria-current',String(offset===0));dots[i].classList.toggle('active',offset===0);dots[i].setAttribute('aria-current',String(offset===0));});$('plan-count').textContent=(active+1)+' / '+n;$('plan-title').textContent=plans[level][active][0];}
function rotate(delta){active=(active+delta+cards.length)%cards.length;layout();}
function openDetails(){const plan=plans[level][active];grade=0;variant=0;$('detail-title').textContent=plan[0];$('detail-level').textContent=levelNames[level]+' · รุ่นปีการศึกษา 2570–2572';$('detail-art').replaceChildren(art(plan,true));const select=$('variant');select.replaceChildren();plan[3].forEach((v,j)=>{const opt=document.createElement('option');opt.value=j;opt.textContent=plan[3].length>1?(j===0?'โครงการวิทยาศาสตร์พลังสิบ':'วิทยาศาสตร์–คณิตศาสตร์'):window.CURRICULUM[level][v].grades[0].title;select.append(opt);});$('variant-group').hidden=plan[3].length<2;renderCurriculum();detail.showModal();document.body.style.overflow='hidden';$('close').focus();}
function renderCurriculum(){const plan=plans[level][active];const group=window.CURRICULUM[level][plan[3][variant]];const item=group.grades[grade];$('grade-tabs').replaceChildren();group.grades.forEach((g,i)=>{const button=document.createElement('button');button.textContent='ม.'+g.grade;button.classList.toggle('active',grade===i);button.setAttribute('aria-pressed',String(grade===i));button.onclick=()=>{grade=i;renderCurriculum();$('grade-tabs').children[i].focus();};$('grade-tabs').append(button);});$('curriculum-heading').textContent='ปีการศึกษา '+item.year+' · '+item.title;const table=document.createElement('table');table.setAttribute('aria-label','โครงสร้างรายวิชา ม.'+item.grade);const head=table.createTHead();const hr=head.insertRow();item.rows[0].forEach(t=>{const th=document.createElement('th');th.scope='col';th.textContent=t;hr.append(th);});const body=table.createTBody();item.rows.slice(1).forEach(row=>{const tr=body.insertRow();if(/^(รายวิชา|กิจกรรม|รวม)/.test(row[0]))tr.className='category';row.forEach(t=>{const td=tr.insertCell();td.textContent=t;});});$('course-table').replaceChildren(table);$('course-table').scrollTop=0;$('note').textContent=item.note+(level==='upper'&&(active===3||active===4)?' · เอกสารต้นฉบับใช้โครงสร้างร่วมภาษาญี่ปุ่น/เกาหลี':'');$('download').href=assetUrl(group.pdf);$('download').download=plan[0]+'-2570-2572.pdf';}
document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.level)));
$('back').onclick=()=>navigate('home');$('prev').onclick=()=>rotate(-1);$('next').onclick=()=>rotate(1);$('details').onclick=openDetails;$('close').onclick=()=>detail.close();$('variant').onchange=e=>{variant=Number(e.target.value);renderCurriculum();};$('zoom').onclick=openZoom;$('zoom-in').onclick=()=>setZoom(zoomScale+.5);$('zoom-out').onclick=()=>setZoom(zoomScale-.5);$('zoom-reset').onclick=()=>setZoom(1);$('close-image').onclick=()=>large.close();large.addEventListener('close',()=>{$('large-art').replaceChildren();$('zoom').focus();});
detail.addEventListener('close',()=>{document.body.style.overflow='';$('details').focus();});
for(const dlg of [detail,large])dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();}});
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.arrow'))return;pointer={x:e.clientX,y:e.clientY,id:e.pointerId};});
stage.addEventListener('pointerup',e=>{if(!pointer||e.pointerId!==pointer.id)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){ignoreClick=true;rotate(dx<0?1:-1);setTimeout(()=>ignoreClick=false,300);}});
stage.addEventListener('pointercancel',()=>pointer=null);
document.addEventListener('keydown',e=>{if($('gallery').hidden||detail.open||large.open)return;if(e.key==='ArrowLeft'){e.preventDefault();rotate(-1);}if(e.key==='ArrowRight'){e.preventDefault();rotate(1);}});
window.addEventListener('hashchange',()=>{if(detail.open)detail.close();renderRoute();});window.addEventListener('resize',layout);renderRoute();
