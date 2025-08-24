// === Helpers ===
const $ = (q, ctx=document) => ctx.querySelector(q);
const $$ = (q, ctx=document) => Array.from(ctx.querySelectorAll(q));
const formatCL = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long' });

// --- RUT ---
function limpiarRut(rut){ return (rut||'').replace(/[.\-]/g,'').toUpperCase(); }
function formatearRut(rut){
  let limpio = limpiarRut(rut);
  if(!limpio) return '';
  let cuerpo = limpio.slice(0, -1);
  let dv = limpio.slice(-1);
  let r = '';
  let i = 0;
  for(let j=cuerpo.length-1; j>=0; j--){
    r = cuerpo[j] + r;
    i++;
    if(i%3===0 && j!==0) r = '.' + r;
  }
  return (cuerpo? r : '') + (dv? '-' + dv : '');
}
function dvRut(cuerpo){
  let suma = 0, mul = 2;
  for(let i=cuerpo.length-1; i>=0; i--){
    suma += parseInt(cuerpo[i],10) * mul;
    mul = (mul===7) ? 2 : mul+1;
  }
  const res = 11 - (suma % 11);
  if(res === 11) return '0';
  if(res === 10) return 'K';
  return String(res);
}
function validarRut(rut){
  const limpio = limpiarRut(rut);
  if(limpio.length < 2) return false;
  const cuerpo = limpio.slice(0,-1);
  const dv = limpio.slice(-1);
  if(!/^\d+$/.test(cuerpo)) return false;
  return dvRut(cuerpo) === dv.toUpperCase();
}

// --- Settings ---
function getCfg(key, def=''){ return localStorage.getItem(key) || def; }

function loadCfgIntoUI(){
  const titulo = getCfg('cfg.titulo', 'Encabezado de la institución');
  $('#brand-initial').textContent = (titulo || 'HC').trim().slice(0,2).toUpperCase();

  // Default date = today
  const df = $('#pacienteFecha');
  if(df && !df.value){
    const t = new Date(); const mm=('0'+(t.getMonth()+1)).slice(-2); const dd=('0'+t.getDate()).slice(-2);
    df.value = `${t.getFullYear()}-${mm}-${dd}`;
  }

  // RUT live format/validate
  const rutI = $('#pacienteRut');
  const status = $('#rutEstado');
  rutI.addEventListener('input', e => {
    rutI.value = formatearRut(rutI.value);
    if(rutI.value.length >= 3){
      if(validarRut(rutI.value)){ status.textContent = 'RUT válido'; status.style.color = '#15803d'; }
      else{ status.textContent = 'RUT inválido'; status.style.color = '#b91c1c'; }
    }else{ status.textContent = ''; }
  });
}

// --- Patient meta ---
function patientMeta(){
  const nombre = $('#pacienteNombre').value.trim() || '—';
  const rut = $('#pacienteRut').value.trim() || '—';
  const edadVal = $('#pacienteEdad').value.trim();
  const edadTx = edadVal ? `${edadVal} años` : '—';
  const fechaI = $('#pacienteFecha');
  const d = (fechaI && fechaI.value) ? new Date(fechaI.value + 'T00:00:00') : new Date();
  const fechaTx = formatCL.format(d);
  return `<div class="page-patient">
    <div><strong>Paciente:</strong> ${nombre}</div>
    <div><strong>RUT:</strong> ${rut}</div>
    <div><strong>Edad:</strong> ${edadTx}</div>
    <div><strong>Fecha:</strong> ${fechaTx}</div>
  </div>`;
}

// --- Exams helpers ---
function gatherList(selector){ return $$(selector).filter(x=>x.checked).map(x=>x.value); }
function buildSectionHTML(title, items){
  if(!items || items.length===0) return '';
  return `<div class="section"><div class="section-title">${title}</div><ul class="clean">${items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`;
}

// --- Settings getters for images/texts ---
function cfgTextsAndImages(){
  return {
    titulo: getCfg('cfg.titulo','Encabezado de la institución'),
    footer: getCfg('cfg.footerText',''),
    logo: getCfg('cfg.logo',''),
    firma: getCfg('cfg.firma',''),
    timbre: getCfg('cfg.timbre',''),
    profNombre: getCfg('cfg.profNombre',''),
    profRut: getCfg('cfg.profRut',''),
    profEsp: getCfg('cfg.profEsp',''),
  };
}

