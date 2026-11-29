// ==UserScript==
// @name         e-Okul Excel Soru Puanı Aktarımı
// @version      2.9.5
// @description  Excel soru puanlarını görünür biçimde girer, otomatik kaydeder ve her kaydı sunucudan doğrular.
// @match        https://e-okul.meb.gov.tr/*
// @match        https://eokul.meb.gov.tr/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
 'use strict';
 if(document.getElementById('excel-not-panel')) return;
 const panel=document.createElement('section');panel.id='excel-not-panel';panel.setAttribute('aria-label','Excel not aktarımı');
 const css=document.createElement('style');css.id='en-style';css.textContent=`
 #excel-not-panel{--en-blue:#2563eb;--en-ink:#15243b;--en-muted:#64748b;position:fixed;right:18px;bottom:18px;z-index:2147483647;width:min(328px,calc(100vw - 24px));max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:var(--en-ink);border:1px solid #dce5f0;border-radius:18px;box-shadow:0 16px 48px #0f23452b;font:13px/1.5 'Segoe UI',Arial,sans-serif;text-align:left;color-scheme:light}
 #excel-not-panel *{box-sizing:border-box}#excel-not-panel [hidden]{display:none!important}
 #excel-not-panel .en-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#f5f8ff;border-bottom:1px solid #e6edf7;cursor:move;touch-action:none}
 #excel-not-panel .en-mark{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--en-blue);color:white;font-weight:700;font-size:18px}
 #excel-not-panel .en-title{flex:1;font-weight:700;font-size:14px}#excel-not-panel .en-title small{display:block;color:var(--en-muted);font-size:11px;font-weight:400}
 #excel-not-panel button{appearance:none;cursor:pointer;border:1px solid #dae3ef;border-radius:9px;background:#fff;color:var(--en-ink);font:600 12px/1.4 'Segoe UI',Arial,sans-serif;padding:8px 11px;box-shadow:none;margin:0;transition:background .15s}
 #excel-not-panel button:hover{background:#edf3ff}#excel-not-panel button:disabled{opacity:.45;cursor:default}
 #excel-not-panel button:focus-visible,#excel-not-panel input:focus-visible,#excel-not-panel select:focus-visible,#excel-not-panel summary:focus-visible{outline:2px solid #60a5fa;outline-offset:2px}
 #excel-not-panel .en-icon{border:0;background:transparent;width:26px;height:26px;padding:0;font-size:18px;font-weight:400}
 #excel-not-panel #en-content{padding:14px 16px}#excel-not-panel p{margin:8px 0}#excel-not-panel label{display:block;margin:0;color:var(--en-muted);font-size:12px;font-weight:500}
 #excel-not-panel input:not([type=checkbox]),#excel-not-panel select{display:block;width:100%;min-width:0;margin:5px 0 0;padding:8px 10px;border:1px solid #dce5ef;border-radius:9px;background:#fff;color:var(--en-ink);font:13px 'Segoe UI',Arial,sans-serif;height:auto;box-shadow:none}
 #excel-not-panel input[type=file]{font-size:11px!important;padding:8px!important;background:#f8faff!important;overflow:hidden}
 #excel-not-panel input::file-selector-button{border:0;border-radius:6px;background:#e4edff;color:#1d4ed8;padding:6px 8px;margin-right:7px;font:600 11px 'Segoe UI',Arial,sans-serif;cursor:pointer}
 #excel-not-panel input[type=checkbox]{width:14px;height:14px;margin:0 6px 0 0;vertical-align:-2px;accent-color:var(--en-blue)}
 #excel-not-panel .en-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
 #excel-not-panel details{margin-top:12px;border-top:1px solid #edf1f7;padding-top:10px}#excel-not-panel summary{cursor:pointer;color:var(--en-muted);font-size:12px;user-select:none}
 #excel-not-panel .en-check{margin-top:10px;color:var(--en-ink);font-weight:400}#excel-not-panel #en-mapping{margin-top:10px}#excel-not-panel #en-sample{overflow-wrap:anywhere;max-height:110px;overflow:auto;color:var(--en-muted)}
 #excel-not-panel #en-fill{width:100%;padding:11px;background:var(--en-blue);border-color:var(--en-blue);color:#fff;font-size:13px;border-radius:10px;margin-top:14px}#excel-not-panel #en-fill:hover{background:#1d4ed8}
 #excel-not-panel .en-state{display:flex;align-items:flex-start;gap:7px;padding:10px 0 0;color:var(--en-muted);font-size:11px}#excel-not-panel .en-dot{flex:none;width:6px;height:6px;margin-top:5px;border-radius:50%;background:#94a3b8}
 #excel-not-panel[data-busy=true] .en-dot{background:#2563eb;box-shadow:0 0 0 3px #dbeafe}#excel-not-panel[data-busy=true] #en-fill{background:#64748b;border-color:#64748b}
 #excel-not-panel .en-tools{display:flex;gap:8px;justify-content:space-between;margin-top:10px}#excel-not-panel #en-stop{color:#be123c;border-color:#fecdd3}#excel-not-panel #en-stop:disabled,#excel-not-panel #en-report:disabled{display:none}#excel-not-panel .en-tools:has(#en-stop:disabled):has(#en-report:disabled){display:none}
 #excel-not-panel #en-log{white-space:pre-wrap;overflow-wrap:anywhere;max-height:170px;overflow:auto;padding:10px;margin:8px 0 0;background:#f6f8fc;border-radius:8px;color:#334155;font:11px/1.6 'Segoe UI',Arial,sans-serif}
 #excel-not-panel .en-note{display:block;color:#8491a3;font-size:10px;margin-top:9px}
 #excel-not-panel #en-review{border:2px solid #2563eb;border-radius:12px;padding:12px;margin-top:12px;background:#eff6ff}
 #excel-not-panel #en-review strong{display:block;font-size:13px;color:#1e3a8a}
 #excel-not-panel #en-review-scores{font:12px/1.8 'Segoe UI',Arial,sans-serif;color:#1e293b;margin:9px 0;white-space:pre-wrap}
 #excel-not-panel .en-review-actions{display:flex;gap:8px}
 #excel-not-panel #en-approve{flex:1;background:#166534;color:white;border-color:#166534}
 #excel-not-panel #en-reject{flex:1;color:#9f1239}
 #excel-not-panel.en-mini{width:auto;overflow:hidden;border-radius:28px}#excel-not-panel.en-mini .en-head{padding:8px 12px;border:0;gap:8px}#excel-not-panel.en-mini .en-mark{width:25px;height:25px;font-size:14px;border-radius:8px}#excel-not-panel.en-mini .en-title{font-size:12px}#excel-not-panel.en-mini .en-title small{display:none}
 `;document.head.append(css);
 panel.innerHTML=`<header class="en-head"><span class="en-mark" aria-hidden="true">↗</span><div class="en-title">Not aktarımı<small>Excel → e-Okul</small></div><button type="button" id="en-minimize" class="en-icon" title="Küçült" aria-label="Paneli küçült" aria-expanded="true">−</button><button type="button" id="en-close" class="en-icon" title="Kapat" aria-label="Paneli kapat">×</button></header>
 <div id="en-content"><label>Excel dosyası<input id="en-file" type="file" accept=".xlsx"></label>
 <small id="en-school" class="en-note">Okul bilgisi okunuyor…</small><div class="en-row"><label>Ders<select id="en-course"><option value="">Sınıf seçin</option></select></label><label>Excel sekmesi<select id="en-sheet"><option>Dosya seçin</option></select></label></div>
 <details id="en-settings"><summary>Aktarım ayarları</summary><label class="en-check"><input id="en-all" type="checkbox" checked>Tüm Excel sekmelerini tara</label><label class="en-check"><input id="en-overwrite" type="checkbox">Mevcut puanları değiştir</label><p><label>Doğrulanan kayıtlar arasında bekleme (sunucu yükünü azaltır)<select id="en-delay"><option value="1000">1 saniye</option><option value="2000" selected>2 saniye (önerilen)</option><option value="3000">3 saniye</option></select></label></p><div id="en-mapping-slot"></div><span class="en-note">Boş puan satırları atlanır; bu betik öğrenciyi otomatik olarak sınava girmedi işaretlemez. Birden fazla sınav varsa e-Okul’da hedef sınavı seçin.</span></details>
 <button type="button" id="en-fill">Puanları aktar</button><div id="en-review" hidden role="group" aria-label="Öğrenci puanı kaydetme onayı"><strong id="en-review-title">Kaydetmeden önce kontrol edin</strong><div id="en-review-scores"></div><small class="en-note">Bu öğrenci için Kaydet → Evet işlemi otomatik yürütülür. İlerlemeyi izleyebilir, Durdur düğmesine basabilirsiniz.</small></div><div class="en-state" role="status" aria-live="polite"><span class="en-dot"></span><span id="en-status">Başlamak için Excel dosyanızı seçin.</span></div>
 <div class="en-tools"><button type="button" id="en-stop" disabled>Durdur</button><button type="button" id="en-report" disabled>Raporu indir ↓</button></div>
 <details id="en-results"><summary>İşlem ayrıntıları</summary><pre id="en-log"></pre></details><small class="en-note">Her öğrenci için otomatik Kaydet → Evet → sunucudan doğrulama.</small></div>`;
 document.body.append(panel);
 const $=s=>panel.querySelector(s),log=t=>{const message=String(t);$('#en-log').textContent=message;$('#en-status').textContent=message.split('\n')[0];};
 const mapping=document.createElement('details');mapping.id='en-mapping';
 mapping.innerHTML='<summary>Sütunları elle belirle</summary><div class="en-row"><label>Başlık satırı<input id="en-header" type="number" min="0" placeholder="Otomatik (0: başlıksız)"></label><label>Numara sütunu<input id="en-idcol" placeholder="A"></label></div><p><label>1–7 soru sütunları<input id="en-qcols" placeholder="B,C,D,E,F,G,H"></label></p><p id="en-sample"></p>';
 $('#en-mapping-slot').append(mapping);
 $('#en-close').onclick=()=>{clearInterval(courseTimer);panel.remove();css.remove();};
 let minimized=false;
 $('#en-minimize').onclick=()=>{minimized=!minimized;panel.classList.toggle('en-mini',minimized);$('#en-content').hidden=minimized;$('#en-close').hidden=minimized;$('#en-minimize').textContent=minimized?'＋':'−';$('#en-minimize').title=minimized?'Paneli aç':'Küçült';$('#en-minimize').setAttribute('aria-label',minimized?'Paneli aç':'Paneli küçült');$('#en-minimize').setAttribute('aria-expanded',String(!minimized));};
 const head=panel.querySelector('.en-head');let drag=null;
 head.onpointerdown=e=>{if(e.target.closest('button')||e.button!==0)return;const r=panel.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};head.setPointerCapture(e.pointerId);};
 head.onpointermove=e=>{if(!drag)return;panel.style.left=Math.max(0,Math.min(innerWidth-panel.offsetWidth,e.clientX-drag.x))+'px';panel.style.top=Math.max(0,Math.min(innerHeight-panel.offsetHeight,e.clientY-drag.y))+'px';panel.style.right='auto';panel.style.bottom='auto';};
 head.onpointerup=head.onpointercancel=()=>drag=null;

 const xml=s=>{const d=new DOMParser().parseFromString(s,'application/xml');if(d.querySelector('parsererror'))throw Error('Excel XML verisi okunamadı.');return d;};
 const tags=(e,n)=>Array.from(e.getElementsByTagNameNS('*',n));
 const text=e=>e?e.textContent:'';
 async function unzip(file){
  if(file.size>20*1024*1024)throw Error('Dosya 20 MB sınırını aşıyor.');
  const b=await file.arrayBuffer(),v=new DataView(b);let end=-1;
  for(let i=b.byteLength-22;i>=Math.max(0,b.byteLength-65557);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break;}
  if(end<0)throw Error('Geçerli .xlsx dosyası seçin.');
  const entries=new Map();let p=v.getUint32(end+16,true);
  for(let i=0;i<v.getUint16(end+10,true);i++){
   if(v.getUint32(p,true)!==0x02014b50)throw Error('ZIP yapısı hatalı.');
   const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),raw=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),el=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),offset=v.getUint32(p+42,true);
   const name=new TextDecoder().decode(b.slice(p+46,p+46+nl)); entries.set(name,{method,size,raw,offset});p+=46+nl+el+cl;
  }
  return async name=>{
   const e=entries.get(name);if(!e)return null;if(e.raw>30*1024*1024)throw Error('Excel içeriği çok büyük.');
   const o=e.offset,start=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true);let data=b.slice(start,start+e.size);
   if(e.method===8){try{data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();}catch{throw Error('Excel açılamadı. Güncel Chrome veya Edge kullanın.');}}
   else if(e.method!==0)throw Error('Desteklenmeyen Excel sıkıştırması.');
   return new TextDecoder().decode(data);
  };
 }
 let read, sheets=[],strings=[],plan=null;
 function invalidate(){plan=null;}
 for(const el of mapping.querySelectorAll('input'))el.oninput=invalidate;
 $('#en-sheet').onchange=invalidate;$('#en-overwrite').onchange=invalidate;
 $('#en-file').onchange=async()=>{invalidate();$('#en-sheet').replaceChildren();read=null;
  try{
   const f=$('#en-file').files[0];if(!f)return;log('Excel okunuyor…');const r=await unzip(f);
   const wb=xml(await r('xl/workbook.xml')),rels=xml(await r('xl/_rels/workbook.xml.rels'));
   const sx=await r('xl/sharedStrings.xml');strings=sx?tags(xml(sx),'si').map(x=>tags(x,'t').map(text).join('')):[];
   sheets=tags(wb,'sheet').map(s=>{const id=s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');const rel=tags(rels,'Relationship').find(x=>x.getAttribute('Id')===id);const target=rel?.getAttribute('Target');return {name:s.getAttribute('name'),path:target?new URL(target,'https://local/xl/workbook.xml').pathname.slice(1):''};}).filter(x=>x.path);
   for(const s of sheets){const o=document.createElement('option');o.value=s.path;o.textContent=s.name;$('#en-sheet').append(o);}read=r;log('Dosya hazır. Aktarılacak sekmeyi seçip Puanları aktar’a basın.');
  }catch(e){log(e.message);}
 };
 const norm=s=>String(s).trim().replace(/^0+(?=\d)/,'');
 async function readSource(){
  if(!read)throw Error('Önce Excel dosyasını seçin.');
  const selected=$('#en-sheet').selectedOptions[0],sheet=selected.textContent;
  const doc=xml(await read(selected.value)),allRows=tags(doc,'row').map((r,index)=>{const row={};for(const c of tags(r,'c')){const ref=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0];const t=c.getAttribute('t');let val=text(tags(c,'v')[0]);if(t==='s')val=strings[Number(val)];if(t==='inlineStr')val=tags(c,'t').map(text).join('');row[ref]=val??'';}return {number:Number(r.getAttribute('r'))||index+1,cells:row};});
  const clean=s=>String(s).toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ç/g,'c').replace(/[^a-z0-9]/g,'');
  const detect=header=>{const cols=Object.keys(header);return {id:cols.find(c=>/^(ogrenci|okul)?(no|numara|numarasi)$/.test(clean(header[c]))||/^(ogrenci|okul)(no|numara|numarasi)/.test(clean(header[c]))),qs:Array.from({length:7},(_,i)=>cols.find(c=>new RegExp('^(?:'+(i+1)+'(?:soru|sorupuani|puan)?|(?:soru|s|sorupuani)'+(i+1)+')(?:\\d+puan)?$').test(clean(header[c]))))};};
  const manualId=$('#en-idcol').value.trim().toUpperCase(),manualQs=$('#en-qcols').value.trim().toUpperCase();
  const headerSetting=$('#en-header').value.trim();
  const headerless=headerSetting==='0';
  const requested=headerSetting===''?null:Number(headerSetting);
  let hi=headerless?-1:requested!==null?allRows.findIndex(r=>r.number===requested):allRows.slice(0,50).findIndex(r=>{const d=detect(r.cells);return d.id&&d.qs.every(Boolean);});
  if(!headerless&&requested===null&&hi<0)hi=allRows.slice(0,50).findIndex(r=>detect(r.cells).id);
  const header=allRows[hi]?.cells||{},found=detect(header),idcol=manualId||found.id,qcols=manualQs?manualQs.split(/[,;\s]+/).filter(Boolean):found.qs;
  $('#en-sample').textContent='Excel ilk satırları:\n'+allRows.slice(0,6).map(r=>r.number+': '+Object.entries(r.cells).map(([k,v])=>k+'='+v).join(' | ')).join('\n');
  if((hi<0&&!headerless)||!idcol||qcols.length!==7||qcols.some(c=>!c)||![idcol,...qcols].every(c=>/^[A-Z]+$/.test(c))||new Set([idcol,...qcols]).size!==8){mapping.open=true;$('#en-settings').open=true;log('Sütunları elle seç bölümünden öğrenci numarası sütununu ve 7 soru sütununu belirtip yeniden Puanları aktar’a basın.');return null;}
  const rows=(headerless?allRows:allRows.slice(hi+1)).map(r=>r.cells);
  return {rows,idcol,qcols,sheet};
 }

 const action=$('#en-fill');let busy=false,stop=false,report=[];
 const plain=v=>{const d=document.createElement('div');d.innerHTML=String(v??'');return d.textContent||'';};
 const record=(cls,no,status,reason)=>report.push({sinif:cls,numara:no,durum:status,aciklama:plain(reason)});
 function renderReport(){log(report.map(r=>[r.sinif,r.numara,r.durum,r.aciklama].join(' | ')).join('\n'));$('#en-report').disabled=!report.length;}
 $('#en-report').onclick=()=>{
  const csv='\uFEFF'+[['Sınıf','Öğrenci No','Durum','Açıklama'],...report.map(r=>Object.values(r))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"').join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='eokul-aktarim-raporu.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
 };
 $('#en-stop').onclick=()=>{stop=true;$('#en-stop').disabled=true;log('Durduruluyor. Kaydedilmemiş puanlar bulunuyorsa e-Okul ekranında kontrol edin.');};
 // MEB publishes separate timetables by school/model. The authenticated e-Okul
 // course selector remains authoritative for grade, permissions and this exam screen.
 const courseInput=$('#en-course');let courseSignature='',courseChanging=false;
 const normalize=s=>String(s??'').toLocaleUpperCase('tr').replace(/\s+/g,' ').trim();
 const schoolProfile=()=>{
  const header=document.getElementById('IOMPageHeader1_lblKurumIlIlceYeni')?.textContent.trim()||'';
  const classText=document.querySelector('select.secim-select')?.selectedOptions[0]?.textContent||'';
  const name=normalize(header);let type='Okul türü belirlenemedi';
  if(/İMAM\s*HATİP/.test(name))type=/ORTAOKUL/.test(name)?'İmam hatip ortaokulu':'İmam hatip lisesi';
  else if(/ORTAOKUL/.test(name))type='Ortaokul';
  else if(/İLKOKUL/.test(name))type='İlkokul';
  else if(/FEN LİSES/.test(name))type='Fen lisesi';
  else if(/SOSYAL BİLİMLER LİSES/.test(name))type='Sosyal bilimler lisesi';
  else if(/MESLEK|MESLEKİ/.test(name))type='Mesleki ve teknik lise';
  else if(/ANADOLU LİSES/.test(name))type='Anadolu lisesi';
  else if(/LİSES/.test(name))type='Lise';
  if(/ÇOKLU YABANCI DİL/.test(normalize(classText)))type+=' · Çoklu yabancı dil';
  return {type,header,classText};
 };
 const syncCourses=()=>{
  if(!panel.isConnected||busy||courseChanging)return;
  const native=document.querySelectorAll('select.secim-select')[1],profile=schoolProfile();
  $('#en-school').textContent=profile.type+' · e-Okul dersleri';
  $('#en-school').title=(profile.header||'Okul adı sayfada bulunamadı.')+'\n'+profile.classText+'\nDersler e-Okul’un seçili sınıfa ait listesinden alınır.';
  const options=Array.from(native?.options||[]).filter(o=>o.value!==''&&o.value!=='-1'&&!/^(seçiniz|ders seçiniz)$/i.test(o.textContent.trim()));
  const signature=JSON.stringify([native?.value,native?.disabled,options.map(o=>[o.value,o.textContent,o.disabled]),profile.type]);
  if(signature===courseSignature)return;courseSignature=signature;courseInput.replaceChildren();
  const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=options.length?'Ders seçin':'Önce e-Okul’da sınıf seçin';courseInput.append(placeholder);
  for(const original of options){const opt=document.createElement('option');opt.value=original.value;opt.textContent=original.textContent.trim();opt.disabled=original.disabled;courseInput.append(opt);}
  courseInput.value=options.some(o=>o.value===native?.value)?native.value:'';courseInput.disabled=!options.length||!!native?.disabled;
 };
 courseInput.onchange=async()=>{
  if(busy||courseChanging)return;
  const native=document.querySelectorAll('select.secim-select')[1],chosen=courseInput.value,a=window.app||document.querySelector('#app')?.__vue__;
  if(!chosen||!native||native.disabled){syncCourses();return;}
  if(native.value===chosen)return;
  // Changing the native course clears the list. Preserve any unsubmitted scores.
  if(typeof a?.degisenOgrenciSatirlari==='function'&&a.degisenOgrenciSatirlari().length){
   courseSignature='';syncCourses();log('Kaydedilmemiş puanlar var. Ders değiştirmeden önce e-Okul’da kaydedin.');return;
  }
  courseChanging=true;courseInput.disabled=true;
  try{
   native.value=chosen;native.dispatchEvent(new Event('change',{bubbles:true}));
   await new Promise(r=>setTimeout(r,100));
   if(a&&String(a.seciliDers)!==chosen)throw Error('e-Okul ders değişimini kabul etmedi. Dersi sayfadaki listeden seçin.');
   log('Ders seçildi. e-Okul’da sınavı seçip Öğrenci Listesi Yükle’ye basın.');
  }catch(e){log(e.message);}finally{courseChanging=false;courseSignature='';syncCourses();}
 };
 const courseTimer=setInterval(syncCourses,1000);syncCourses();
 action.onclick=async()=>{
  if(busy)return;const a=window.app||document.querySelector('#app')?.__vue__;
  if(!a||!Array.isArray(a.ogrenciListesi)||!a.ogrenciListesi.length||!document.querySelector('input.not-kutu[data-ogr-no]')){log('Önce e-Okul’da sınıf, ders ve sınavı seçip öğrenci listesini açın.');return;}
  if(!read){log('Önce Excel dosyasını seçin.');return;}
  const canonical=s=>String(s??'').toLocaleUpperCase('tr').replace(/\s+/g,' ').trim();
  const label=document.querySelector('select.secim-select')?.selectedOptions[0]?.textContent||'Açık liste';
  const list=a.ogrenciListesi,classValue=a.seciliSinifSube,examValue=a.seciliSinav;
  if(typeof a.degisenOgrenciSatirlari!=='function'||typeof a.kaydetIcinKontrol!=='function'||typeof a.OgrenciNotListesiGetir!=='function'||typeof a.ReturnRecord!=='function'){log('e-Okul kayıt işlevleri değişmiş olabilir. Aktarım güvenli biçimde başlatılmadı.');return;}
  const initialChanges=a.degisenOgrenciSatirlari();
  if(!Array.isArray(initialChanges)){log('Kaydedilmemiş değişiklikler kontrol edilemedi. Aktarım durduruldu.');return;}
  if(initialChanges.length){log('e-Okul ekranında kaydedilmemiş puanlar var. Önce bunları kaydedin veya geri alın; ardından aktarımı yeniden başlatın.');return;}
  busy=true;stop=false;report=[];panel.dataset.busy='true';action.textContent='Aktarılıyor…';
  const controls=[...panel.querySelectorAll('input,select'),action,$('#en-close')];controls.forEach(e=>e.disabled=true);$('#en-stop').disabled=false;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const showStudent=expected=>{
   $('#en-review-title').textContent=expected.cls+' · '+expected.no+' numaralı öğrenci';
   $('#en-review-scores').textContent=expected.puanlar.map((v,i)=>(i+1)+'. soru: '+v+' puan').join('  |  ');
   $('#en-review').hidden=false;
  };
  const confirmedDelay=Number($('#en-delay').value)||2000;
  const guardVisible=()=>{if(document.visibilityState==='hidden')throw Error('Tarayıcı sekmesi arka plana geçti. Güvenli aktarım için işlem durduruldu; mevcut kayıtları kontrol edin.');};
  let pageFault='',recoveryCount=0;
  const fault=e=>{pageFault=plain(e.message||e.reason?.message||'Sayfada beklenmeyen hata oluştu.');};
  window.addEventListener('error',fault);window.addEventListener('unhandledrejection',fault);
  const recoverable=message=>Object.assign(Error(message),{recoverable:true});
  const safeTick=async()=>{
   let timer;try{await Promise.race([a.$nextTick(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(recoverable('Sayfanın güncellenmesi 10 saniyede tamamlanmadı.')),10000);})]);}finally{clearTimeout(timer);}
   if(pageFault)throw recoverable(pageFault);
  };
  const originalReturn=a.ReturnRecord,originalAlert=a.sweetalert,originalAll=a.tumunuKaydet;
  let pending=null,saveStarted=false;a.tumunuKaydet=false;
  a.sweetalert=function(msg,type){if(busy)log('e-Okul uyarısı: '+plain(msg));return typeof originalAlert==='function'?originalAlert.apply(this,arguments):undefined;};
  a.ReturnRecord=function(msg,key){
   const p=pending;
   if(key==='ReturnNotlariKaydet'&&(!p||p.key!==key)){this.yukleniyor=false;return;}
   if(!p||p.key!==key)return originalReturn.call(this,msg,key);
   clearTimeout(p.timer);pending=null;
   try{
    const parsed=typeof msg==='string'?JSON.parse(msg):msg,data=parsed?.d??parsed;
    if(key!=='ReturnNotlariKaydet')originalReturn.call(this,msg,key);else this.yukleniyor=false;
    if(data?.success===true)p.resolve(data);else p.reject(Error(plain(data?.message||'Sunucu kaydı kabul etmedi.')));
   }catch(e){p.reject(e);}
  };
  const request=(key,start)=>new Promise((resolve,reject)=>{
   const p={key,resolve,reject,timer:setTimeout(()=>{if(pending===p){pending=null;reject(recoverable('Sunucudan 45 saniyede yanıt alınamadı. Kayıt sonucu liste yenilenerek kontrol edilecek.'));}},45000)};
   pending=p;try{start();}catch(e){pending=null;clearTimeout(p.timer);reject(e);}
  });
  const reloadList=async()=>{
   if(stop)throw Error('Kullanıcı durdurdu.');
   if(a.seciliSinifSube!==classValue||a.seciliSinav!==examValue)throw Error('Sınıf veya sınav değişti; otomatik devam iptal edildi.');
   pageFault='';
   // Close only the page's own save confirmation; do not approve unrelated dialogs.
   const no=document.getElementById('modalConfirmBoxBtn2');
   if(no&&no.getClientRects().length)no.click();
   if(window.Swal?.isVisible?.())window.Swal.close();
   await request('ReturnOgrenciNotListesi',()=>{
    const button=Array.from(document.querySelectorAll('button')).find(b=>!panel.contains(b)&&canonical(b.textContent)==='ÖĞRENCİ LİSTESİ YÜKLE');
    if(button&&!button.disabled)button.click();else a.OgrenciNotListesiGetir();
   });
   await safeTick();
   if(!a.ogrenciListesi?.length||!document.querySelector('input.not-kutu[data-ogr-no]'))throw recoverable('Öğrenci listesi henüz hazır değil.');
  };
  const saveStudent=async expected=>{
   if(stop)throw Error('Kullanıcı durdurdu; puanlar kaydedilmeden listede korundu.');
   if(a.seciliSinifSube!==classValue||a.seciliSinav!==examValue)throw Error('Sınıf veya sınav değişti.');
   const changedRows=a.degisenOgrenciSatirlari();
   if(!Array.isArray(changedRows))throw Error('Değişen öğrenci kayıtları okunamadı.');
   const unexpected=changedRows.filter(o=>norm(o.OGR_NO)!==expected.no);
   if(unexpected.length)throw Error('Başka öğrencilerin kaydedilmemiş puanları tespit edildi ('+unexpected.map(o=>norm(o.OGR_NO)).join(', ')+'). Güvenlik için kayıt durduruldu.');
   const changed=changedRows.some(o=>norm(o.OGR_NO)===expected.no);
   if(changed){
    const check=a.kaydetIcinKontrol();if(!check.ok)throw Error(plain(check.mesaj));
    log(expected.no+' numara kaydediliyor…');saveStarted=true;
    await request('ReturnNotlariKaydet',()=>{
     const save=document.getElementById('IOMToolbarActive1_btnKaydet'),yes=document.getElementById('modalConfirmBoxBtn1');
     if(!save||save.disabled||!yes||yes.disabled)throw Error('Kaydet veya Evet düğmesi kullanılamıyor.');
     save.click();
     if(document.getElementById('hdnModalPopupConfirm')?.value!=='NotlariKaydet')throw Error('Kayıt onayı açılmadı. Sayfanın uyarısını kontrol edin.');
     yes.click();
    });
   }
   // Wait for the server reload before reacquiring the next student's model and fields.
   await request('ReturnOgrenciNotListesi',()=>a.OgrenciNotListesiGetir());await safeTick();
   const current=a.ogrenciListesi.find(o=>norm(o.OGR_NO)===expected.no);
   const errors=[];
   if(!current)errors.push('Öğrenci listede bulunamadı.');
   else{
    if(String(current.KATILIM)!==expected.katilim)errors.push('Katılım durumu eşleşmiyor.');
    expected.puanlar.forEach((v,i)=>{const x=String(current.NOTLAR?.[i]?.PUAN??'').trim();if(!(v===''?x==='':x!==''&&Number(x.replace(',','.'))===Number(v.replace(',','.'))))errors.push((i+1)+'. soru: beklenen '+(v||'boş')+', okunan '+(x||'boş'));});
   }
   if(errors.length)throw Error('Kayıt doğrulanamadı: '+errors.join('; '));
  };
  const typeScore=async(field,value)=>{
   if(stop)throw Error('Kullanıcı durdurdu.');
   const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
   const key=(type,k)=>field.dispatchEvent(new KeyboardEvent(type,{key:k,code:/^\d$/.test(k)?'Digit'+k:k,bubbles:true,cancelable:true}));
   field.focus({preventScroll:true});field.click();await pause(8);
   key('keydown','Backspace');
   field.dispatchEvent(new InputEvent('beforeinput',{bubbles:true,cancelable:true,inputType:'deleteContentBackward',data:null}));
   setter.call(field,'');field.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'deleteContentBackward',data:null}));key('keyup','Backspace');await pause(8);
   let typed='';
   for(const char of value){
    key('keydown',char);key('keypress',char);
    field.dispatchEvent(new InputEvent('beforeinput',{bubbles:true,cancelable:true,inputType:'insertText',data:char}));
    typed+=char;setter.call(field,typed);
    field.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:char}));key('keyup',char);
    await pause(10);await safeTick();
   }
   field.dispatchEvent(new Event('change',{bubbles:true}));key('keydown','Tab');field.blur();key('keyup','Tab');
   await pause(20);await safeTick();
  };

  let sources=new Map(),attempted=new Set(),ambiguous=new Set();const targets=[];
  try{
   const selected=$('#en-sheet').value,paths=$('#en-all').checked?sheets.map(s=>s.path):[selected];
   for(const path of paths){$('#en-sheet').value=path;let source;
    try{source=await readSource();}catch(e){record('', '', 'Excel hatası',e.message);continue;}
    if(!source){record('', '', 'Atlandı','Puan başlıkları tanınmayan sekme: '+$('#en-sheet').selectedOptions[0]?.textContent);continue;}
    const {rows,idcol,qcols,sheet}=source;
    for(const row of rows){const no=norm(row[idcol]??'');if(!no||!/^\d+$/.test(no))continue;
     const vals=qcols.map(c=>String(row[c]??'').trim());
     if(vals.every(v=>v==='')){record(sheet,no,'Atlandı','Excel satırında soru puanı yok; sınava girmedi kabul edilmedi.');continue;}
     if(vals.some(v=>v==='')){record(sheet,no,'Hata','Excel satırında eksik soru puanı var; 7 soru da doldurulmalıdır.');ambiguous.add(no);continue;}
     if(sources.has(no)){const prev=sources.get(no);if(JSON.stringify(prev.vals)!==JSON.stringify(vals)){ambiguous.add(no);record(sheet,no,'Hata','Aynı numara için Excel’de farklı puanlar var.');}else{record(sheet,no,'Tekrar','Aynı öğrenci numarası ve puanlar başka sekmede tekrar ediyor.');}continue;}
     sources.set(no,{vals,sheet});
    }
   }
   $('#en-sheet').value=selected;
   if(!sources.size)throw Error('Aktarılacak öğrenci satırı bulunamadı.');

   if(a.ogrenciListesi!==list||a.seciliSinifSube!==classValue||a.seciliSinav!==examValue)throw Error('Açık liste değişti. İşlemi yeniden başlatın.');
   const numbers=list.map(o=>norm(o.OGR_NO)),retries=new Map();
     for(let rowIndex=0;rowIndex<numbers.length;rowIndex++){const no=numbers[rowIndex];if(stop)break;const src=sources.get(no);if(!src||ambiguous.has(no))continue;
      const o=a.ogrenciListesi.find(o=>norm(o.OGR_NO)===no);saveStarted=false;
      attempted.add(no);
      try{
       guardVisible();
       if(pageFault)throw recoverable(pageFault);
       if(!o)throw recoverable('Öğrenci açık listeden kayboldu.');
       if((a.kolonlar||[]).length!==7)throw Error('Sayfada 7 soru sütunu bekleniyor.');
       const notes=(o.NOTLAR||[]).map(n=>({...n}));if(notes.length!==7)throw Error('Öğrencinin soru alanları eksik.');
       for(let i=0;i<7;i++){
        const k=a.kolonlar[i],qn=Number(String(k.ALAN||'').replace(/^S/,''));if(qn!==i+1)throw Error('Soru sırası doğrulanamadı.');
        const raw=src.vals[i];if(raw==='')continue;const val=Number(raw.replace(',','.')),max=Number(String(k.PUAN).replace(',','.'));
        if(!Number.isFinite(val)||!Number.isFinite(max)||val<0||val>max)throw Error((i+1)+'. soru puanı geçersiz: '+raw+'; üst sınır '+max);
        if($('#en-overwrite').checked||String(notes[i].PUAN??'').trim()==='')notes[i].PUAN=String(val);
       }
       const has=notes.some(n=>String(n.PUAN??'').trim()!=='');
       if(!has)throw Error('Puanlar boş; sınava girmedi durumuna otomatik geçiş yapılmaz.');
       if(notes.some(n=>String(n.PUAN??'').trim()===''))throw Error('Eksik soru puanı var. Sınava giren öğrencinin 7 puanı da dolu olmalı.');
       const status='0';
       const expected={no,katilim:status,puanlar:notes.map(n=>String(n.PUAN??'')),cls:label};
       const sameScore=(x,y)=>{const left=String(x??'').trim(),right=String(y??'').trim();return left===''||right===''?left===right:Number(left.replace(',','.'))===Number(right.replace(',','.'));};
       const matches=student=>student&&String(student.KATILIM)===status&&expected.puanlar.every((v,i)=>sameScore(student.NOTLAR?.[i]?.PUAN,v));
       const saved=(a.ogrenciNotListesiOrj||[]).find(student=>norm(student.OGR_NO)===no);
       if(matches(o)&&matches(saved)){
        record(label,no,'Zaten tamam','Mevcut kayıt doğru; puanlar yeniden girilmedi.');continue;
       }
       const getInputs=()=>Array.from(document.querySelectorAll('input.not-kutu[data-ogr-no]')).filter(e=>norm(e.dataset.ogrNo)===no);
       let fields=getInputs();if(fields.length!==7)throw Error('Öğrencinin 7 puan kutusu sayfada bulunamadı.');
       for(let i=0;i<7;i++){
        // Keep filled questions intact when resuming a partially completed row.
        // Only re-enter the first question if the page still needs its attendance event.
        if(sameScore(o.NOTLAR?.[i]?.PUAN,expected.puanlar[i])&&!(i===0&&String(o.KATILIM)!==status))continue;
        const field=fields.find(e=>String(e.dataset.soruId)===String(notes[i].SORU_ID))||fields[i];
        if(!field||field.disabled||field.readOnly)throw Error((i+1)+'. soru kutusu kapalı.');
        log(label+' · '+no+' numara · '+(i+1)+'/7 soru giriliyor…');
        await typeScore(field,expected.puanlar[i]);
        const actual=String(o.NOTLAR?.[i]?.PUAN??'').trim();
        if(actual===''||Number(actual.replace(',','.'))!==Number(expected.puanlar[i].replace(',','.')))throw Error((i+1)+'. soru için sayfanın giriş olayı puanı kabul etmedi.');
       }
       if(String(o.KATILIM)!==status)throw Error('Sayfanın katılım giriş olayı durumu kabul etmedi.');
       // Öğretmen ilerlemeyi izleyebilir; kayıt ve onay otomatik gerçekleştirilir.
       showStudent(expected);
       guardVisible();
       if(stop)throw Error('Kaydetme kullanıcı tarafından durduruldu.');
       await saveStudent(expected);
       $('#en-review').hidden=true;
       targets.push(expected);record(label,no,'Kaydedildi','Kaydet ve Evet işlemi tamamlandı; sunucudan yeniden okunarak doğrulandı.');
       if(!stop){log(no+' numara doğrulandı. Sonraki kayıt öncesi sunucu yükünü azaltmak için bekleniyor…');await pause(confirmedDelay);}
      }catch(e){
       if(stop){record(label,no,'Kısmen girildi','Durduruldu. Girilmiş puanlar korundu; kalan soruları kontrol edin.');break;}
       // Never reload when a page may contain unsaved changes: doing so would discard typed scores.
       const unsaved=(()=>{try{return a.degisenOgrenciSatirlari().length>0;}catch{return true;}})();
       if(unsaved){record(label,no,'Elle kontrol gerekli','e-Okul ekranında kaydedilmemiş puanlar var. Sayfayı yenilemeden önce kontrol edip kaydedin veya geri alın. Hata: '+e.message);stop=true;break;}
       const runtime=e.recoverable||saveStarted||/giriş olayı|kutusu kapalı|kutusu sayfada|katılım giriş|katılım.*kabul|Cannot read|not a function/i.test(e.message);
       if(runtime){
        let resumed=false;
        while(!stop&&(retries.get(no)||0)<3&&recoveryCount<10){
         const attempt=(retries.get(no)||0)+1;retries.set(no,attempt);recoveryCount++;
         log(no+' numara: liste yenileniyor ('+attempt+'/3)…');
         try{
          await pause(attempt*1000);if(stop)break;await reloadList();
          record(label,no,'Liste yenilendi','Deneme '+attempt+': '+e.message+' Kayıtlar yeniden okunup bu öğrenciden devam ediliyor.');
          resumed=true;rowIndex--;break;
         }catch(refreshError){e=refreshError;if(!stop)log('Liste yenileme başarısız: '+e.message);}
        }
        if(resumed)continue;
        if(stop){record(label,no,'Durduruldu','Kullanıcı durdurdu.');break;}
        record(label,no,'Kurtarma başarısız',e.message+' Otomatik yenileme sınırına ulaşıldı.');stop=true;break;
       }
       record(label,no,'Hata',e.message);
       if(document.visibilityState==='hidden'){stop=true;break;}
      }
     }

   for(const [no,src] of sources)if(!attempted.has(no)&&!ambiguous.has(no))record(src.sheet,no,'Atlandı',stop?'Durduruldu; bu öğrenciye geçilmedi.':'Bu öğrenci açık listede yok.');
  }catch(e){record(label,'','Hata',e.message);}
  finally{
   window.removeEventListener('error',fault);window.removeEventListener('unhandledrejection',fault);
   a.ReturnRecord=originalReturn;a.sweetalert=originalAlert;a.tumunuKaydet=originalAll;
   busy=false;panel.dataset.busy='false';action.textContent='Puanları aktar';controls.forEach(e=>e.disabled=false);$('#en-stop').disabled=true;renderReport();
   const ok=report.filter(r=>r.durum==='Kaydedildi').length;
   const skipped=report.filter(r=>r.durum==='Zaten tamam').length;
   const summary=(stop?'Durduruldu':'Liste tamamlandı')+': '+ok+' öğrenci kaydedildi, '+skipped+' öğrenci zaten tamam. Hata ve atlanan kayıtlar için raporu kontrol edin; durduysa e-Okul ekranındaki kaydedilmemiş puanları ayrıca inceleyin.';
   $('#en-results').open=true;$('#en-log').textContent=summary+'\n\n'+$('#en-log').textContent;$('#en-status').textContent=summary;
  }
 };
})();