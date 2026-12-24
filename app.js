// Verger Órdenes: elaborar órdenes y enviarlas como archivo .vto.
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
let appLanguage='es';try{appLanguage=localStorage.getItem('vergerOrdersLanguage')||'es'}catch(e){}
function allReports(){return []}
function saveReport(){}
const KEY='vergerCreated';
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
// Historial agrupado por fumigador; en cada grupo, la fecha más reciente primero.
function listOrders(){const list=load();if(!list.length){panel.insertAdjacentHTML('beforeend','<p class="muted">'+t('Todavía no hay órdenes.','There are no orders yet.')+'</p>');return}
 const groups=new Map();list.forEach(o=>{const name=(o.operator||'').trim().replace(/\s+/g,' '),key=name.toLocaleLowerCase();if(!groups.has(key))groups.set(key,{name,orders:[]});groups.get(key).orders.push(o)});
 [...groups.values()].sort((a,b)=>!a.name-!b.name||a.name.localeCompare(b.name,'es',{sensitivity:'base'})).forEach(g=>{
  panel.insertAdjacentHTML('beforeend','<h2 style="margin:18px 0 0;padding:9px 10px;border-radius:8px;background:#e5ece7;color:#183b2b">'+esc(g.name||t('Sin fumigador asignado','No applicator assigned'))+' ('+g.orders.length+')</h2>');
  g.orders.sort((a,b)=>(b.date||'').localeCompare(a.date||'')).forEach(o=>{const d=document.createElement('div');d.className='report';d.innerHTML='<div><strong>'+esc(o.orchard)+'</strong><small>'+esc(o.date)+(o.block?' · '+t('Bloque: ','Block: ')+esc(o.block):'')+'</small></div>';const a=document.createElement('div');a.className='report-actions';a.appendChild(button(t('Abrir','Open'),()=>show({name:'detail',order:o})));d.appendChild(a);panel.appendChild(d)});
 });
}
const panel=$('ordersPanel');let view={name:'list'};
function show(v){view=v;render();window.scrollTo(0,0)}
const encode=o=>'VT1:'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
const message=o=>t('ORDEN DE FUMIGACIÓN','SPRAY ORDER')+' - Verger Thompson\n\n'+lines(o).map(([a,b])=>a+': '+b).join('\n')+'\n\n'+t('Para abrirla en la app: copia TODO este mensaje, entra a Órdenes y toca “Recibir orden”.','To open it in the app: copy this WHOLE message, go to Orders and tap “Receive order”.')+'\n\n'+encode({...o,issuedAt:Date.now()});
const whatsapp=o=>window.open('https://wa.me/?text='+encodeURIComponent(message(o)),'_blank');
async function send(o){
 const text=message(o);
 if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(text);alert(t('Mensaje copiado. Pégalo donde quieras enviarlo.','Message copied. Paste it wherever you want to send it.'))}catch(e){whatsapp(o)}
}
function saveOrder(){
 const o=view.order,n={id:o.id};FIELDS.forEach(([k])=>n[k]=$('or-'+k).value.trim());if(!n.orchard){alert(t('Escribe el nombre de la huerta.','Enter the orchard name.'));$('or-orchard').focus();return null}
 n.variety=[...document.querySelectorAll('input[name="or-variety"]:checked')].map(x=>x.value);n.products=[0,1,2,3,4].map(i=>({name:$('or-name'+i).value.trim(),mix:$('or-mix'+i).value.trim(),qty:$('or-qty'+i).value.trim()}));
 window.rememberValues?.(n);if(!store([n,...load().filter(x=>x.id!==n.id)]))return null;show({name:'detail',order:n});return n;
}
const newOrder=()=>show({name:'edit',order:{id:'o'+Date.now(),date:today(),variety:[],products:[]}});
// Para PDF y envío: usa la orden abierta, guardándola antes si se está editando.
const currentOrder=()=>view.name==='edit'?saveOrder():view.name==='detail'?view.order:(alert(t('Abre una orden primero.','Open an order first.')),null);
function exportBackup(){const url=URL.createObjectURL(new Blob([JSON.stringify({app:'Verger Thompson',type:'orders-backup',orders:load()})],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Verger-Ordenes-respaldo-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
$('importFile').onchange=()=>{const f=$('importFile').files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('importFile').value='';try{const d=JSON.parse(r.result);if(d.type!=='orders-backup')throw 0;const map=new Map(load().map(o=>[o.id,o]));d.orders.forEach(x=>{if(x&&x.id&&x.orchard)map.set(String(x.id),clean(x))});if(store([...map.values()])){show({name:'list'});alert(t('Respaldo importado.','Backup imported.'))}}catch(e){alert(t('No es un respaldo de órdenes válido.','This is not a valid orders backup.'))}};r.readAsText(f)};
const MENU={new:['＋ Nueva orden','＋ New order',newOrder],save:['Guardar orden','Save order',()=>view.name==='edit'?saveOrder():alert(t('No hay cambios por guardar.','There are no changes to save.'))],history:['Historial de órdenes','Order history',()=>show({name:'list'})],pdf:['Exportar a PDF','Export to PDF',()=>{if(currentOrder())window.print()}],send:['Enviar orden','Send order',()=>{const o=currentOrder();if(o)send(o)}],export:['Exportar todas (respaldo)','Export all (backup)',exportBackup],import:['Importar respaldo','Import backup',()=>$('importFile').click()],install:['Instalar app','Install app',()=>alert(t('En iPhone: abre esta página en Safari, toca Compartir y elige “Agregar a inicio”.','On iPhone: open this page in Safari, tap Share and choose “Add to Home Screen”.'))]};
const closeMenu=()=>{$('menuPop').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false')};
$('menuToggle').onclick=()=>$('menuToggle').setAttribute('aria-expanded',$('menuPop').classList.toggle('open'));
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{const a=b.dataset.action;if(view.name==='edit'&&['new','history','import'].includes(a)&&!confirm(t('Se perderán los cambios sin guardar. ¿Continuar?','Unsaved changes will be lost. Continue?'))){closeMenu();return}closeMenu();MENU[a][2]()});
function render(){
 document.documentElement.lang=appLanguage;$('langToggle').textContent=t('EN English','ES Español');$('status').textContent=t('Órdenes de fumigación','Spray orders');$('menuToggle').textContent=t('☰ Menú','☰ Menu');document.querySelectorAll('[data-action]').forEach(b=>b.textContent=t(MENU[b.dataset.action][0],MENU[b.dataset.action][1]));
 if(view.name==='edit'){
  const o=view.order;
  panel.innerHTML='<h2>'+t('Elaborar orden','Create order')+'</h2><div class="grid">'+FIELDS.map(([k,es,en,type])=>'<label class="field'+(type==='area'?' full':'')+'">'+t(es,en)+(type==='area'?'<textarea id="or-'+k+'">'+esc(o[k])+'</textarea>':'<input id="or-'+k+'" type="'+(type||'text')+'" value="'+esc(o[k])+'">')+'</label>').join('')+'</div><div class="field" style="margin-top:12px">'+t('Variedades','Varieties')+'<div class="checks">'+VARS.map(v=>'<label><input type="checkbox" name="or-variety" value="'+v+'"'+((o.variety||[]).includes(v)?' checked':'')+'> '+v+'</label>').join('')+'</div></div>'+[0,1,2,3,4].map(i=>{const p=(o.products||[])[i]||{};return '<h2 style="margin:16px 0 8px">'+t('Producto ','Product ')+(i+1)+'</h2><div class="grid">'+[['name','Nombre','Name'],['mix','Mezcla en tanque','Tank mix'],['qty','Cantidad por hectárea','Quantity per hectare']].map(([k,es,en])=>'<label class="field">'+t(es,en)+'<input id="or-'+k+i+'" value="'+esc(p[k])+'"></label>').join('')+'</div>'}).join('');
  bar(button(t('Guardar orden','Save order'),saveOrder),back());
 }else if(view.name==='detail'){const o=view.order;panel.innerHTML=detail(o);
  bar(button(t('Enviar por WhatsApp','Send by WhatsApp'),()=>whatsapp(o)),button(t('Compartir','Share'),()=>send(o),true));
  bar(button(t('Editar','Edit'),()=>show({name:'edit',order:o}),true),button(t('Duplicar','Duplicate'),()=>show({name:'edit',order:{...o,id:'o'+Date.now(),date:today()}}),true),button(t('Borrar','Delete'),()=>{if(confirm(t('¿Borrar esta orden?','Delete this order?'))){store(load().filter(x=>x.id!==o.id));show({name:'list'})}},true),back());
 }else{panel.innerHTML='<h2>'+t('Órdenes de fumigación','Spray orders')+'</h2>';bar(button(t('＋ Elaborar orden','＋ Create order'),newOrder));listOrders()}
}
$('langToggle').onclick=()=>{if(view.name==='edit'&&!confirm(t('Se perderán los cambios sin guardar. ¿Cambiar idioma?','Unsaved changes will be lost. Change language?')))return;appLanguage=appLanguage==='es'?'en':'es';try{localStorage.setItem('vergerOrdersLanguage',appLanguage)}catch(e){}render()};
render();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