// --- Header/Signature/Footer ---
function pageHeaderHTML(cfg){
  return `<div class="page-header">
    ${cfg.logo ? `<img src="${cfg.logo}" alt="Logo" />` : ''}
    <div class="hdr-title">${cfg.titulo}</div>
  </div>`;
}
function pageSignatureHTML(cfg){
  const id = [cfg.profNombre, cfg.profRut, cfg.profEsp].filter(Boolean).join(' · ');
  const firma = cfg.firma ? `<img class="sign-firma" src="${cfg.firma}" alt="Firma" />` : '';
  const timbre = cfg.timbre ? `<img class="sign-timbre" src="${cfg.timbre}" alt="Timbre" />` : '';
  return `<div class="page-sign">
    <div class="sign-left">
      <div style="display:flex; align-items:flex-end; gap:12px;">
        ${firma}
        ${timbre}
      </div>
      <div class="sign-id">${id}</div>
    </div>
  </div>`;
}
function pageFooterHTML(cfg){
  return `<div class="page-footer">${cfg.footer || ''}</div>`;
}

// --- Lists from textarea ---
function renderListFromTextarea(text){
  if(!text) return '';
  const lines = text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!lines.length) return '';
  const ordered = lines.some(l => /^\d+[\.)]\s+/.test(l));
  const items = lines.map(l => l.replace(/^[-•\d]+[\.)]?\s*/, ''));
  if(ordered){ return '<ol>' + items.map(li => '<li>'+li+'</li>').join('') + '</ol>'; }
  return '<ul class="clean">' + items.map(li => '<li>'+li+'</li>').join('') + '</ul>';
}

// --- Section toggle ---
function setupSectionToggles(){
  $$('.section-toggle').forEach(chk => {
    chk.addEventListener('change', e => {
      const target = $(chk.dataset.target);
      if(!target) return;
      target.classList.toggle('hidden', !chk.checked);
    });
  });
  $('#toggleTodos').addEventListener('change', e => {
    const val = e.target.checked;
    $$('.section-toggle').forEach(chk => {
      chk.checked = val;
      const target = $(chk.dataset.target);
      if(target) target.classList.toggle('hidden', !val);
    });
  });
}
function isSelected(selId){ const sec = document.querySelector(selId); return sec && !sec.classList.contains('hidden'); }

