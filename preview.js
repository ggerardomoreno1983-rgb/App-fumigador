// Vista previa: muestra el mismo PDF que se envía con "Compartir".
(function(){
const t=(es,en)=>appLanguage==='es'?es:en;
const dlg=document.createElement('dialog');dlg.id='previewDialog';dlg.className='no-print';
dlg.style.cssText='width:100vw;max-width:800px;height:100dvh;max-height:100dvh;border:0;padding:0;background:#777';
dlg.innerHTML='<div style="position:sticky;top:0;display:flex;gap:8px;justify-content:space-between;background:#183b2b;padding:calc(10px + env(safe-area-inset-top)) 12px 10px"><button type="button" id="pvClose"></button><button type="button" id="pvShare"></button></div><div id="pvPages" style="padding:8px"></div>';
document.body.appendChild(dlg);
dlg.querySelectorAll('button').forEach(b=>b.style.cssText='border:0;border-radius:8px;padding:12px 16px;font-weight:bold;background:#e5ece7;color:#183b2b');
$('pvClose').onclick=()=>dlg.close();
let turn=0;
window.previewPDF=async function(){
  const o=values(),mine=++turn,pages=$('pvPages');
  $('pvClose').textContent=t('Cerrar','Close');$('pvShare').textContent=t('Compartir','Share');$('pvShare').onclick=()=>{if($('operator').value.trim())shareReport();else{dlg.close();shareReport()}};
  pages.innerHTML='';if(!dlg.open)dlg.showModal();
  try{
    pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js';
    const data=await buildReport(o).output('blob').arrayBuffer();
    const doc=await pdfjsLib.getDocument({data,isEvalSupported:false}).promise;
    for(let n=1;n<=doc.numPages&&mine===turn;n++){
      const page=await doc.getPage(n),view=page.getViewport({scale:2.2}),c=document.createElement('canvas');
      c.width=view.width;c.height=view.height;c.style.cssText='display:block;width:100%;background:#fff;margin-bottom:8px';
      await page.render({canvasContext:c.getContext('2d'),viewport:view}).promise;
      if(mine===turn)pages.appendChild(c);
    }
  }catch(e){pages.innerHTML='<p style="color:#fff">'+t('No se pudo mostrar la vista previa. Usa “Compartir”.','Could not show the preview. Use “Share”.')+'</p>'}
};
})();
