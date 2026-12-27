// Botón "Instalar": elige iPhone o Android.
(function(){
let prompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return; // ya está instalada
const t=(es,en)=>document.documentElement.lang==='en'?en:es;
const nav=document.querySelector('nav'),btn=document.createElement('button');btn.type='button';btn.id='installMain';
nav.insertBefore(btn,document.getElementById('langToggle'));
const dlg=document.createElement('dialog');dlg.id='installDialog';dlg.className='no-print';
dlg.style.cssText='width:min(92vw,420px);border:0;border-radius:14px;padding:18px;box-shadow:0 10px 40px #0005';
document.body.appendChild(dlg);
const button=(label,fn,light)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='display:block;width:100%;margin-top:10px;padding:13px;border:0;border-radius:8px;font-weight:bold;'+(light?'background:#e5ece7;color:#183b2b':'background:#183b2b;color:#fff');b.onclick=fn;return b};
function open(title,...nodes){dlg.innerHTML='';const h=document.createElement('h2');h.textContent=title;h.style.cssText='margin:0 0 6px;font-size:19px';dlg.append(h,...nodes,button(t('Cerrar','Close'),()=>dlg.close(),true));if(!dlg.open)dlg.showModal()}
function steps(list){const ol=document.createElement('ol');ol.style.cssText='padding-left:22px;line-height:1.5';list.forEach(s=>{const li=document.createElement('li');li.textContent=s;ol.appendChild(li)});return ol}
const choose=()=>open(t('Instalar app','Install app'),button(t('Instalar en iPhone','Install on iPhone'),iphone),button(t('Instalar en Android','Install on Android'),android));
const back=()=>button(t('Volver','Back'),choose,true);
function iphone(){open(t('Instalar en iPhone','Install on iPhone'),steps([t('Abre esta página en Safari.','Open this page in Safari.'),t('Toca el botón Compartir (cuadro con flecha hacia arriba).','Tap the Share button (square with an up arrow).'),t('Elige “Agregar a inicio”.','Choose “Add to Home Screen”.'),t('Toca “Agregar”.','Tap “Add”.')]),back())}
async function android(){
 if(prompt){const p=prompt;prompt=null;dlg.close();p.prompt();await p.userChoice;return}
 open(t('Instalar en Android','Install on Android'),steps([t('Abre esta página en Chrome.','Open this page in Chrome.'),t('Toca el menú ⋮ arriba a la derecha.','Tap the ⋮ menu at the top right.'),t('Elige “Instalar aplicación” o “Agregar a la pantalla principal”.','Choose “Install app” or “Add to Home screen”.'),t('Confirma con “Instalar”.','Confirm with “Install”.')]),back());
}
btn.onclick=choose;
const label=()=>btn.textContent=t('Instalar','Install');label();
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('appinstalled',()=>{btn.remove();dlg.remove()});
})();
