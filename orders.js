// Órdenes recibidas en archivo .vto desde la app Verger Órdenes.
(function(){
const KEY='vergerReceived';
const VARS=['PAU','JERSEY','LOBO','MC','SP','CORT','EMP','SUN','GALA','ALL'];
const FIELDS=[['orchard','Huerta','Orchard'],['date','Fecha de aplicación','Application date','date'],['operator','Trabajador asignado','Assigned worker'],['author','Elaboró la orden','Order prepared by'],['block','Bloque a tratar','Block to treat'],['tractor','Tractor','Tractor'],['sprinkler','Modelo de aspersor','Sprayer model'],['calibration','Calibración y chorros','Calibration and nozzles','area'],['water','Fuente de agua','Water source'],['notes','Instrucciones','Instructions','area']];
const t=(es,en)=>appLanguage==='es'?es:en;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}};
const store=l=>{try{localStorage.setItem(KEY,JSON.stringify(l));return true}catch(e){alert(t('No se pudo guardar.','Could not save.'));return false}};
const str=v=>String(v??'');
function clean(d){const o={id:str(d.id),issuedAt:Number(d.issuedAt)||0};FIELDS.forEach(([k])=>o[k]=str(d[k]));o.variety=(Array.isArray(d.variety)?d.variety:[]).filter(v=>VARS.includes(v));o.products=[0,1,2,3,4].map(i=>{const p=(d.products||[])[i]||{};return{name:str(p.name),mix:str(p.mix),qty:str(p.qty)}});return o}
function decode(text){const m=String(text).match(/VT1:([A-Za-z0-9+/=]+)/);if(!m)return null;try{const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))));return d&&d.id&&d.orchard?clean(d):null}catch(e){return null}}
function button(label,fn,secondary){const b=document.createElement('button');b.type='button';b.textContent=label;if(secondary)b.className='secondary';b.onclick=fn;return b}
function bar(...buttons){const d=document.createElement('div');d.className='actions';d.append(...buttons);panel.appendChild(d)}
const back=()=>button(t('Volver a órdenes','Back to orders'),()=>show({name:'list'}),true);
const lines=o=>{const out=[];FIELDS.forEach(([k,es,en])=>{if(o[k])out.push([t(es,en),o[k]])});if(o.variety.length)out.push([t('Variedades','Varieties'),o.variety.join(', ')]);o.products.forEach((p,i)=>{if(p.name||p.mix||p.qty)out.push([t('Producto ','Product ')+(i+1),[p.name,p.mix&&t('mezcla en tanque: ','tank mix: ')+p.mix,p.qty&&t('por hectárea: ','per hectare: ')+p.qty].filter(Boolean).join(' · ')])});return out};
const detail=o=>'<h2>'+t('Orden de fumigación','Spray order')+'</h2>'+lines(o).map(([a,b])=>'<p style="margin:0 0 10px;white-space:pre-wrap"><b>'+esc(a)+':</b> '+esc(b)+'</p>').join('');
function listOrders(){const list=load().filter(o=>!!o.done===!!view.done);if(!list.length)panel.insertAdjacentHTML('beforeend','<p class="muted">'+(view.done?t('No hay órdenes completadas.','There are no completed orders.'):t('No hay órdenes pendientes.','There are no pending orders.'))+'</p>');
 list.forEach(o=>{const d=document.createElement('div');d.className='report';d.innerHTML='<div><strong>'+esc(o.orchard)+'</strong><small>'+esc(o.date)+(o.operator?' · '+esc(o.operator):'')+'</small></div>';const a=document.createElement('div');a.className='report-actions';a.appendChild(button(t('Abrir','Open'),()=>show({name:'detail',order:o})));d.appendChild(a);panel.appendChild(d)})}
let view={name:'list'};
const panel=document.createElement('section');panel.id='ordersPanel';panel.className='panel hidden no-print';
document.querySelector('main').insertBefore(panel,$('paper'));
const navBtn=document.createElement('button');navBtn.id='ordersBtn';navBtn.onclick=()=>show({name:'list'});
document.querySelector('nav').insertBefore(navBtn,$('langToggle'));
function show(v){view=v;$('formPanel').classList.add('hidden');$('savedPanel').classList.add('hidden');panel.classList.remove('hidden');render();window.scrollTo(0,0)}
function render(){
 navBtn.textContent=t('Órdenes','Orders');
 if(view.name==='detail'){const o=view.order;panel.innerHTML=detail(o);
  bar(button(t('Crear reporte con esta orden','Start report from this order'),()=>toReport(o)));
  if(o.done)bar(button(t('Volver a pendientes','Move back to pending'),()=>{store(load().map(x=>x.id===o.id?{...x,done:false}:x));show({name:'list'})},true));
  bar(button(t('Borrar','Delete'),()=>{if(confirm(t('¿Borrar esta orden?','Delete this order?'))){store(load().filter(x=>x.id!==o.id));show({name:'list'})}},true),back());
 }else if(view.name==='receive'){
  panel.innerHTML='<h2>'+t('Recibir orden','Receive order')+'</h2><label class="field">'+t('Pega aquí el mensaje completo','Paste the whole message here')+'<textarea id="orderPaste" rows="8"></textarea></label>';
  bar(button(t('Abrir orden','Open order'),()=>{const o=decode($('orderPaste').value);if(!o){alert(t('No encontré una orden completa. Copia todo el mensaje e inténtalo de nuevo.','No complete order found. Copy the whole message and try again.'));return}const prev=load().find(x=>x.id===o.id);if(prev&&prev.issuedAt>o.issuedAt){alert(t('Ya tienes una versión más nueva de esta orden.','You already have a newer version of this order.'));return}if(store([o,...load().filter(x=>x.id!==o.id)]))show({name:'detail',order:o})}),back());
 }else{panel.innerHTML='<h2>'+(view.done?t('Órdenes completadas','Completed orders'):t('Órdenes pendientes','Pending orders'))+'</h2>';
  const n=load().filter(o=>o.done).length;
  if(view.done)bar(button(t('Ver pendientes','Show pending'),()=>show({name:'list'}),true));
  else bar(button(t('Recibir orden','Receive order'),()=>show({name:'receive'})),...(n?[button(t('Completadas','Completed')+' ('+n+')',()=>show({name:'list',done:true}),true)]:[]));
  listOrders()}
}
function toReport(o){
 newReport();
 const set=(id,v)=>$(id).value=v||'';
 ['orchard','operator','block','tractor','sprinkler','calibration','water'].forEach(k=>set(k,o[k]));
 (o.products||[]).forEach((p,i)=>{set('p'+(i+1),p.name);set('mix'+(i+1),p.mix);set('qty'+(i+1),p.qty)});
 document.querySelectorAll('input[name="variety"]').forEach(x=>x.checked=(o.variety||[]).includes(x.value));
 window.startOrderReport?.(o);
}
window.orderDone=id=>{const l=load();if(!id||!l.some(x=>x.id===id&&!x.done))return;store(l.map(x=>x.id===id?{...x,done:true}:x));if(!panel.classList.contains('hidden')){view={name:'list'};render()}};
const wrap=(name,after)=>{const f=window[name];window[name]=function(...a){const r=f.apply(this,a);after();return r}};
['newReport','showForm','showSaved'].forEach(n=>wrap(n,()=>panel.classList.add('hidden')));
wrap('applyLanguage',()=>{if(view.name==='receive')navBtn.textContent=t('Órdenes','Orders');else render()});
render();
})();