// --- Pages ---
function buildPages(){
  const cfg = cfgTextsAndImages();
  const sangre = gatherList('.chk.sangre');
  const sangExtraTx = (document.getElementById('sangreExtra')?.value || '').trim();
  if(sangExtraTx){
    const extras = sangExtraTx.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    sangre.push(...extras);
  }
  const orina = gatherList('.chk.orina');
  const cardio = gatherList('.chk.cardio');
  const img = $('#imgTexto') ? $('#imgTexto').value.trim() : '';

  let pages = [];

  // Exámenes: Página 1 (Sanguínea + Orina) SOLO si seleccionada
  if(isSelected('#sec-examenes') && (sangre.length || orina.length)){
    let body = '<div class="columns-2">';
    if(sangre.length) body += buildSectionHTML('Analítica Sanguínea', sangre);
    if(orina.length) body += buildSectionHTML('Orina', orina);
    body += '</div>';
    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}${patientMeta()}
      <div class="page-body">${body}</div>
      ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
    </div></div>`);
  }
  // Imagenológicos
  if(isSelected('#sec-examenes') && img){
    let body = `<div class="section"><div class="section-title">Imagenológicos</div><div>${img.replace(/\n/g,'<br>')}</div></div>`;
    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}${patientMeta()}
      <div class="page-body">${body}</div>
      ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
    </div></div>`);
  }
  // Cardiológicos
  if(isSelected('#sec-examenes') && cardio.length){
    let body = buildSectionHTML('Cardiológicos', cardio);
    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}${patientMeta()}
      <div class="page-body">${body}</div>
      ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
    </div></div>`);
  }

  // Interconsulta
  if(isSelected('#sec-interconsulta')){
    const esp = $('#especialidad') ? $('#especialidad').value.trim() : '';
    const res = $('#derivacionResumen') ? $('#derivacionResumen').value.trim() : '';
    const d1 = ($('#diagInterconsulta')?.value || '').trim();
    const i1 = ($('#indicInterconsulta')?.value || '').trim();
    if(esp || res || d1 || i1){
      const body = `<div class="section"><div class="section-title">Interconsulta</div>
        ${esp ? `<div><strong>Especialidad destino:</strong> ${esp}</div>` : ''}
        ${res ? `<div style="margin-top:6px">${res.replace(/\n/g,'<br>')}</div>` : ''}
        ${d1 ? `<div style="margin-top:8px"><strong>Diagnósticos:</strong>${renderListFromTextarea(d1)}</div>` : ''}
        ${i1 ? `<div style="margin-top:8px"><strong>Indicaciones de tratamiento actual:</strong>${renderListFromTextarea(i1)}</div>` : ''}
      </div>`;
      pages.push(`<div class="page"><div class="page-inner">
        ${pageHeaderHTML(cfg)}${patientMeta()}
        <div class="page-body">${body}</div>
        ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
      </div></div>`);
    }
  }

  // Informe
  if(isSelected('#sec-informe')){
    const txt = $('#informeTexto') ? $('#informeTexto').value.trim() : '';
    const d2 = ($('#diagInforme')?.value || '').trim();
    const i2 = ($('#indicInforme')?.value || '').trim();
    if(txt || d2 || i2){
      const body = `<div class="section"><div class="section-title">Informe Médico</div>
        ${txt ? `<div>${txt.replace(/\n/g,'<br>')}</div>` : ''}
        ${d2 ? `<div style="margin-top:8px"><strong>Diagnósticos:</strong>${renderListFromTextarea(d2)}</div>` : ''}
        ${i2 ? `<div style="margin-top:8px"><strong>Indicaciones de tratamiento actual:</strong>${renderListFromTextarea(i2)}</div>` : ''}
      </div>`;
      pages.push(`<div class="page"><div class="page-inner">
        ${pageHeaderHTML(cfg)}${patientMeta()}
        <div class="page-body">${body}</div>
        ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
      </div></div>`);
    }
  }

  return pages.join('');
}

// --- Preview & Export ---
function addPageNumbers(){
  const pages = Array.from(document.querySelectorAll('.page'));
  const total = pages.length;
  pages.forEach((p, i) => {
    const footer = p.querySelector('.page-footer');
    if(footer){
      const num = document.createElement('div');
      num.style.float = 'right';
      num.style.fontSize = '11px';
      num.style.color = '#666';
      num.textContent = `p. ${i+1} de ${total}`;
      footer.appendChild(num);
    }
  });
}

function buildPreview(){
  const titulo = getCfg('cfg.titulo','Encabezado de la institución');
  $('#brand-initial').textContent = (titulo || 'HC').trim().slice(0,2).toUpperCase();
  const html = buildPages();
  $('#printArea').innerHTML = html || '<div class="page"><div class="page-inner"><em>No se ha seleccionado contenido.</em></div></div>';
  addPageNumbers();
  $('#previewWrapper').classList.remove('hidden');
  document.getElementById('printArea').scrollIntoView({behavior:'smooth'});
}

async function waitForAssetsInPrintArea(){
  const area = document.getElementById('printArea');
  if(!area) return;
  const imgs = Array.from(area.querySelectorAll('img'));
  const imgPromises = imgs.map(img => {
    if(img.complete && img.naturalWidth > 0) return Promise.resolve();
    return new Promise(res => {
      img.addEventListener('load', () => res(), {once:true});
      img.addEventListener('error', () => res(), {once:true});
    });
  });
  const fontPromise = (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(()=>{}) : Promise.resolve();
  await Promise.all([Promise.all(imgPromises), fontPromise]);
  await new Promise(r => requestAnimationFrame(()=>requestAnimationFrame(r)));
}

function safeName(s){ return (s||'').trim().replace(/\s+/g,' ').replace(/[\\/:*?"<>|]+/g,'-'); }
function suggestFileName(){
  const nombre = safeName($('#pacienteNombre').value || 'Paciente');
  const fechaI = $('#pacienteFecha');
  const d = (fechaI && fechaI.value) ? fechaI.value : new Date().toISOString().slice(0,10);
  return `Exámenes generados - ${nombre} - ${d}`;
}

function setupActions(){
  $('#btnPreview').addEventListener('click', buildPreview);
  $('#btnPDF').addEventListener('click', async () => {
    const __old = document.title;
    document.title = suggestFileName();
    buildPreview();
    await waitForAssetsInPrintArea();
    window.print();
    setTimeout(()=>{ document.title = __old; }, 500);
  });
  $('#btnLimpiarPaciente').addEventListener('click', () => {
    ['pacienteNombre','pacienteRut','pacienteEdad'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    const df=document.getElementById('pacienteFecha'); if(df){ const t=new Date(); const mm=('0'+(t.getMonth()+1)).slice(-2); const dd=('0'+t.getDate()).slice(-2); df.value = `${t.getFullYear()}-${mm}-${dd}`; }
    document.querySelectorAll('.chk').forEach(chk => chk.checked = false);
    const imgT = document.getElementById('imgTexto'); if(imgT) imgT.value = '';
    ['especialidad','derivacionResumen','diagInterconsulta','indicInterconsulta','informeTexto','diagInforme','indicInforme'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    document.getElementById('printArea').innerHTML = '';
    document.getElementById('previewWrapper').classList.add('hidden');
    // Ocultar secciones
    document.querySelectorAll('.section-toggle').forEach(chk => { chk.checked = false; const target = document.querySelector(chk.dataset.target); if(target) target.classList.add('hidden'); });
    document.getElementById('toggleTodos').checked = false;
    window.scrollTo({top:0, behavior:'smooth'});
  });
}

window.addEventListener('DOMContentLoaded', () => {
  loadCfgIntoUI();
  setupSectionToggles();
  setupActions();
});
