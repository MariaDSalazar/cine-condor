(() => {
  'use strict';
  if (!window.DATOS || !window.Cifra || !window.STICKERS || !window.crypto || !crypto.subtle) {
    document.getElementById('app').innerHTML = '<p class="cargando">No se pudo cargar la página. Revise su conexión, use un navegador actualizado y recargue.</p>';
    return;
  }
  const D = window.DATOS, C = window.Cifra, S = window.STICKERS, app = document.getElementById('app');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = D.id + '-v1', KEYN = KEY + '-partidas', NP = D.npasos, PUNTOS = [0.5, 0.25];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norma = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = ms => new Promise(r => setTimeout(r, QUIETO ? 0 : ms));
  const IC = {
    check: '<path d="M4.5 12.5l5 5L19.5 7"/>', cruz: '<path d="M6 6l12 12M18 6L6 18"/>', flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>', guarda: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
    toque: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.5"/>', lee: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/>',
    corre: '<path d="M7 4l13 8-13 8z"/>', atras: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>', pdf: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4"/>',
    borra: '<path d="M9 5h11v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5"/>', ayuda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6M12 17h.01"/>',
    salta: '<path d="M5 6l7 6-7 6M13 6l7 6-7 6"/>', base: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  };
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="${c.includes('fill') ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
  const COLORES = ['#EAAA00', '#002C71', '#910048', '#002C38', '#CBD5E8', '#FDF3D1'];
  const PALABRAS = /\b(CREATE|ALTER|DROP|DELETE|UPDATE|INSERT|INTO|SELECT|FROM|WHERE|SET|VALUES|TABLE|AND|NOT|NULL|WITH|VIEW|SYNONYM|ON|JOIN|AS|GROUP|ORDER|BY|OPTION|CHECK|EXEC|FOR|INDEX|INCLUDE|COUNT|SUM|DESC|YEAR|MONTH|CONVERT|BETWEEN|LIKE|STATISTICS|IO|TOP)\b/g;
  const sql = t => esc(t).replace(PALABRAS, '<b>$1</b>');
  const coma = x => x.toFixed(2).replace('.', ',');
  const dos = n => String(n).padStart(2, '0');
  const hora = t => { const d = new Date(t); return `${dos(d.getHours())}:${dos(d.getMinutes())}`; };
  const fecha = t => { const d = new Date(t); return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`; };

  let E = null, RUTA = null, M = [], REPS = null, busy = false, sel = null, R = null, turno = 0, ficha = true, armado = 0, crudo = null;
  window.__jg = { ocupado: () => busy, estado: () => E, reto: () => M[E.i], listo: () => !!R };
  const sello = e => { const s = D.sal + '|' + JSON.stringify(e); let a = 0x3c6ef372, b = 0x6a09e667;
    for (let k = 0; k < s.length; k++) { const c = s.charCodeAt(k); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36) + (a >>> 0).toString(36); };
  const guardar = () => { E.f = sello({ ...E, f: undefined }); try { localStorage.setItem(KEY, JSON.stringify(E)); } catch { /* sin almacenamiento */ } };
  const X = () => E.it[E.i] || (E.it[E.i] = { n: 0, k: 0, d: 0, s: '', fo: '', w: [], pas: 0 });
  const puntos = x => (x && x.d && x.k >= 1 && x.k <= PUNTOS.length ? PUNTOS[x.k - 1] : 0);
  const nota = () => E.it.reduce((a, x) => a + puntos(x), 0);
  const digito = x => (x && x.d && x.k === 1 ? 2 : x && x.d && x.k === 2 ? 1 : 0);
  const P = () => M[E.i];
  const abrirReto = async i => C.abrir(await C.llave(D.sal, E.v, 'reto', i), RUTA.r[i]);
  const respuesta = async (i, oid) => C.abrir(await C.llave(D.sal, E.v, i, oid), RUTA.p[i][oid]);
  function traer(v) {
    return new Promise((bien, mal) => { const s = document.createElement('script'); s.src = `d/${v}.js?v=${D.ver}`; s.onload = () => bien(window.RUTA); s.onerror = () => mal(new Error('datos')); document.head.appendChild(s); });
  }
  async function cargar() { RUTA = await traer(E.v); M = []; for (let i = 0; i < NP; i++) M[i] = await abrirReto(i); }

  function toast(t) {
    let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.className = 'toast no-imp'; el.textContent = t; void el.offsetWidth; el.classList.add('ver'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('ver'), 4500);
  }
  function fiesta(n) {
    if (QUIETO) return;
    const c = document.createElement('div'); c.className = 'fiesta no-imp';
    c.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${COLORES[i % COLORES.length]};animation-delay:${(Math.random() * .5).toFixed(2)}s"></i>`).join('');
    document.body.appendChild(c); setTimeout(() => c.remove(), 2900);
  }
  function tabla(t, cls = '') {
    const mal = new Set((t.mal || []).map(([i, j]) => i + ',' + j));
    return `<div class="tabla ${cls}${t.bien ? ' bien' : ''}"><h3>${esc(t.n)}</h3><div class="desliza"><table class="evid"><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${t.f.length ? t.f.map((f, i) => `<tr>${f.map((x, j) => `<td class="${mal.has(i + ',' + j) ? 'm' : ''}${x === 'NULL' ? ' nulo' : ''}">${esc(x)}</td>`).join('')}</tr>`).join('') : `<tr><td class="nulo" colspan="${t.cols.length}">sin filas</td></tr>`}</tbody></table></div></div>`;
  }
  const consola = con => con.length ? `<div class="consola"><p class="ct">Lo que respondió SQL Server</p>${con.map(([s, o, k]) => `<div class="cl"><pre class="cs">${sql(s)}</pre><pre class="co ${k ? 'si' : 'no'}">${ic(k ? 'check' : 'cruz')}<span>${esc(o)}</span></pre></div>`).join('')}</div>` : '';
  const opsTxt = ops => ops.map(o => o[0]).join(' + ');
  function plan(p) {
    const ancho = n => Math.max(2, Math.min(100, n / p.base * 100));
    return `<div class="plan"><p class="ct">Plan de ejecución</p><div class="ops">${p.ops.map((o, k) => `${k ? '<span class="sig">→</span>' : ''}<span class="op ${/Seek/.test(o[0]) ? 'seek' : /Lookup/.test(o[0]) ? 'look' : 'scan'}">${esc(o[0])}</span>`).join('')}</div>
      <div class="barras"><p><span>Antes</span><i style="width:100%"></i><b>${p.base}</b></p><p class="${p.meta && p.lect <= p.meta ? 'ok' : ''}"><span>Ahora</span><i style="width:${ancho(p.lect)}%"></i><b>${p.lect}</b></p>
      ${p.meta ? `<p class="mt"><span>Meta</span><i style="width:${ancho(p.meta)}%"></i><b>${p.meta}</b></p>` : ''}</div></div>`;
  }

  function top() {
    const marcas = Array.from({ length: NP }, (_, k) => { const x = E.it[k]; const c = !x ? '' : x.d && x.k === 1 ? 'paso' : x.d || x.pas ? 'tarde' : ''; return `<span class="est ${c}${k === E.i ? ' on' : ''}" style="left:${(k + .5) / NP * 100}%">${k + 1}</span>`; }).join('');
    return `<header class="top no-imp"><div class="l1"><span class="marca">${esc(D.corto)}</span>
      <span class="stat" aria-label="Nota">${ic('estrella')}<b id="pts">${coma(nota())}</b><small>/${coma(D.total)}</small></span>
      <button class="ayu" id="ayuda" aria-label="Ver instrucciones del paso">${ic('ayuda')}</button></div>
      <div class="mapa" aria-hidden="true"><i style="width:${(E.i + .5) / NP * 100}%"></i>${marcas}<span class="bici" style="left:${(E.i + .5) / NP * 100}%">${window.ICONOS[D.icono]}</span></div>
      <p class="donde"><b>${esc(P().tema)}</b> · Paso ${E.i + 1} de ${NP}</p></header>`;
  }

  function inicio() {
    app.innerHTML = `<section class="pant"><div class="heroe">${S.bien}</div><h1 class="banda">${esc(D.nombre)}</h1>
      <p class="ayuda">${esc(D.intro)}</p>
      <div class="tarj como"><p>${ic('toque')}<span>Son ${NP} pasos. En cada uno elige con fichas y toca Ejecutar: verá lo que respondió SQL Server.</span></p>
      <p>${ic('estrella')}<span>Cada paso vale 0,50 si lo resuelve al primer intento y 0,25 al segundo. Si se traba, puede pasar al siguiente (vale 0).</span></p>
      <p>${ic('guarda')}<span>No hay límite de tiempo. Su avance se guarda en este dispositivo: puede cerrar y seguir después.</span></p>
      <p>${ic('pdf')}<span>Al final verá su informe sobre ${coma(D.total)}: aciertos, errores y retroalimentación de cada paso. Descárguelo en PDF y súbalo.</span></p></div>
      <form id="f" autocomplete="off"><p class="lbl" id="nomlb">Escriba su nombre y apellido</p><div id="nom" class="campo" role="textbox" aria-labelledby="nomlb" aria-multiline="false" tabindex="0" spellcheck="false" autocapitalize="words" autocorrect="off" enterkeyhint="go" inputmode="text"></div><p class="aviso" id="aviso"></p>
      <button class="btn oro" id="empezar" style="margin-top:14px">Empezar ${ic('flecha')}</button></form></section>`;
  }
  async function empezar() {
    const nom = $('#nom').textContent.replace(/\s+/g, ' ').trim().slice(0, TOPE), nn = norma(nom);
    if (nn.split(' ').length < 2 || nn.length < 5) { $('#aviso').textContent = 'Escriba su nombre y su apellido.'; return; }
    const v = crypto.getRandomValues(new Uint32Array(1))[0] % D.n;
    let par = 1; try { par = (parseInt(localStorage.getItem(KEYN) || '0', 10) || 0) + 1; localStorage.setItem(KEYN, String(par)); } catch { /* sin almacenamiento */ }
    E = { nom, nn, v, t0: Date.now(), t1: 0, i: 0, it: [], tok: [], par };
    await cargar(); guardar(); sel = null; R = null; ficha = true; pintar(); window.scrollTo(0, 0);
  }

  function fichaHTML() {
    const p = P();
    return `<details class="ficha" id="ficha"${ficha ? ' open' : ''}><summary><span class="num">${E.i + 1}</span><span>${esc(p.lab)}</span><small>${ficha ? 'Ocultar' : 'Ver instrucciones'}</small></summary>
      <div class="fic"><p><b>Lo que debe saber.</b> ${esc(p.saber)}</p><p><b>Su misión.</b> ${esc(p.mision)}</p><p><b>Cómo se resuelve.</b> ${esc(p.como)}</p></div></details>`;
  }
  function pedido() {
    const p = P();
    return `<div class="chat"><span class="av" aria-hidden="true">${esc(p.quien[0])}</span><div class="globo"><b>${esc(p.quien)} · ${esc(p.area)}</b><p>${esc(p.pide)}</p></div></div>${contexto()}`;
  }
  function contexto() {
    const p = P();
    let h = '';
    if (p.esquema) h += `<div class="esquema">${p.esquema.map(([t, cs]) => `<p><b>${esc(t)}</b> ${cs.map(c => `<span>${esc(c)}</span>`).join('')}</p>`).join('')}</div>`;
    if (p.q) h += `<pre class="cod">${sql(p.q)}</pre>`;
    if (p.base) h += `<div class="estado">${ic('base')}<p>${p.base.ops ? `Hoy: <b>${esc(opsTxt(p.base.ops))}</b>, ${p.base.lect} lecturas lógicas` : ''}${p.base.cuenta ? `. Resultado: ${esc(p.base.cuenta)} filas` : ''}${p.base.nota ? `. ${esc(p.base.nota)}` : ''}.</p></div>`;
    if (p.mensajes) h += `<div class="consola"><p class="ct">Pestaña Mensajes de SSMS</p><pre class="co si"><span>${esc(p.mensajes)}</span></pre></div>`;
    if (p.planvis) h += `<div class="plan"><p class="ct">Pestaña Plan de ejecución</p><div class="ops">${p.planvis.map((o, k) => `${k ? '<span class="sig">←</span>' : ''}<span class="op neutro">${esc(o)}</span>`).join('')}</div></div>`;
    if (p.app) h += `<pre class="cod">${sql(p.app)}</pre><p class="error-app">${ic('cruz')}<span>${esc(p.apperr)}</span></p>`;
    if (p.tabs) h += p.tabs.map(t => tabla(t)).join('');
    return h;
  }
  const fijo = () => !!(X().d || R);
  function jugada() {
    const p = P(), x = X(), dis = fijo() ? ' disabled' : '';
    if (p.mec === 'elegir') {
      return `<div class="guiones">${p.guiones.map(([o, ss]) => `<button class="gu${sel === o ? ' sel' : ''}${x.d && x.s === o ? ' bien' : x.w.includes(o) ? ' mal' : ''}" data-sel="${o}"${dis}>${ss.map(t => `<pre>${sql(t)}</pre>`).join('')}</button>`).join('')}</div>`;
    }
    const s = sel || {};
    const linea = t => esc(t).split(/(\{\w+\})/).map(q => { const m = /^\{(\w+)\}$/.exec(q); if (!m) return sql(q.replace(/&#39;/g, "'")); const h = p.huecos.find(z => z.id === m[1]), o = h.ops.find(z => z[0] === s[h.id]); const pv = o && (o.length > 2 ? o[2] : o[1]); return pv ? `<span class="hu on">${esc(pv)}</span>` : `<span class="hu">${o ? 'nada' : esc(h.lb.toLowerCase())}</span>`; }).join('');
    return `<pre class="cod arma">${p.codigo.map(linea).join('\n')}</pre>
      ${p.huecos.map(h => `<div class="hueco"><p>${esc(h.lb)}</p><div class="fichas${h.ops.some(o => o[1].length > 16) ? ' una' : ''}">${h.ops.map(([o, t]) => `<button class="fi${s[h.id] === o ? ' sel' : ''}" data-h="${h.id}" data-o="${esc(o)}" aria-pressed="${s[h.id] === o}"${dis}>${esc(t)}</button>`).join('')}</div></div>`).join('')}`;
  }
  const completo = () => { const p = P(); if (!sel) return false; return p.mec === 'elegir' ? true : p.huecos.every(h => sel[h.id] !== undefined); };
  const oidActual = () => { const p = P(); return p.mec === 'elegir' ? sel : p.huecos.map(h => sel[h.id]).join('-'); };
  function dock() {
    const x = X();
    const pasar = `<button class="btn sec chico" id="pasar">${ic('salta')}${armado && Date.now() - armado < 4000 ? 'Toque otra vez para pasar (vale 0)' : 'Pasar al siguiente paso'}</button>`;
    if (x.d) return `<div class="dock no-imp"><button class="btn oro" id="sig">${E.i + 1 >= NP ? 'Ver mi informe' : 'Siguiente paso'} ${ic('flecha')}</button></div>`;
    if (R) return `<div class="dock no-imp"><div class="dos"><button class="btn" id="otra">${ic('atras')}Intentar otra vez</button>${pasar}</div></div>`;
    return `<div class="dock no-imp"><button class="btn" id="corre"${completo() ? '' : ' disabled'}>${ic('corre', 'fill')}Ejecutar en SQL Server</button>${pasar}</div>`;
  }
  function reaccion() {
    if (!R) return '';
    const x = X(), ok = !!R.k;
    const vale = ok ? `<span class="gana">${puntos(x) ? `Suma ${coma(puntos(x))}.` : 'Resuelto: este paso ya no suma.'}</span>`
      : `<span class="gana">${x.n === 1 ? 'Si lo resuelve en el próximo intento, suma 0,25.' : 'Este paso ya no suma; puede intentar otra vez para aprender o pasar al siguiente.'}</span>`;
    return `${R.plan ? plan(R.plan) : ''}${R.qa.length ? `<div class="qa"><p class="ct">Comprobación</p>${R.qa.map(([t, k]) => `<p class="${k ? 'si' : 'no'}">${ic(k ? 'check' : 'cruz')}<span>${esc(t)}</span></p>`).join('')}</div>` : ''}
      ${R.tabs.map(t => tabla(t, 'despues')).join('')}${consola(R.con)}
      <div class="fb ${ok ? 'bien' : 'mal'}" role="status"><span class="stk">${S[R.st] || S.mal}</span><div><p class="dice"><b>${esc(R.dice)}</b></p><p>${esc(R.pq)}</p>${vale}</div></div>`;
  }
  function pintarReto() {
    const p = P();
    app.innerHTML = top() + `<section class="pant" data-reto="${p.i}">${fichaHTML()}${pedido()}<h2 class="preg">${ic('toque')}<span>${esc(p.accion)}</span></h2><div id="jug">${jugada()}</div><div id="rea">${reaccion()}</div>${dock()}</section>`;
  }
  async function animar() {
    const yo = ++turno, cosas = $$('#rea > *'), f = $('#rea .fb');
    if (cosas[0]) cosas[0].scrollIntoView({ block: 'start' });
    if (!QUIETO) {
      cosas.forEach(c => c.classList.add('oculta'));
      for (const c of cosas) { await espera(240); if (yo !== turno) return; c.classList.remove('oculta'); c.classList.add('entra'); }
    }
    if (yo !== turno) return;
    if (f) f.scrollIntoView({ block: 'nearest' });
    if (R && R.k) fiesta(40);
  }
  async function responder(oid) {
    const x = X(); if (x.d || R) return;
    const ent = await respuesta(E.i, oid);
    x.n++; if (x.n === 1) x.fo = oid;
    if (ent.k) { x.d = 1; x.k = x.n; x.s = oid; E.tok[E.i] = ent.tok; } else if (!x.w.includes(oid)) x.w.push(oid);
    R = ent; guardar(); pintarReto();
    if (!ent.k && navigator.vibrate) navigator.vibrate(40);
    animar();
  }
  async function siguiente() {
    turno++; R = null; sel = null; armado = 0; ficha = true;
    if (E.i + 1 >= NP) return finalizar();
    E.i++; guardar(); pintar(); window.scrollTo(0, 0);
  }
  async function pasar() {
    const x = X();
    if (!armado || Date.now() - armado > 4000) { armado = Date.now(); const d = $('.dock'); if (d) d.outerHTML = dock(); return; }
    x.pas = 1; guardar(); await siguiente();
  }
  function finalizar() { if (!E || E.t1) return; E.t1 = Date.now(); R = null; guardar(); fiesta(120); pintar(); window.scrollTo(0, 0); }

  const estado = x => (!x || (!x.n && !x.pas) ? ['sin', 'Sin hacer'] : x.d && x.k === 1 ? ['si', 'Primer intento'] : x.d && x.k === 2 ? ['dos', 'Segundo intento'] : x.d ? ['no', `Resuelto al intento ${x.k}`] : ['no', x.n ? 'Pasó después de fallar' : 'Pasó sin intentar']);
  async function codigo() {
    const dig = Array.from({ length: NP }, (_, i) => digito(E.it[i])).join('');
    const d = new Date(E.t0), f = `${String(d.getFullYear()).slice(2)}${dos(d.getMonth() + 1)}${dos(d.getDate())}${dos(d.getHours())}${dos(d.getMinutes())}`;
    const toks = E.it.map((x, i) => (digito(x) ? E.tok[i] : '')).filter(Boolean).join(',');
    const h = (await C.huella(D.sal, 'cod', E.nn, E.v, dig, f, toks)).slice(0, 8).toUpperCase();
    return `S${E.v + 1}-${dig}-${f}-${h}`;
  }
  async function detalle() {
    if (!REPS) REPS = (await C.abrir(await C.llave(D.sal, E.v, 'rep'), RUTA.rep)).rep;
    const out = [];
    for (let i = 0; i < NP; i++) {
      const x = E.it[i], [c, t] = estado(x), p = M[i];
      let prim = null; try { if (x && x.fo) prim = await respuesta(i, x.fo); } catch { prim = null; }
      out.push({ i, p, c, t, pts: puntos(x), bien: prim ? prim.qa.filter(q => q[1]).map(q => q[0]) : [], mal: prim ? prim.qa.filter(q => !q[1]).map(q => q[0]) : [],
        porque: prim && !prim.k ? prim.pq : '', retro: c === 'si' ? REPS[i][1] : REPS[i][0] });
    }
    return out;
  }
  async function informe() {
    const det = await detalle(), n = nota();
    let cod = ''; try { cod = await codigo(); } catch { cod = 'No se pudo generar el código'; }
    const frase = n >= D.total * .9 ? 'Excelente trabajo.' : n >= D.total * .7 ? 'Buen trabajo: revise lo que falló.' : 'Revise la retroalimentación de cada paso.';
    const lista = (cls, icono, xs) => xs.length ? `<ul class="${cls}">${xs.map(t => `<li>${ic(icono)}<span>${esc(t)}</span></li>`).join('')}</ul>` : '';
    app.innerHTML = `<section class="pant rep" id="informe"><p class="ceja">Informe · ${esc(D.nombre)}</p><h1 id="quien">${esc(E.nom)}</h1>
      <div class="total"><span class="num" id="nota">${coma(n)}</span><p>sobre ${coma(D.total)}<br>${frase}</p></div>
      <dl class="datos"><dt>Fecha</dt><dd>${fecha(E.t0)}</dd><dt>Hora de inicio</dt><dd>${hora(E.t0)}</dd><dt>Terminó</dt><dd>${fecha(E.t1)} ${hora(E.t1)}</dd>
      <dt>Variante</dt><dd>${E.v + 1} de ${D.n}</dd><dt>Partida en este dispositivo</dt><dd id="partida">${E.par}</dd></dl>
      <div class="verif">Código de verificación<code id="codigo">${esc(cod)}</code></div>
      <div class="resumen">${det.map(d => `<p class="${d.c}"><span>${d.i + 1}. ${esc(d.p.lab)}</span><b>${coma(d.pts)}</b></p>`).join('')}<p class="tot"><span>Total</span><b>${coma(n)}</b></p></div>
      ${det.map(d => `<div class="bloque ret ${d.c}"><h3>${d.i + 1}. ${esc(d.p.lab)}</h3><p class="rt"><small>${esc(d.p.tema)}</small><b>${esc(d.t)} · ${coma(d.pts)} de 0,50</b></p>
        ${d.bien.length ? `<p class="sub">Aciertos en su primer intento</p>${lista('aci', 'check', d.bien)}` : ''}
        ${d.mal.length ? `<p class="sub">Errores en su primer intento</p>${lista('err', 'cruz', d.mal)}` : ''}
        ${d.porque ? `<p class="rr"><b>Por qué:</b> ${esc(d.porque)}</p>` : ''}<p class="rr"><b>Retroalimentación:</b> ${esc(d.retro)}</p></div>`).join('')}
      <div class="botones no-imp"><button class="btn oro" id="pdf">${ic('pdf')}Descargar PDF</button><p class="pdf-nota" id="pdfnota" aria-live="polite">Suba el PDF a la tarea. Si su navegador no lo descarga, use Imprimir y «Guardar como PDF».</p>
      <button class="btn sec" id="imprimir">Imprimir</button><button class="enlace" id="nuevo">Nueva partida (requiere la clave de quien dirige la actividad)</button></div></section>`;
  }

  async function paginasPDF() {
    const det = await detalle(), cod = await codigo(), n = nota();
    const W = 1240, H = 1754, M0 = 70, ANCHO = W - 2 * M0, PIE = 120;
    const F = (p, t) => `${p} ${t}px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;
    const medidor = document.createElement('canvas').getContext('2d');
    const envolver = (t, max, f) => { medidor.font = f; const out = []; let l = ''; for (const w of t.split(' ')) { const m = l ? l + ' ' + w : w; if (medidor.measureText(m).width > max && l) { out.push(l); l = w; } else l = m; } if (l) out.push(l); return out; };
    const bloques = [];
    bloques.push({ alto: 250, dib: (x, y) => {
      x.fillStyle = '#002C38'; x.font = F(800, 40); x.textAlign = 'left'; x.fillText(E.nom, M0, y + 50);
      x.font = F(600, 23); x.fillStyle = '#2D3B45';
      x.fillText(`Fecha: ${fecha(E.t0)}   Inicio: ${hora(E.t0)}   Terminó: ${fecha(E.t1)} ${hora(E.t1)}`, M0, y + 95);
      x.fillText(`Variante ${E.v + 1} de ${D.n}   Partida ${E.par} en este dispositivo`, M0, y + 130);
      x.fillStyle = '#FDF3D1'; x.strokeStyle = '#EAAA00'; x.lineWidth = 4; x.beginPath(); x.rect(W - M0 - 270, y, 270, 150); x.fill(); x.stroke();
      x.textAlign = 'center'; x.fillStyle = '#002C71'; x.font = F(800, 72); x.fillText(coma(n), W - M0 - 135, y + 92);
      x.font = F(700, 24); x.fillStyle = '#002C38'; x.fillText(`sobre ${coma(D.total)}`, W - M0 - 135, y + 132); x.textAlign = 'left';
      x.font = F(700, 22); x.fillStyle = '#002C71'; x.fillText(`Código de verificación: ${cod}`, M0, y + 190);
    } });
    bloques.push({ alto: 40 + det.length * 34 + 20, dib: (x, y) => {
      x.font = F(800, 24); x.fillStyle = '#002C71'; x.fillText('Resumen', M0, y + 26);
      det.forEach((d, k) => { const yy = y + 66 + k * 34; x.fillStyle = k % 2 ? '#fff' : '#F2F5FA'; x.fillRect(M0, yy - 24, ANCHO, 34);
        x.fillStyle = '#2D3B45'; x.font = F(600, 21); x.fillText(`${d.i + 1}. ${d.p.lab} · ${d.t}`, M0 + 12, yy); x.textAlign = 'right'; x.font = F(800, 21); x.fillText(coma(d.pts), W - M0 - 12, yy); x.textAlign = 'left'; });
    } });
    for (const d of det) {
      const lineas = [];
      const add = (t, f, col, sang = 0) => envolver(t, ANCHO - 30 - sang, f).forEach(l => lineas.push({ t: l, f, col, sang }));
      add(`${d.i + 1}. ${d.p.lab}  ·  ${d.t}  ·  ${coma(d.pts)} de 0,50`, F(800, 23), d.c === 'si' ? '#002C71' : d.c === 'dos' ? '#8A6A00' : '#910048');
      if (d.bien.length) { add('Aciertos en su primer intento', F(800, 20), '#002C71'); d.bien.forEach(t => add('✓ ' + t, F(500, 20), '#2D3B45', 16)); }
      if (d.mal.length) { add('Errores en su primer intento', F(800, 20), '#910048'); d.mal.forEach(t => add('✗ ' + t, F(500, 20), '#2D3B45', 16)); }
      if (d.porque) add('Por qué: ' + d.porque, F(500, 20), '#2D3B45');
      add('Retroalimentación: ' + d.retro, F(600, 20), '#002C38');
      bloques.push({ alto: 20 + lineas.length * 28 + 16, dib: (x, y) => { x.fillStyle = '#CBD5E8'; x.fillRect(M0, y + 4, ANCHO, 2); lineas.forEach((l, k) => { x.font = l.f; x.fillStyle = l.col; x.fillText(l.t, M0 + 10 + l.sang, y + 34 + k * 28); }); } });
    }
    const paginas = [];
    let c = null, x = null, y = 0;
    const nueva = () => {
      c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#002C71'; x.fillRect(0, 0, W, 110); x.fillStyle = '#EAAA00'; x.fillRect(0, 110, W, 8);
      x.fillStyle = '#fff'; x.font = F(800, 38); x.textAlign = 'left'; x.fillText(D.corto, M0, 70); x.font = F(600, 22); x.textAlign = 'right'; x.fillText('Informe', W - M0, 70); x.textAlign = 'left';
      paginas.push(c); y = 150;
    };
    nueva();
    for (const b of bloques) { if (y + b.alto > H - PIE) nueva(); b.dib(x, y); y += b.alto; }
    paginas.forEach((p, k) => { const g = p.getContext('2d'); g.fillStyle = '#CBD5E8'; g.fillRect(M0, H - 90, ANCHO, 2); g.font = F(600, 20); g.fillStyle = '#2D3B45'; g.textAlign = 'left'; g.fillText(`${E.nom} · ${cod}`, M0, H - 52); g.textAlign = 'right'; g.fillText(`Página ${k + 1} de ${paginas.length}`, W - M0, H - 52); });
    return paginas;
  }
  function armarPDF(imgs) {
    const te = new TextEncoder(), partes = [], offs = [];
    let largo = 0;
    const add = s => { const b = typeof s === 'string' ? te.encode(s) : s; partes.push(b); largo += b.length; };
    const obj = (n, cuerpo) => { offs[n] = largo; add(`${n} 0 obj\n${cuerpo}\nendobj\n`); };
    const N = imgs.length, kids = imgs.map((_, k) => `${3 + 3 * k} 0 R`).join(' ');
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${N} >>`);
    imgs.forEach(({ jpg, w, h }, k) => {
      const pg = 3 + 3 * k, im = pg + 1, ct = pg + 2, dib = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
      obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
      offs[im] = largo; add(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add('\nendstream\nendobj\n');
      obj(ct, `<< /Length ${dib.length} >>\nstream\n${dib}\nendstream`);
    });
    const info = 3 + 3 * N, total = info + 1;
    obj(info, '<< /Title (Informe) /Producer (Simulador) >>');
    const xref = largo;
    add(`xref\n0 ${total}\n0000000000 65535 f \n` + offs.slice(1, total).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join(''));
    add(`trailer\n<< /Size ${total} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(partes, { type: 'application/pdf' });
  }
  async function pdfBlob() {
    const pags = await paginasPDF();
    return armarPDF(pags.map(c => ({ jpg: Uint8Array.from(atob(c.toDataURL('image/jpeg', .88).split(',')[1]), ch => ch.charCodeAt(0)), w: c.width, h: c.height })));
  }
  window.__jg.pdf = async () => { const b = new Uint8Array(await (await pdfBlob()).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const archivoPDF = () => `${D.nombre}-${E.nom}`.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9-]+/g, '-') + '.pdf';

  function revisar() {
    app.innerHTML = `<section class="pant"><h1 class="banda">Revisión</h1><p class="ayuda">Compruebe que un informe no fue alterado.</p>
      <form id="f" autocomplete="off"><label for="cl">Clave de revisión</label><input id="cl" type="password" required><p class="lbl" id="nolb" style="margin-top:12px">Nombre, como aparece en el informe</p><div id="no" class="campo" role="textbox" aria-labelledby="nolb" aria-multiline="false" tabindex="0" spellcheck="false" autocapitalize="words" autocorrect="off" inputmode="text"></div>
      <label for="li" style="margin-top:12px">Código de verificación</label><input id="li" type="text" required autocapitalize="characters"><button class="btn" id="ver" style="margin-top:14px">Revisar</button></form><div id="res"></div></section>`;
  }
  const abrirRev = async clave => C.abrir(await C.llaveClave(clave.trim(), D.sal), D.rev);
  async function verificar() {
    const r = $('#res'), nn = norma($('#no').textContent), m = $('#li').value.trim().toUpperCase().match(new RegExp(`^S(\\d)-([012]{${NP}})-(\\d{10})-([0-9A-F]{8})$`));
    const dice = (c, t) => { r.className = 'res ' + c; r.textContent = t; };
    if (!m) return dice('mal', 'El código no tiene el formato del informe.');
    let K; try { K = await abrirRev($('#cl').value); } catch { return dice('mal', 'Clave de revisión incorrecta.'); }
    const v = +m[1] - 1, dig = m[2];
    if (!(v >= 0 && v < D.n)) return dice('mal', 'No coincide: el informe fue alterado, o el nombre o el código están mal copiados.');
    const toks = [...dig].map((g, i) => (g !== '0' ? K.tok[v][i] : '')).filter(Boolean).join(',');
    const h = (await C.huella(D.sal, 'cod', nn, v, dig, m[3], toks)).slice(0, 8).toUpperCase();
    if (h !== m[4]) return dice('mal', 'No coincide: el informe fue alterado, o el nombre o el código están mal copiados.');
    const pts = [...dig].reduce((a, g) => a + (g === '2' ? .5 : g === '1' ? .25 : 0), 0), f = m[3];
    r.className = 'res bien';
    r.innerHTML = `${ic('check')} Auténtico. Variante ${v + 1}, nota ${coma(pts)} sobre ${coma(D.total)}. Inicio ${f.slice(4, 6)}/${f.slice(2, 4)}/20${f.slice(0, 2)} ${f.slice(6, 8)}:${f.slice(8, 10)}.<br>${K.lab.map((l, i) => `${i + 1}. ${esc(l)}: ${dig[i] === '2' ? '0,50' : dig[i] === '1' ? '0,25' : '0'}`).join('<br>')}`;
  }
  function alterada() {
    app.innerHTML = `<section class="pant"><div class="heroe">${S.choque}</div><h1 class="banda">Partida alterada</h1>
      <p class="ayuda">El avance guardado en este dispositivo se modificó fuera de la página, así que la partida quedó bloqueada. Muestre esta pantalla a quien dirige la actividad.</p>
      <form id="f" autocomplete="off"><label for="cl">Clave para habilitar una partida nueva</label><input id="cl" type="password" required><button class="btn" id="hab" style="margin-top:14px">Habilitar</button></form><div id="res"></div></section>`;
  }
  async function habilitar() {
    try { await abrirRev($('#cl').value); } catch { const r = $('#res'); r.className = 'res mal'; r.textContent = 'Clave incorrecta.'; return; }
    try { localStorage.removeItem(KEY); } catch { /* nada */ }
    E = null; crudo = null; R = null; sel = null; REPS = null; history.replaceState(null, '', location.pathname); pintar();
  }

  const repinta = () => { $('#jug').innerHTML = jugada(); const d = $('.dock'); if (d) d.outerHTML = dock(); };
  app.addEventListener('toggle', ev => { if (ev.target.id === 'ficha') { ficha = ev.target.open; const s = $('#ficha summary small'); if (s) s.textContent = ficha ? 'Ocultar' : 'Ver instrucciones'; } }, true);
  app.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('button'); if (!b || busy || b.disabled || b.id === 'empezar' || b.id === 'ver' || b.id === 'hab') return;
    if (b.id === 'ayuda') { const f = $('#ficha'); if (f) { f.open = true; f.scrollIntoView({ block: 'start' }); } return; }
    if (b.dataset.h !== undefined) { sel = { ...(sel || {}), [b.dataset.h]: b.dataset.o }; return repinta(); }
    if (b.dataset.sel) { sel = b.dataset.sel; return repinta(); }
    if (b.id === 'imprimir') return window.print();
    if (b.id === 'nuevo') { location.hash = 'habilitar'; return; }
    busy = true;
    try {
      if (b.id === 'corre' && completo()) await responder(oidActual());
      else if (b.id === 'otra') { turno++; R = null; pintarReto(); const j = $('#jug'); if (j) j.scrollIntoView({ block: 'center' }); }
      else if (b.id === 'sig') await siguiente();
      else if (b.id === 'pasar') await pasar();
      else if (b.id === 'pdf') {
        b.disabled = true;
        try {
          const url = URL.createObjectURL(await pdfBlob()), a = document.createElement('a');
          a.href = url; a.download = archivoPDF(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
          $('#pdfnota').textContent = 'PDF listo: ' + archivoPDF();
        } catch { $('#pdfnota').textContent = 'No se pudo crear el PDF en este navegador: use Imprimir y «Guardar como PDF».'; } finally { b.disabled = false; }
      }
    } catch (e) { console.error(e); toast('Algo no cargó bien. Recargue la página: su avance está guardado.'); } finally { busy = false; }
  });
  app.addEventListener('submit', async ev => {
    ev.preventDefault(); if (busy) return; busy = true;
    try { if ($('#nom')) await empezar(); else if ($('#li')) await verificar(); else if ($('#hab')) await habilitar(); } catch (e) { console.error(e); toast('No se pudo continuar. Revise su conexión y pruebe otra vez.'); } finally { busy = false; }
  });
  const TOPE = 60;
  const campo = n => { const e = n && n.nodeType === 3 ? n.parentElement : n; return e && e.closest ? e.closest('.campo') : null; };
  const elegido = c => { const s = getSelection(); return s.rangeCount && c.contains(s.getRangeAt(0).commonAncestorContainer) ? s.toString().length : 0; };
  const alFinal = c => { const r = document.createRange(); r.selectNodeContents(c); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  const enviar = c => { const f = c.closest('form'); if (f) f.requestSubmit(); };
  new MutationObserver(() => $$('.campo:not([contenteditable])').forEach(c => { try { c.contentEditable = 'plaintext-only'; } catch { /* sin modo de texto plano */ } if (!c.isContentEditable) c.contentEditable = 'true'; }))
    .observe(app, { childList: true, subtree: true });
  app.addEventListener('beforeinput', ev => {
    const c = campo(ev.target); if (!c) return;
    if (/^insert(Paragraph|LineBreak)$/.test(ev.inputType)) { ev.preventDefault(); enviar(c); return; }
    if (ev.inputType !== 'insertText' || !ev.data) return;
    const cabe = TOPE - (c.textContent.length - elegido(c));
    if (ev.data.length <= cabe) return;
    ev.preventDefault();
    const parte = ev.data.replace(/\s+/g, ' ').slice(0, Math.max(0, cabe));
    if (parte) queueMicrotask(() => document.execCommand('insertText', false, parte));
  });
  app.addEventListener('keydown', ev => { const c = campo(ev.target); if (c && ev.key === 'Enter') { ev.preventDefault(); enviar(c); } });
  app.addEventListener('paste', ev => {
    const c = campo(ev.target); if (!c) return; ev.preventDefault();
    const parte = (ev.clipboardData.getData('text/plain') || '').replace(/\s+/g, ' ').slice(0, Math.max(0, TOPE - c.textContent.length + elegido(c)));
    if (parte) document.execCommand('insertText', false, parte);
  });
  app.addEventListener('drop', ev => { if (campo(ev.target)) ev.preventDefault(); });
  app.addEventListener('click', ev => { const l = ev.target.closest && ev.target.closest('.lbl'); if (l) { const c = l.nextElementSibling; if (c && c.classList.contains('campo')) { c.focus(); alFinal(c); } } });
  window.addEventListener('hashchange', () => { if (!busy) pintar(); });

  function pintar() {
    if (location.hash === '#revisar') return revisar();
    if (crudo || location.hash === '#habilitar') return alterada();
    if (!E) return inicio();
    if (E.t1) return informe().catch(e => { console.error(e); toast('No se pudo abrir el informe. Recargue la página.'); });
    pintarReto();
  }
  (async () => {
    try {
      try { E = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { E = null; }
      if (E && (!Array.isArray(E.it) || !Array.isArray(E.tok) || typeof E.v !== 'number' || typeof E.t0 !== 'number')) { crudo = E; E = null; }
      if (E && E.f !== sello({ ...E, f: undefined })) { crudo = E; E = null; }
      if (E && location.hash !== '#revisar') {
        await cargar();
        const x = E.it[E.i]; if (!E.t1 && x && x.d) R = await respuesta(E.i, x.s);
      }
      pintar();
      if (E && !E.t1 && location.hash !== '#revisar' && (E.i || E.it.length)) toast('Retomamos donde quedó.');
    } catch (e) { console.error(e); app.innerHTML = '<p class="cargando">No se pudo abrir la página. Recargue.</p>'; }
  })();
})();
