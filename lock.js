// Los datos que vienen de una orden quedan bloqueados hasta tocar "Modificar orden".
// Al tocarlo, el PDF indica que el reporte fue modificado por el fumigador.
(function(){
const t=tr;
const TEXT=['orchard','operator','tractor','sprinkler','calibration','water'];
const PRODUCTS=[1,2,3,4,5].flatMap(i=>['p'+i,'mix'+i,'qty'+i]);
let state=null; // {base:{...}, unlocked:false}
const varieties=()=>[...document.querySelectorAll('input[name="variety"]')];
// El reporte cuenta como modificado desde que se toca "Modificar orden".
const changed=o=>!!(o&&o.order&&o.order.unlocked);
window.orderChanged=changed;

const style=document.createElement('style');
style.textContent='.field input[readonly],.field textarea[readonly],.products input[readonly],#date:disabled{background:#e4e7e4;color:#333}#modifyOrder{background:#c62828;color:#fff}';
document.head.appendChild(style);
const btn=document.createElement('button');btn.type='button';btn.id='modifyOrder';btn.className='hidden';
document.querySelector('#appform .actions button[onclick="shareReport()"]').after(btn);
const note=document.createElement('p');note.className='muted no-print hidden';note.id='lockNote';
document.querySelector('#appform .actions').before(note);

function paint(){
  const locked=!!state&&!state.unlocked;
  [...TEXT,...PRODUCTS].forEach(id=>$(id).readOnly=locked&&id in state.base);
  // Con orden, la fecha no se desbloquea nunca; sin orden se puede elegir. (En iPhone se necesita disabled.)
  $('date').disabled=!!(state&&state.date);
  varieties().forEach(x=>x.disabled=locked&&'variety' in state.base);
  btn.textContent=t('Modificar orden','Modify order');btn.classList.toggle('hidden',!locked);
  note.classList.toggle('hidden',!state);
  if(state)note.textContent=locked?t('Los datos en gris vienen de la orden y no se pueden cambiar.','Grey fields come from the order and cannot be changed.'):t('Orden desbloqueada, excepto la fecha. El PDF dirá que el reporte fue modificado por el fumigador.','Order unlocked, except the date. The PDF will say the report was modified by the applicator.');
}
// Se llama al crear un reporte desde una orden.
window.startOrderReport=function(order){
  if(order.date)$('date').value=order.date;
  const base={};
  TEXT.forEach(id=>{if($(id).value.trim())base[id]=$(id).value});
  PRODUCTS.forEach(id=>base[id]=$(id).value);
  const v=varieties().filter(x=>x.checked).map(x=>x.value);if(v.length)base.variety=v;
  state={base,unlocked:false,date:order.date||'',id:order.id};paint();
};
btn.onclick=()=>{if(confirm(t('¿Modificar la orden? El reporte PDF dirá que fue modificado por el fumigador.','Modify the order? The PDF report will say it was modified by the applicator.'))){state.unlocked=true;paint()}};

const wrap=(name,fn)=>{const f=window[name];window[name]=fn(f)};
wrap('values',f=>()=>{const o=f();if(state)o.order={base:state.base,unlocked:state.unlocked,date:state.date,id:state.id};return o});
wrap('applyValues',f=>o=>{f(o);state=o.order&&o.order.base?{base:o.order.base,unlocked:!!o.order.unlocked,date:o.order.date||'',id:o.order.id}:null;paint()});
wrap('newReport',f=>()=>{f();state=null;paint()});
wrap('applyLanguage',f=>()=>{f();paint()});
// Vista previa / impresión
const mark=document.createElement('div');mark.id='pr-modified';mark.style.cssText='display:none;text-align:center;color:#c62828;font-weight:bold;margin-top:3mm';
$('paper').appendChild(mark);
wrap('fillPaper',f=>(o=values())=>{f(o);mark.textContent='Report modified by the applicator / Reporte modificado por el fumigador';mark.style.display=changed(o)?'block':'none'});
paint();
let dateChosen=false;$('date').addEventListener('change',()=>dateChosen=true);$('appform').addEventListener('reset',()=>dateChosen=false);
// Si la app quedó abierta desde otro día, un reporte nuevo toma la fecha de hoy.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!state&&!currentId&&!dateChosen)$('date').value=today()});
const ver=document.createElement('p');ver.className='muted no-print';ver.id='appVersion';ver.style.textAlign='right';ver.textContent=t('Versión','Version')+' 15';wrap('applyLanguage',f=>()=>{f();ver.textContent=t('Versión','Version')+' 15'});$('appform').appendChild(ver);
})();
