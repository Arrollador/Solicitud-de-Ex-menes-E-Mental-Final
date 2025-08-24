const $ = (q, ctx=document) => ctx.querySelector(q);

function toDataURL(file){
  return new Promise((resolve,reject)=>{
    if(!file){ resolve(null); return; }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function formatearRut(rut){
  const limpiar = s => (s||'').replace(/[.\-]/g,'').toUpperCase();
  const limpio = limpiar(rut);
  if(!limpio) return '';
  let cuerpo = limpio.slice(0,-1), dv = limpio.slice(-1);
  let r='', i=0;
  for(let j=cuerpo.length-1;j>=0;j--){
    r = cuerpo[j] + r; i++; if(i%3===0 && j!==0) r = '.' + r;
  }
  return (cuerpo? r:'') + (dv? '-' + dv:'');
}

function load(){
  $('#titulo').value = localStorage.getItem('cfg.titulo') || '';
  $('#profNombre').value = localStorage.getItem('cfg.profNombre') || '';
  $('#profRut').value = formatearRut(localStorage.getItem('cfg.profRut') || '');
  $('#profEsp').value = localStorage.getItem('cfg.profEsp') || '';
  const logo = localStorage.getItem('cfg.logo');
  const firma = localStorage.getItem('cfg.firma');
  const timbre = localStorage.getItem('cfg.timbre');
  if(logo) $('#prevLogo').src = logo;
  if(firma) $('#prevFirma').src = firma;
  if(timbre) $('#prevTimbre').src = timbre;
  const ft = localStorage.getItem('cfg.footerText') || '';
  if(document.getElementById('footerTextCfg')) document.getElementById('footerTextCfg').value = ft;
}

async function guardar(){
  const titulo = $('#titulo').value.trim();
  const profNombre = $('#profNombre').value.trim();
  const profRut = $('#profRut').value.trim();
  const profEsp = $('#profEsp').value.trim();

  const fLogo = $('#logo').files[0];
  const fFirma = $('#firma').files[0];
  const fTimbre = $('#timbre').files[0];

  const dLogo = await toDataURL(fLogo);
  const dFirma = await toDataURL(fFirma);
  const dTimbre = await toDataURL(fTimbre);

  const footerText = (document.getElementById('footerTextCfg')?.value || '').trim();

  if(titulo) localStorage.setItem('cfg.titulo', titulo);
  if(profNombre) localStorage.setItem('cfg.profNombre', profNombre);
  if(profRut) localStorage.setItem('cfg.profRut', profRut);
  if(profEsp) localStorage.setItem('cfg.profEsp', profEsp);

  if(dLogo){ localStorage.setItem('cfg.logo', dLogo); $('#prevLogo').src = dLogo; }
  if(dFirma){ localStorage.setItem('cfg.firma', dFirma); $('#prevFirma').src = dFirma; }
  if(dTimbre){ localStorage.setItem('cfg.timbre', dTimbre); $('#prevTimbre').src = dTimbre; }

  localStorage.setItem('cfg.footerText', footerText);

  alert('✅ Configuración guardada en este navegador.');
}

function borrarTodo(){
  if(confirm('¿Borrar TODAS las configuraciones e imágenes guardadas?')){
    ['cfg.titulo','cfg.profNombre','cfg.profRut','cfg.profEsp','cfg.logo','cfg.firma','cfg.timbre','cfg.footerText'].forEach(k=>localStorage.removeItem(k));
    location.reload();
  }
}

window.addEventListener('DOMContentLoaded', ()=>{
  load();
  $('#btnGuardar').addEventListener('click', guardar);
  $('#btnBorrar').addEventListener('click', borrarTodo);
});
