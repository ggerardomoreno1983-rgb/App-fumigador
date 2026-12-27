// Los datos que vienen de una orden quedan bloqueados hasta tocar "Modificar orden".
// Si se cambian, el PDF indica que el reporte fue modificado por el fumigador.
(function(){
const t=(es,en)=>appLanguage==='es'?es:en;
const TEXT=['orchard','operator','block','tractor','sprinkler','calibration','water'];
const PRODUCTS=[1,2,3,4,5].flatMap(i=>['p'+i,'mix'+i,'qty'+i]);
let state=null; // {base:{...}, unlocked:false}
const varieties=()=>[...document.querySelectorAll('input[name="variety"]')];
const changed=o=>{const b=o&&o.order&&o.order.base;if(!b)return false;
  return Object.keys(b).some(k=>k==='variety'?[...(o.variety||[])].sort().join()!==[...b.variety].sort().join():String(o[k]||'').trim()!==String(b[k]).trim())};
window.orderChanged=changed;

const style=document.createElement('style');
style.textContent='.field input[readonly],.field textarea[readonly],.products input[readonly]{background:#e4e7e4;color:#333}#modifyOrder{background:#c62828;color:#fff}';
document.head.appendChild(style);
const btn=document.createElement('button');btn.type='button';btn.id='modifyOrder';btn.className='hidden';
document.querySelector('#appform .actions button[onclick="shareReport()"]').after(btn);
const note=document.createElement('p');note.className='muted no-print hidden';note.id='lockNote';
document.querySelector('#appform .actions').before(note);

function paint(){
  const locked=!!state&&!state.unlocked;
  [...TEXT,...PRODUCTS].forEach(id=>$(id).readOnly=locked&&id in state.base);
  varieties().forEach(x=>x.disabled=locked&&'variety' in state.base);
  btn.textContent=t('Modificar orden','Modify order');btn.classList.toggle('hidden',!locked);
  note.classList.toggle('hidden',!state);
  if(state)note.textContent=locked?t('Los datos en gris vienen de la orden y no se pueden cambiar.','Grey fields come from the order and cannot be changed.'):t('Orden desbloqueada. Si cambias algún dato, el PDF lo indicará.','Order unlocked. If you change any data, the PDF will say so.');
}
// Se llama al crear un reporte desde una orden.
window.startOrderReport=function(){
  const base={};
  TEXT.forEach(id=>{if($(id).value.trim())base[id]=$(id).value});
  PRODUCTS.forEach(id=>base[id]=$(id).value);
  const v=varieties().filter(x=>x.checked).map(x=>x.value);if(v.length)base.variety=v;
  state={base,unlocked:false};paint();
};
btn.onclick=()=>{if(confirm(t('¿Modificar la orden? Si cambias algún dato, el reporte PDF dirá que fue modificado por el fumigador.','Modify the order? If you change any data, the PDF report will say it was modified by the applicator.'))){state.unlocked=true;paint()}};

const wrap=(name,fn)=>{const f=window[name];window[name]=fn(f)};
wrap('values',f=>()=>{const o=f();if(state)o.order={base:state.base,unlocked:state.unlocked};return o});
wrap('applyValues',f=>o=>{f(o);state=o.order&&o.order.base?{base:o.order.base,unlocked:!!o.order.unlocked}:null;paint()});
wrap('newReport',f=>()=>{f();state=null;paint()});
wrap('applyLanguage',f=>()=>{f();paint()});
// Vista previa / impresión
const mark=document.createElement('div');mark.id='pr-modified';mark.style.cssText='display:none;text-align:center;color:#c62828;font-weight:bold;margin-top:3mm';
$('paper').appendChild(mark);
wrap('fillPaper',f=>(o=values())=>{f(o);mark.textContent='Report modified by the applicator / Reporte modificado por el fumigador';mark.style.display=changed(o)?'block':'none'});
})();
