import {getDocument,GlobalWorkerOptions} from './vendor/pdf.min.mjs';
GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
const el=id=>document.getElementById(id);
const state={sources:[],chosen:[],source:0,page:0,render:0,drag:null,busy:false};
const example=[
 [[1,17,123,290,179],[2,17,267,290,548],[3,17,626,290,738],[4,306,123,579,247],[5,306,391,579,448],[6,306,586,579,630]],
 [[7,17,106,290,187],[8,17,256,290,478],[9,17,534,290,654],[10,306,106,580,195],[11,306,255,579,312],[12,306,417,579,508],[13,306,597,579,760]],
 [[14,17,105,290,275],[15,17,351,290,421],[16,17,502,290,580],[17,17,660,290,726],[18,306,106,579,170],[19,306,235,579,382],[20,306,569,579,737]],
 [[21,17,106,290,150],[22,17,223,290,344],[23,17,418,290,698],[24,306,106,579,394],[25,306,488,579,626]]
];
const notice=message=>el('notice').textContent=message;
function detect(items,viewport){
 const anchors=items.flatMap(item=>{
  const found=/^\s*(\d{1,3})[.)](?:\s|$)/.exec(item.str||'');
  if(!found)return [];
  const [x,y]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
  return [{n:+found[1],x,y,h:Math.max(item.height,8)}];
 }).filter(({y})=>y>viewport.height*.045&&y<viewport.height*.94);
 const groups=[];
 for(const mark of anchors){
  let col=groups.find(g=>Math.abs(g[0].x-mark.x)<10);
  if(!col){col=[];groups.push(col);}
  col.push(mark);
 }
 const left=groups.filter(g=>g[0].x<viewport.width*.24).sort((a,b)=>b.length-a.length)[0];
 const right=groups.filter(g=>g[0].x>viewport.width*.44&&g[0].x<viewport.width*.66).sort((a,b)=>b.length-a.length)[0];
 const cols=[left,right].filter(Boolean);
 return cols.flatMap((g,i)=>{
  const sorted=[...g].sort((a,b)=>a.y-b.y).filter((a,index,list)=>index===0||a.y-list[index-1].y>8);
  return sorted.map((a,j)=>{
   const leftEdge=Math.max(0,a.x-3);
   const top=Math.max(0,a.y-a.h-3);
   const rightEdge=cols[i+1]?cols[i+1][0].x-13:viewport.width-Math.max(8,viewport.width*.025);
   const bottom=sorted[j+1]?sorted[j+1].y-sorted[j+1].h-5:viewport.height*.945;
   return [a.n,leftEdge,top,rightEdge,bottom,a.y-top];
  }).filter(([,x,y,r,b])=>r>x&&b>y+12);
 });
}
async function addSource(data,name,known){
 const pdf=await getDocument({data,isEvalSupported:false}).promise;
 const source={pdf,name,pages:[]};
 for(let i=0;i<pdf.numPages;i++){
  const page=await pdf.getPage(i+1);
  const viewport=page.getViewport({scale:1});
  const cuts=known?.[i]??detect((await page.getTextContent()).items,viewport);
  source.pages.push({page,width:viewport.width,height:viewport.height,questions:cuts.map(([n,x,y,r,b,base],k)=>({id:`${state.sources.length}-${i}-${k}`,source,idx:i,n,x,y,r,b,base,known:!!known}))});
 }
 state.sources.push(source);
 const choice=document.createElement('option');
 choice.value=state.sources.length-1;choice.textContent=name;
 el('sources').append(choice);
 return source;
}
function selected(q){return state.chosen.some(item=>item.id===q.id);}
function toggle(q,value){
 if(value&&!selected(q))state.chosen.push(q);
 if(!value)state.chosen=state.chosen.filter(item=>item.id!==q.id);
 renderChosen();syncMarks();
}
function syncMarks(){
 for(const input of el('marks').querySelectorAll('input'))input.checked=state.chosen.some(q=>q.id===input.value);
}
async function renderPage(){
 const source=state.sources[state.source];
 if(!source)return;
 const token=++state.render;
 const current=source.pages[state.page];
 el('sources').value=state.source;
 el('counter').textContent=`${state.page+1} / ${source.pages.length}`;
 el('prev').disabled=state.page===0;
 el('next').disabled=state.page>=source.pages.length-1;
 const canvas=document.createElement('canvas');
 const viewport=current.page.getViewport({scale:1.6});
 canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
 await current.page.render({canvas,viewport}).promise;
 if(token!==state.render)return;
 canvas.id='page';el('page').replaceWith(canvas);
 const marks=el('marks');marks.replaceChildren();
 for(const q of current.questions){
  const label=document.createElement('label');
  label.className='mark';
  const pct=(v,total)=>`${100*v/total}%`;
  Object.assign(label.style,{left:pct(q.x,current.width),top:pct(q.y,current.height),width:pct(q.r-q.x,current.width),height:pct(q.b-q.y,current.height)});
  const check=document.createElement('input');check.type='checkbox';check.value=q.id;check.checked=selected(q);
  check.setAttribute('aria-label',`${q.n}. soruyu seç`);
  check.onchange=()=>toggle(q,check.checked);
  label.append(check);marks.append(label);
 }
 notice(current.questions.length?'':'Bu sayfada soru numarası bulunamadı. Seçim için metni seçilebilen ve numaralandırılmış bir PDF gerekli.');
}
const safeRender=()=>renderPage().catch(()=>notice('PDF sayfası görüntülenemedi.'));
function move(from,to){
 if(from===to||from<0||to<0||to>=state.chosen.length)return;
 const [question]=state.chosen.splice(from,1);state.chosen.splice(to,0,question);renderChosen();
}
function button(text,label,action,disabled=false){
 const node=document.createElement('button');node.textContent=text;node.setAttribute('aria-label',label);node.title=label;node.disabled=disabled;node.onclick=action;return node;
}
function renderChosen(){
 const list=el('chosen');list.replaceChildren();
 el('count').textContent=state.chosen.length;el('empty').hidden=!!state.chosen.length;
 el('generate').disabled=!state.chosen.length||state.busy;
 el('previewOpen').disabled=!state.chosen.length||state.busy;
 state.chosen.forEach((q,i)=>{
  const item=document.createElement('li');item.className='item';
  item.ondragover=event=>{event.preventDefault();item.classList.add('over');};
  item.ondragleave=()=>item.classList.remove('over');
  item.ondrop=event=>{event.preventDefault();item.classList.remove('over');move(state.chosen.findIndex(v=>v.id===state.drag),i);state.drag=null;};
  const num=document.createElement('span');num.className='num';num.textContent=`${i+1}.`;
  const label=document.createElement('span');label.className='label';label.draggable=true;
  label.textContent=`${q.n}. soru · ${q.source.name}`;label.title=label.textContent;
  label.ondragstart=event=>{state.drag=q.id;event.dataTransfer.setData('text/plain',q.id);};
  label.ondragend=()=>{state.drag=null;};
  item.append(num,label,button('↑','Yukarı taşı',()=>move(i,i-1),i===0),button('↓','Aşağı taşı',()=>move(i,i+1),i===state.chosen.length-1),button('×','Soruyu çıkar',()=>toggle(q,false)));
  list.append(item);
 });
}
async function cut(q,cache){
 const record=q.source.pages[q.idx];
 const factor=3;
 if(!cache.has(record)){
  const canvas=document.createElement('canvas');
  const viewport=record.page.getViewport({scale:factor});
  canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
  await record.page.render({canvas,viewport}).promise;cache.clear();cache.set(record,canvas);
 }
 const page=cache.get(record);
 const canvas=document.createElement('canvas');
 canvas.width=Math.ceil((q.r-q.x)*factor);canvas.height=Math.ceil((q.b-q.y)*factor);
 const ctx=canvas.getContext('2d',{willReadFrequently:!q.known});
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(page,q.x*factor,q.y*factor,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
 let height=canvas.height;
 if(!q.known){
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  for(let row=canvas.height-1;row>=15;row--){
   let dark=0;
   for(let col=5;col<canvas.width-5;col++){
    const k=(row*canvas.width+col)*4;
    if(Math.min(pixels[k],pixels[k+1],pixels[k+2])<160)dark++;
   }
   if(dark>5){height=Math.min(row+12,canvas.height);break;}
  }
 }
 ctx.fillRect(0,0,Math.min(canvas.width,16*factor),Math.round((q.base??13)*factor+3));
 return {canvas,height};
}
const W=1240,H=1754,M=65,COL=535,TOP=202;
let previewCrops=null;
let previewPages=null;
const examTitle=()=>el('title').value.trim()||'Matematik Sınavı';

async function collectCrops(selection){
 const crops=new Map(),cache=new Map();
 for(const question of selection)crops.set(question.id,await cut(question,cache));
 return crops;
}
function layoutExam(selection,crops,gap){
 const pages=[[]];
 let column=0,y=TOP;
 for(const [i,q] of selection.entries()){
  const {canvas,height}=crops.get(q.id);
  const scale=Math.min((COL-40)/canvas.width,(H-300)/height,1);
  const w=canvas.width*scale,h=height*scale;
  if(y+h>H-80){
   y=TOP;
   if(column===0)column=1;
   else{column=0;pages.push([]);}
  }
  const x=column===0?M:W/2+26;
  pages.at(-1).push({q,i,x,y,w,h,scale,canvas,height});
  y+=h+gap;
 }
 return pages;
}
function drawSheet(items,title,pageNo){
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#142536';ctx.textAlign='center';ctx.font='bold 44px system-ui';
 ctx.fillText(title,W/2,85,W-2*M);
 ctx.font='25px system-ui';ctx.textAlign='left';
 ctx.fillText('Adı Soyadı _________________________',M,145);
 ctx.fillText('Sınıf / Şube __________',625,145);
 ctx.fillText('Okul No _______',952,145);
 ctx.strokeStyle='#718494';ctx.beginPath();ctx.moveTo(M,169);ctx.lineTo(W-M,169);ctx.stroke();
 ctx.strokeStyle='#d0d8df';ctx.beginPath();ctx.moveTo(W/2,200);ctx.lineTo(W/2,H-75);ctx.stroke();
 ctx.textAlign='center';ctx.font='21px system-ui';ctx.fillText(String(pageNo),W/2,H-35);
 for(const {q,i,x,y,w,h,scale,canvas:crop,height} of items){
  ctx.drawImage(crop,0,0,crop.width,height,x+32,y,w,h);
  ctx.fillStyle='#141e25';ctx.textAlign='left';ctx.font='bold 22px system-ui';
  ctx.fillText(`${i+1}.`,x,y+Math.max(20,(q.base??13)*3*scale));
 }
 return canvas;
}
function showPreview(focusId,direction){
 if(!previewCrops)return;
 const selection=state.chosen;
 previewPages=layoutExam(selection,previewCrops,Number(el('spacing').value));
 el('previewSummary').textContent=`${selection.length} soru · ${previewPages.length} A4 sayfa`;
 const sheets=el('previewSheets');
 sheets.replaceChildren();
 let focusTarget;
 previewPages.forEach((items,index)=>{
  const sheet=document.createElement('div');sheet.className='preview-sheet';
  const canvas=drawSheet(items,examTitle(),index+1);
  canvas.setAttribute('aria-label',`A4 sınav kâğıdı, sayfa ${index+1}`);
  sheet.append(canvas);
  for(const {q,i,x,y,w,h} of items){
   const item=document.createElement('div');item.className='preview-question';item.draggable=true;
   item.setAttribute('role','group');
   item.setAttribute('aria-label',`${i+1}. sınav sorusu, ${q.source.name}, kaynak soru ${q.n}`);
   Object.assign(item.style,{left:`${(x-6)/W*100}%`,top:`${(y-6)/H*100}%`,width:`${(w+44)/W*100}%`,height:`${(h+12)/H*100}%`});
   const controls=document.createElement('div');controls.className='preview-reorder';
   const reposition=(from,to,dir)=>{move(from,to);showPreview(selection[to]?.id,dir);};
   const up=button('↑',`${i+1}. soruyu yukarı taşı`,()=>reposition(i,i-1,'up'),i===0);
   const down=button('↓',`${i+1}. soruyu aşağı taşı`,()=>reposition(i,i+1,'down'),i===selection.length-1);
   if(q.id===focusId){
    const preferred=direction==='up'?up:down;
    focusTarget=preferred.disabled?(up.disabled?down:up):preferred;
   }
   controls.append(up,down);item.append(controls);
   item.ondragstart=event=>{state.drag=q.id;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',q.id);};
   item.ondragend=()=>{state.drag=null;};
   item.ondragover=event=>{
    if(!state.drag)return;
    event.preventDefault();event.dataTransfer.dropEffect='move';item.classList.add('over');
   };
   item.ondragleave=event=>{if(!item.contains(event.relatedTarget))item.classList.remove('over');};
   item.ondrop=event=>{
    event.preventDefault();item.classList.remove('over');
    const from=selection.findIndex(question=>question.id===state.drag);state.drag=null;
    if(from!==-1&&from!==i)reposition(from,i,from>i?'up':'down');
   };
   sheet.append(item);
  }
  sheets.append(sheet);
 });
 focusTarget?.focus();
 el('previewDownload').disabled=state.busy;
}
async function openPreview(){
 if(!state.chosen.length||state.busy||el('preview').open)return;
 const dialog=el('preview');
 el('previewSummary').textContent='Sayfalar hazırlanıyor…';
 el('previewError').textContent='';
 el('previewDownload').disabled=true;
 dialog.showModal();
 dialog.scrollTop=0;
 const selection=[...state.chosen];
 const loading=collectCrops(selection);
 previewCrops=loading;
 try{
  const crops=await loading;
  if(previewCrops!==loading||!dialog.open)return;
  previewCrops=crops;
  showPreview();
 }catch(error){
  if(previewCrops!==loading)return;
  previewCrops=null;
  el('previewSummary').textContent='';
  el('previewError').textContent='Önizleme açılamadı. Kaynak PDF’yi yeniden yükleyip deneyin.';
  console.error(error);
 }
}
async function generate(){
 if(state.busy||!state.chosen.length)return;
 const selection=[...state.chosen],title=examTitle(),gap=Number(el('spacing').value);
 const currentPreview=el('preview').open?previewPages:null;
 state.busy=true;renderChosen();el('previewDownload').disabled=true;
 if(currentPreview)el('previewError').textContent='PDF hazırlanıyor…';
 else notice('Sınav hazırlanıyor…');
 try{
  const doc=await window.PDFLib.PDFDocument.create();
  doc.setTitle(title);
  const pages=currentPreview??layoutExam(selection,await collectCrops(selection),gap);
  for(const [index,items] of pages.entries()){
   const canvas=drawSheet(items,title,index+1);
   const image=await doc.embedJpg(canvas.toDataURL('image/jpeg',.95));
   const page=doc.addPage([595.28,841.89]);page.drawImage(image,{x:0,y:0,width:595.28,height:841.89});
  }
  const url=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}));
  const link=document.createElement('a');link.href=url;link.download='Okuliva_Sinav_Kagidi.pdf';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
  notice(`${selection.length} soruluk sınav hazır.`);
  if(el('preview').open)el('previewError').textContent='PDF hazır.';
 }catch(error){console.error(error);notice('Sınav oluşturulamadı. PDF dosyalarını yeniden yükleyip deneyin.');
  if(el('preview').open)el('previewError').textContent='PDF oluşturulamadı. Yeniden deneyin.';
 }finally{state.busy=false;renderChosen();el('previewDownload').disabled=!previewPages;}
}
el('previewOpen').onclick=openPreview;
el('previewClose').onclick=()=>el('preview').close();
el('previewDownload').onclick=generate;
el('preview').onclose=()=>{
 previewCrops=null;previewPages=null;state.drag=null;
 el('previewSheets').replaceChildren();
};
el('sources').onchange=()=>{state.source=Number(el('sources').value);state.page=0;safeRender();};
el('prev').onclick=()=>{if(state.page>0){state.page--;safeRender();}};
el('next').onclick=()=>{if(state.page+1<state.sources[state.source].pages.length){state.page++;safeRender();}};
el('generate').onclick=generate;
let loading=false;
el('files').onchange=async()=>{
 if(loading)return;
 const files=[...el('files').files];el('files').value='';
 if(!files.length)return;
 loading=true;el('files').disabled=true;notice('PDF dosyaları inceleniyor…');
 const failed=[];
 try{
  const first=state.sources.length;
  for(const file of files){
   try{await addSource(new Uint8Array(await file.arrayBuffer()),file.name);}
   catch(error){failed.push(file.name);console.error(error);}
  }
  if(state.sources.length>first){state.source=first;state.page=0;await renderPage();}
  if(failed.length)notice(`Açılamayan PDF: ${failed.join(', ')}`);
 }finally{loading=false;el('files').disabled=false;}
};
async function init(){
 el('files').disabled=true;
 try{
  const response=await fetch('./ornek.pdf');
  if(!response.ok)throw new Error('Örnek bulunamadı.');
  await addSource(new Uint8Array(await response.arrayBuffer()),'Örnek · 6. Sınıf Matematik',example);
  await renderPage();
 }catch(error){console.error(error);notice('Örnek PDF açılamadı. PDF Ekle düğmesiyle kendi dosyanızı deneyebilirsiniz.');}
 finally{el('files').disabled=false;}
}
init();
