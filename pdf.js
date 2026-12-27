// "Compartir" genera el reporte en PDF (sin internet) y abre el menú de compartir.
(function(){
const t=tr;
// El logo se carga antes de tocar "Compartir": iOS exige compartir de inmediato.
let logo=null;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(img,0,0,256,256);logo=c.toDataURL('image/jpeg',.9)};img.src='verge-logo.png';

function build(o){
 const fr=appLanguage==='fr',B=(en,es,f)=>(fr?f:en)+' / '+es;
 const d=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),L=10,W=190;let y=10;
 const font=(bold,size)=>{d.setFont('helvetica',bold?'bold':'normal');d.setFontSize(size)};
 const room=h=>{if(y+h>287){d.addPage();y=14}};
 const split=(v,w)=>d.splitTextToSize(String(v||''),w);
 // Etiqueta seguida del valor sobre una línea; el texto largo pasa a más renglones.
 function field(label,value,x,w,at){font(true,9.5);const lw=d.getTextWidth(label)+2;d.text(label,x,at);font(false,10);const rows=split(value,w-lw-1);(rows.length?rows:['']).forEach((r,i)=>{d.text(r,x+lw+.5,at+i*5);d.line(x+lw,at+i*5+1.2,x+w,at+i*5+1.2)});return Math.max(1,rows.length)*5}
 function pair(a,b){room(10);const h=Math.max(field(a[0],a[1],L,92,y),b?field(b[0],b[1],L+98,92,y):0);y+=h+3}
 function block(label,value,min){font(false,10);const rows=split(value,W-2);while(rows.length<min)rows.push('');room(6+Math.min(rows.length,3)*6);font(true,9.5);d.text(label,L,y);y+=6;font(false,10);rows.forEach(r=>{room(6);d.text(r,L+1,y);d.line(L,y+1.3,L+W,y+1.3);y+=6});y+=1}

 if(logo)d.addImage(logo,'JPEG',62,y-3,11,11);
 font(true,15);d.text('VERGER THOMPSON',logo?76:105,y+5,{align:logo?'left':'center'});y+=15;
 pair([B('Orchard','Huerta','Verger')+':',o.orchard],[B('Date','Fecha','Date')+':',o.date]);
 pair([B('Operator','Operador','Opérateur')+':',o.operator],[fr?'Tracteur / Tractor:':'Tractor:',o.tractor]);
 pair([B('Sprinkler model','Aspersor','Pulvérisateur')+':',o.sprinkler],[fr?'HA / RÉSERVOIR:':'HA / TANK:',o.hatank]);
 pair([B('Hectares treated','Hectáreas tratadas','Hectares traités')+':',o.hectares]);
 block(B('Calibration and jets','Calibración y chorros','Calibration et buses')+' (Km/h, RPM, Bars):',o.calibration,2);
 block(B('Equipment cleaned and inspected','Equipo limpiado e inspeccionado','Équipement nettoyé et inspecté')+':',o.equipment,1);

 const widths=[50,28,28,28,28,28];
 function cells(texts,bold,min){font(bold,8.5);const rows=texts.map((v,i)=>split(v,widths[i]-3)),h=Math.max(min,...rows.map(r=>r.length*3.7+3));room(h);let x=L;rows.forEach((r,i)=>{font(bold||i===0,8.5);d.rect(x,y,widths[i],h);d.text(r,x+1.5,y+4);x+=widths[i]});y+=h}
 const five=f=>[1,2,3,4,5].map(f);
 cells(['',...five(i=>(fr?'Produit':'Product')+' /\nProducto '+i)],true,9);
 cells([(fr?'Nom du produit':'Product name')+'\nNombre del producto',...five(i=>o['p'+i])],false,10);
 cells([(fr?'Mélange au réservoir':'Tank mixing')+'\nMezcla en tanque',...five(i=>o['mix'+i])],false,10);
 cells([(fr?'Quantité par hectare':'Quantity per hectare')+'\nCantidad por hectárea',...five(i=>o['qty'+i])],false,12);
 cells([(fr?'Total de produit utilisé':'Total product used')+'\nCantidad total utilizada',...five(i=>o['total'+i])],false,11);
 y+=8;
 pair([B('Total liters used','Total de litros','Total de litres')+':',o.liters]);
 pair([B('Water source, if nothing at 450','Fuente de agua','Source d’eau, sinon 450')+':',o.water]);

 room(20);font(true,9.5);d.text(B('Weather conditions','Condiciones climáticas','Conditions météo')+':',L,y);y+=6;
 [['SOLEADO',B('Sunny','Soleado','Soleil')],['NUBLADO',B('Cloudy','Nublado','Nuageux')],['CALIENTE',B('Hot','Caliente','Chaud')],['LLUVIOSO',B('Rainy','Lluvioso','Pluie')],['VENTOSO',B('Windy','Ventoso','Vent')]].forEach(([v,label],i)=>{const x=L+i*38;d.rect(x,y-3.2,3.6,3.6);if((o.weather||[]).includes(v)){d.line(x,y-3.2,x+3.6,y+.4);d.line(x,y+.4,x+3.6,y-3.2)}font(false,8.5);d.text(label,x+5,y)});y+=8;
 pair([B('Temperature','Temperatura','Température')+' (°C):',o.temperature]);
 pair([B('Varieties','Variedades','Variétés')+':',(o.variety||[]).join(', ')]);
 block(B('Treated block, observations','Bloque tratado, observaciones','Bloc traité, observations')+':',o.block,2);
 room(14);y+=3;font(false,8);
 d.text([fr?'Tous les renseignements demandés sont très importants. Veuillez les remplir avec soin. Merci de votre collaboration.':'All the information requested is of major importance. Please complete it carefully. Thank you for your cooperation.','Toda la información solicitada es de gran importancia. Por favor, complete cuidadosamente. Gracias por su cooperación.'],105,y,{align:'center'});
 // Estado del reporte, siempre al final.
 const mod=!!window.orderChanged?.(o),status=mod?B('Report modified by the applicator','Reporte modificado por el fumigador','Rapport modifié par l’applicateur'):o.order?B('Report not modified by the applicator','Reporte no modificado por el fumigador','Rapport non modifié par l’applicateur'):B('Report made without a spray order','Reporte elaborado sin orden de fumigación','Rapport fait sans ordre');
 room(9);y+=10;font(true,10);if(mod)d.setTextColor(198,40,40);d.text(status,105,y,{align:'center'});d.setTextColor(0);
 return d;
}
window.buildReport=build;
window.shareReport=async function(){
 if(!$('operator').value.trim()){$('operator').focus();alert(t('Escribe el nombre del operador.','Enter the operator name.'));return}
 const o=values();currentId=o.id;
 // Guarda antes de abrir el menú de compartir, aunque luego se cancele.
 if(!o.date)o.date=$('date').value=today();
 const list=allReports(),i=list.findIndex(x=>x.id===o.id);if(i>=0)list[i]=o;else list.unshift(o);
 storeReports(list);window.rememberValues?.(o);renderSaved();$('status').textContent=t('Reporte guardado','Report saved');
 const name=safeFilename({...o,operator:(o.operator||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')})+'.pdf';
 const file=new File([build(o).output('blob')],name,{type:'application/pdf'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});window.orderDone?.(o.order&&o.order.id);return}catch(e){if(e.name==='AbortError')return}}
 const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);window.orderDone?.(o.order&&o.order.id);
 alert(t('Se descargó ','Downloaded ')+name+t('. Adjúntalo en WhatsApp o en tu correo.','. Attach it in WhatsApp or email.'));
};
})();
