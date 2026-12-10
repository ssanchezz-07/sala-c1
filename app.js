/* Sala de Estudio C1 — app de una sola página, sin dependencias salvo ts-fsrs.
   Contenido: data/contenido.json (lo genera tools/extraer.py desde los PDF de Pablo). */
'use strict';

// ------------------------------------------------------------------ utilidades
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 1.115 y 10,2: punto de miles también con cuatro cifras, como en los informes de Pablo.
const fmt = (n, d = 0) => { const [e, f] = Math.abs(Number(n)).toFixed(d).split('.'); return (Number(n) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (f ? ',' + f : ''); };
const pct = (a, b, d = 0) => (b ? fmt((100 * a) / b, d) + ' %' : '—');
const sinTildes = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const hoy = () => new Date().toLocaleDateString('sv-SE');
const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETRAS = 'abcd';

const ICONOS = {
  inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  preparador: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  temas: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  practicar: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  repaso: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  supuesto: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 12h6M10 16h6"/>',
  simulacro: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9.5 2h5"/>',
  plan: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  chuletario: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  leyes: '<path d="M12 3.5v17M7.5 20.5h9M4.5 7h15"/><path d="M4.5 7 2 13a2.5 2.5 0 0 0 5 0L4.5 7M19.5 7 17 13a2.5 2.5 0 0 0 5 0l-2.5-6"/>',
  analisis: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  vigia: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  cambios: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M12 10v6"/>',
  foco: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  mas: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
};
const icono = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;

function aviso(txt) {
  const el = $('#aviso'); el.textContent = txt; el.classList.add('ver');
  clearTimeout(aviso.t); aviso.t = setTimeout(() => el.classList.remove('ver'), 2200);
}

// ------------------------------------------------------------------ datos
let D = null;            // contenido.json
let Q = {};              // preguntas por id
let T = {};              // temas por id
let PT = {};             // ids de preguntas por tema
const CONV = {};         // convocatorias por id
const PARTE = { T: 'Primera parte', S1: 'Supuesto I', S2: 'Supuesto II' };
const convNombre = (cid) => { const c = CONV[cid]; return c ? (c.nombre || `${c.anio} ${c.tipo === 'Ordinaria' ? 'ordinaria' : 'extraordinaria'}`) : cid; };
// Temario de Daniel Rodríguez (data/temario.json, aparte porque pesa 2 MB) y su simulacro de 2026, que NO es oficial:
// sus preguntas no entran en estadísticas, preparador ni repaso.
let TD = null, _cargandoTD = null;
function cargarTemario() {
  if (TD) return Promise.resolve(TD);
  if (!_cargandoTD) _cargandoTD = (NUBE.publicada() ? NUBE.leerDatos('temario') : fetch('data/temario.json').then((r) => r.json())).then((t) => {
    TD = t;
    const sim = t.simulacro;
    if (sim) {
      CONV[sim.id] = { id: sim.id, anio: 2026, tipo: 'Academia', nombre: 'Daniel Rodríguez 2026 (no oficial)' };
      D.supuestos[sim.id] = sim.supuestos;
      sim.preguntas.forEach((q) => (Q[q.id] = aplicarHoy(Object.assign({}, q, { conv: sim.id, tema: null, academia: true, anulada: false, tipos: [] }))));
    }
    return t;
  }).catch(() => null);
  return _cargandoTD;
}
// Respuesta de hoy (exp.hoy): la ley cambió después del examen, la plantilla estaba mal o valen dos opciones.
// Se corrige con la de hoy y la oficial queda en okOficial; si hoy no vale ninguna, la pregunta no puntúa (desfasada).
// Regla de Pablo (30-11): la respuesta correcta es SIEMPRE la de la plantilla oficial. «hoy» solo informa
// de un cambio de ley posterior al examen; no cambia la corrección.
function aplicarHoy(q) {
  return q;
}
// Enunciado con el formato que el examen da por visto (cursiva, espaciado, superíndices), transcrito en extraer.py (FORMATO).
function enunHTML(q) {
  let h = esc(q.enun);
  for (const [t, html] of q.formato || []) h = h.replace(esc(t), html);
  return h;
}
const esBuena = (q, i) => (q.validas ? q.validas.includes(i) : i === q.ok);
const noCuenta = (q) => q.anulada || q.desfasada;
const corregible = (q) => q.ok !== null && !noCuenta(q);

// ------------------------------------------------------------------ progreso
const CLAVE = 'c1.estado.v1';
const ESTADO_VACIO = () => ({ v: 1, intentos: {}, fsrs: {}, vueltas: {}, sims: [], dias: {}, ajustes: { horas: 20, tema: 'sistema', fecha: '', retencion: 0.9 } });
let E = cargarEstado();
function cargarEstado() {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE));
    if (e && e.v === 1) return Object.assign(ESTADO_VACIO(), e, { ajustes: Object.assign(ESTADO_VACIO().ajustes, e.ajustes || {}) });
  } catch (_) { /* estado dañado: se empieza de cero */ }
  return ESTADO_VACIO();
}
function guardar(sincronizar = true) {
  try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (_) { aviso('No se pudo guardar el progreso en este aparato'); }
  if (sincronizar) programarSync();
}
// Sincronización cifrada PC ⇄ móvil (nube.js): al abrir, unos segundos después de guardar y al salir de la app.
let _syncTemp = null;
function programarSync() { clearTimeout(_syncTemp); _syncTemp = setTimeout(sincronizarAhora, 15000); }
function sincronizarAhora(avisar = false) {
  if (typeof NUBE === 'undefined' || !NUBE.syncActiva()) return Promise.resolve();
  return NUBE.sincronizar(() => E, (otro) => { fusionar(otro); planificador = null; }).then((res) => {
    if (res === 'bajado') {
      guardar(false);
      if (!['test', 'simulacro', 'supuesto'].includes(ruta().vista)) { pintar.mantenerScroll = true; pintar(); }
    }
    if (avisar) aviso(res === 'bajado' ? 'Progreso del otro aparato recibido' : 'Sincronizado');
    if (ruta().vista === 'mas' || ruta().vista === 'ajustes') { const n = document.getElementById('nube'); if (n) pintarNube(n); }
  }).catch(() => { if (avisar) aviso('No se pudo sincronizar: prueba con conexión'); });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(_syncTemp); sincronizarAhora(); } });

let planificador = null;
function sched() {
  if (!planificador) planificador = FSRS.fsrs({ request_retention: E.ajustes.retencion || 0.9, enable_fuzz: true });
  return planificador;
}
function tarjeta(id) {
  const c = E.fsrs[id];
  if (!c) return null;
  return Object.assign({}, c, { due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });
}
function calificar(id, rating, cuando = new Date()) {
  const previa = tarjeta(id) || FSRS.createEmptyCard(cuando);
  const { card } = sched().next(previa, cuando, rating);
  E.fsrs[id] = Object.assign({}, card, { due: card.due.toISOString(), last_review: card.last_review ? new Date(card.last_review).toISOString() : null });
}
function registrar(id, elegida, modo, dude = false) {
  const q = Q[id];
  if (!q || !corregible(q)) return null;
  const ok = esBuena(q, elegida);
  (E.intentos[id] = E.intentos[id] || []).push([Date.now(), elegida, ok ? 1 : 0, modo]);
  if (E.intentos[id].length > 30) E.intentos[id].splice(0, E.intentos[id].length - 30);
  const R = FSRS.Rating;
  calificar(id, !ok ? R.Again : dude ? R.Hard : R.Good);
  const d = hoy(); E.dias[d] = (E.dias[d] || 0) + 1;
  if (!E.inicio) E.inicio = Date.now();
  // foto diaria de lo que dominas, para que el preparador vea tu evolución
  (E.hist = E.hist || {})[d] = Math.round(diagnostico(true).domExamen * 1000) / 1000;
  guardar();
  return ok;
}
const ultimo = (id) => { const a = E.intentos[id]; return a && a.length ? a[a.length - 1] : null; };
function pendientes(hasta = new Date()) {
  return Object.keys(E.fsrs).filter((id) => Q[id] && corregible(Q[id]) && new Date(E.fsrs[id].due) <= hasta);
}
function estadoTema(tid) {
  const ids = (PT[tid] || []).filter((id) => corregible(Q[id]));
  let vistas = 0, bien = 0, mal = 0;
  for (const id of ids) { const u = ultimo(id); if (u) { vistas++; u[2] ? bien++ : mal++; } }
  return { total: ids.length, vistas, bien, mal };
}
// Dominio del examen: suma, tema a tema, del peso del tema por la parte de sus preguntas acertadas la última vez.
function dominioExamen() {
  let s = 0; const N = D.preguntas.length;
  for (const t of D.temas) { const e = estadoTema(t.id); if (e.total) s += ((PT[t.id] || []).length / N) * (e.bien / e.total); }
  return s;
}
function racha() {
  let n = 0; const d = new Date();
  if (!E.dias[hoy()]) d.setDate(d.getDate() - 1);
  while (E.dias[d.toLocaleDateString('sv-SE')]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const rankingNum = (t) => parseInt(String(t.guia_datos.ranking || '99'), 10) || 99;
function ordenPlan() {
  return D.temas.slice().sort((a, b) => (a.fase || 99) - (b.fase || 99) || a.prioridad - b.prioridad || rankingNum(a) - rankingNum(b));
}
function siguienteTema() {
  const orden = ordenPlan();
  return orden.find((t) => !(E.vueltas[t.id] || {}).v1) || orden.find((t) => !(E.vueltas[t.id] || {}).v2) || null;
}

// ================================================================== PREPARADOR
// El «cerebro»: cruza tu progreso con el análisis de exámenes (peso real de cada tema, prioridades,
// fases y las cinco reglas del informe). No inventa nada: cada consejo dice de dónde sale.
const NEXAMEN = 110; // preguntas que puntúan desde 2019: 70 de test + 20 + 20 de supuestos
const ETQ_TIPO = { plazo: 'plazos', cifra: 'cifras y cuantías', 'mayoría': 'mayorías', 'órgano': 'órganos competentes', 'ofimática': 'ofimática' };
const FASES = {
  1: ['Primera vuelta', 'Ver todo el temario una vez, con esquemas propios. Prioridad 1 y 2 a fondo; prioridad 3, lectura.'],
  2: ['Segunda vuelta + test', 'Repaso con los dosieres de preguntas reales tema a tema. Cuaderno de fallos.'],
  3: ['Simulacros', 'Convocatorias completas cronometradas. Analizar cada fallo.'],
  4: ['Repaso final', 'Solo tablas, cifras, plazos y cuaderno de fallos. Nada nuevo.'],
};
// Reparto de la semana tipo del «Plan de estudio» (20 h): tema nuevo 8, preguntas del tema 3, repaso 4, informática 3, simulacro 2.
const SEMANA_TIPO = { tema: 11 / 20, repaso: 4 / 20, ofimatica: 3 / 20, simulacro: 2 / 20 };

function retencion(id, ahora) {
  const c = tarjeta(id); if (!c) return 0;
  try { const r = sched().get_retrievability(c, ahora, false); return Number.isFinite(r) ? r : 0; } catch (_) { return 0; }
}
// Lo que recuerdas hoy de una pregunta: la probabilidad FSRS de acordarte, y 0 si la última vez la fallaste.
function recuerdo(id, ahora) { const u = ultimo(id); return u && u[2] ? retencion(id, ahora) : 0; }

function analizarTema(t, ahora) {
  const ids = (PT[t.id] || []).filter((id) => corregible(Q[id]));
  let suma = 0, vistas = 0, bien = 0; const flojas = [], resist = [];
  for (const id of ids) {
    const u = ultimo(id);
    if (!u) continue;
    vistas++; if (u[2]) bien++; else flojas.push(id);
    suma += recuerdo(id, ahora);
    if (!u[2] && E.intentos[id].filter((x) => !x[2]).length >= 2) resist.push(id);
  }
  const dom = ids.length ? suma / ids.length : 0;
  const peso = (PT[t.id] || []).length / D.preguntas.length;
  const acierto = vistas ? bien / vistas : null;
  const cobertura = ids.length ? vistas / ids.length : 0;
  const estado = !vistas ? 'nuevo' : vistas >= 5 && acierto < 0.6 ? 'flojo' : dom >= 0.8 && cobertura >= 0.8 ? 'dominado' : 'en marcha';
  return { t, ids, peso, dom, vistas, bien, acierto, cobertura, estado, enJuego: peso * NEXAMEN * (1 - dom), flojas, resist };
}
function faseActual() {
  const fecha = E.ajustes.fecha ? new Date(E.ajustes.fecha + 'T00:00:00') : null;
  if (fecha && E.inicio && fecha > new Date(E.inicio)) {
    const f = (Date.now() - E.inicio) / (fecha - E.inicio);
    return f < 0.5 ? 1 : f < 0.8 ? 2 : f < 0.95 ? 3 : 4;
  }
  const p12 = D.temas.filter((t) => t.prioridad <= 2);
  return !p12.every((t) => (E.vueltas[t.id] || {}).v1) ? 1 : !p12.every((t) => (E.vueltas[t.id] || {}).v2) ? 2 : 3;
}
function intentosDesde(dias) {
  const lim = Date.now() - dias * 864e5, out = [];
  for (const [id, a] of Object.entries(E.intentos)) if (Q[id]) for (const x of a) if (x[0] >= lim) out.push([id, x]);
  return out;
}
const tasa = (arr) => (arr.length ? arr.filter(([, x]) => x[2]).length / arr.length : null);

let _diag = null, _diagClave = '';
function diagnostico(forzar = false) {
  const nInt = Object.values(E.intentos).reduce((s, a) => s + a.length, 0);
  const clave = [nInt, E.sims.length, Math.floor(Date.now() / 60000), E.ajustes.fecha, E.ajustes.horas, E.ajustes.dias, JSON.stringify(E.vueltas), JSON.stringify((E.hechos || {})[hoy()] || [])].join('|');
  if (!forzar && _diag && clave === _diagClave) return _diag;
  const ahora = new Date();
  const temas = D.temas.map((t) => analizarTema(t, ahora));
  const domExamen = temas.reduce((s, x) => s + x.peso * x.dom, 0);
  const vistos = temas.reduce((s, x) => s + x.vistas, 0);
  const r30 = intentosDesde(30), r14 = intentosDesde(14);
  const global30 = tasa(r30);
  const porTipo = {};
  for (const tipo of Object.keys(ETQ_TIPO)) { const sub = r30.filter(([id]) => (Q[id].tipos || []).includes(tipo)); porTipo[tipo] = { n: sub.length, acierto: tasa(sub) }; }
  const test = r30.filter(([id]) => Q[id].parte === 'T'), sup = r30.filter(([id]) => Q[id].parte !== 'T');
  const cuotaVI = r14.length ? r14.filter(([id]) => Q[id].tema.startsWith('VI.')).length / r14.length : null;
  const cuotaP3 = r14.length ? r14.filter(([id]) => T[Q[id].tema].prioridad === 3).length / r14.length : null;
  const repetidas = D.preguntas.filter((q) => q.repetida && corregible(q)).map((q) => q.id);
  const repDominadas = repetidas.filter((id) => { const u = ultimo(id); return u && u[2]; }).length;
  const resistentes = temas.flatMap((x) => x.resist);
  const refuerzo = temas.filter((x) => x.vistas && (x.estado === 'flojo' || x.dom < 0.6)).sort((a, b) => b.enJuego - a.enJuego);
  const sims = E.sims.slice().sort((a, b) => a.ts - b.ts);
  const ultSim = sims[sims.length - 1] || null;
  const hist = Object.entries(E.hist || {}).sort();
  const hace7 = (() => { const lim = new Date(); lim.setDate(lim.getDate() - 7); const k = lim.toLocaleDateString('sv-SE'); const prev = hist.filter(([d]) => d <= k); return prev.length ? prev[prev.length - 1][1] : null; })();
  const d = {
    temas, domExamen, previstas: domExamen * NEXAMEN, vistos, global30, porTipo, test: { n: test.length, acierto: tasa(test) }, sup: { n: sup.length, acierto: tasa(sup) },
    cuotaVI, cuotaP3, n14: r14.length, repetidas, repDominadas, resistentes, refuerzo, siguiente: siguienteTema(), fase: faseActual(), sims, ultSim, hist, hace7, pend: pendientes().length,
  };
  d.consejos = consejos(d);
  _diag = d; _diagClave = clave;
  return d;
}

// Consejos del preparador, de más a menos urgente. nivel 1 = haz esto hoy; 2 = conviene; 3 = para saber.
function consejos(d) {
  const c = [];
  const pc = (x) => fmt(100 * x) + ' %';
  if (d.pend >= 20) c.push({ nivel: 1, titulo: `Se te están olvidando ${d.pend} preguntas`, texto: 'Repásalas antes que nada: es lo que más rinde por minuto, porque ya las estudiaste y están justo a punto de irse.', fuente: 'Repetición espaciada (FSRS)', accion: ['Repasar', '#/test/plan/repaso'] });
  else if (d.pend) c.push({ nivel: 2, titulo: `${d.pend} ${d.pend === 1 ? 'pregunta' : 'preguntas'} para repasar hoy`, texto: 'Pocas y rápidas: quítatelas al empezar.', fuente: 'Repetición espaciada (FSRS)', accion: ['Repasar', '#/test/plan/repaso'] });
  const top = d.refuerzo[0];
  if (top) c.push({ nivel: 1, titulo: `Refuerza ${top.t.id}: ${top.t.titulo}`, texto: `Aciertas el ${pc(top.acierto)} y vale el ${fmt(100 * top.peso, 1)} % del examen: te juegas unas ${fmt(top.enJuego)} preguntas. ${top.t.prioridad === 1 ? 'Es de prioridad 1: aquí se decide el examen.' : ''}`, fuente: 'Tu progreso × peso del tema en 2018-2025', accion: ['Reforzar', '#/test/plan/refuerzo'] });
  if (d.n14 >= 30 && d.cuotaVI !== null && d.cuotaVI < 0.1)
    c.push({ nivel: 1, titulo: 'No abandones informática', texto: `Es el 20,4 % del examen y en dos semanas solo le has dedicado el ${pc(d.cuotaVI)} de tus respuestas. Se domina practicando con el ordenador delante y sus preguntas se repiten.`, fuente: 'Análisis de exámenes · regla 3', accion: ['Practicar ofimática', '#/test/plan/ofimatica'] });
  for (const [tipo, x] of Object.entries(d.porTipo)) {
    if (tipo === 'ofimática' || x.n < 15 || x.acierto === null || d.global30 === null) continue;
    if (x.acierto < d.global30 - 0.1)
      c.push({ nivel: 2, titulo: `Fallas más en ${ETQ_TIPO[tipo]}`, texto: `Aciertas el ${pc(x.acierto)} de las preguntas de ${ETQ_TIPO[tipo]}, frente al ${pc(d.global30)} del resto. Ahí pone el tribunal las trampas: repásalas en el chuletario y practícalas aparte.`, fuente: 'Análisis de exámenes · regla 4', accion: [`Practicar ${ETQ_TIPO[tipo]}`, `#/test/plan/tipo-${tipo}`] });
  }
  if (d.sup.n >= 15 && d.test.n >= 15 && d.sup.acierto < d.test.acierto - 0.1)
    c.push({ nivel: 2, titulo: 'Los supuestos te cuestan más que el test', texto: `En supuestos aciertas el ${pc(d.sup.acierto)} y en el test el ${pc(d.test.acierto)}. Los supuestos son el 36 % del examen y se juegan en procedimiento, contratos, personal y gasto. Lee primero todas las preguntas del supuesto y luego el caso.`, fuente: 'Análisis de exámenes · apartado 8', accion: ['Hacer un supuesto completo', '#/supuesto'] });
  else if (d.vistos >= 60 && d.sup.n === 0)
    c.push({ nivel: 2, titulo: 'Prueba los supuestos prácticos', texto: 'Aún no has hecho ninguna pregunta de supuesto, y son el 36 % del examen.', fuente: 'Análisis de exámenes · apartado 2', accion: ['Hacer un supuesto completo', '#/supuesto'] });
  if (d.n14 >= 40 && d.cuotaP3 > 0.4) {
    const p1 = d.temas.filter((x) => x.t.prioridad === 1); const dom1 = p1.reduce((s, x) => s + x.dom, 0) / p1.length;
    if (dom1 < 0.5) c.push({ nivel: 2, titulo: 'Estás dedicando mucho a la prioridad 3', texto: `El ${pc(d.cuotaP3)} de tus respuestas de estas dos semanas son de temas de prioridad 3 (el 22 % del examen), y los 10 de prioridad 1 (la mitad del examen) solo los dominas al ${pc(dom1)}.`, fuente: 'Plan de estudio', accion: ['Ver el plan', '#/plan'] });
  }
  if (d.resistentes.length >= 3) c.push({ nivel: 2, titulo: `${d.resistentes.length} preguntas se te resisten`, texto: 'Las has fallado dos veces o más y la última también. Hazlas con la guía del tema al lado: debajo de cada fallo te digo dónde lo explica.', fuente: 'Tu progreso', accion: ['Atacarlas', '#/test/plan/resistentes'] });
  const repPend = d.repetidas.length - d.repDominadas;
  if (d.vistos >= 40 && repPend > 0) c.push({ nivel: 2, titulo: `El tribunal repite: te quedan ${repPend} de ${d.repetidas.length}`, texto: 'Son preguntas que han salido casi idénticas en dos o más convocatorias. Puntos regalados si las llevas trabajadas.', fuente: 'Análisis de exámenes · regla 5', accion: ['Hacerlas', '#/test/plan/repetidas'] });
  const diasSim = d.ultSim ? (Date.now() - d.ultSim.ts) / 864e5 : null;
  if ((d.fase >= 2 || d.vistos >= 300) && (diasSim === null || diasSim > 14))
    c.push({ nivel: d.fase >= 3 ? 1 : 2, titulo: diasSim === null ? 'Toca tu primer simulacro' : `Hace ${Math.floor(diasSim)} días de tu último simulacro`, texto: 'Vale más una convocatoria hecha con cronómetro y corregida a fondo que tres lecturas del tema.', fuente: 'Análisis de exámenes · regla 2', accion: ['Simulacro', '#/simulacro'] });
  if (d.sims.length >= 2) {
    const [a, b] = d.sims.slice(-2); const pa = a.neta / a.max, pb = b.neta / b.max;
    c.push({ nivel: 3, titulo: `Simulacros: ${pb >= pa ? 'subes' : 'bajas'} del ${pc(pa)} al ${pc(pb)}`, texto: pb >= pa ? 'Buen camino. Revisa los fallos del último antes de hacer otro.' : 'Mira en qué temas fallaste en el último y refuérzalos antes de repetir.', fuente: 'Tus simulacros', accion: ['Ver simulacros', '#/simulacro'] });
  }
  if (d.hace7 !== null && d.domExamen - d.hace7 >= 0.01) c.push({ nivel: 3, titulo: `Esta semana has subido del ${pc(d.hace7)} al ${pc(d.domExamen)}`, texto: 'Así se aprueba: poco a poco y sin dejar que lo estudiado se olvide.', fuente: 'Tu evolución', accion: ['Ver diagnóstico', '#/preparador'] });
  if (d.siguiente && d.fase <= 2 && !c.some((x) => x.nivel === 1)) c.push({ nivel: 2, titulo: `Siguiente tema: ${d.siguiente.id} ${d.siguiente.titulo}`, texto: `${(E.vueltas[d.siguiente.id] || {}).v1 ? 'Segunda vuelta: dosier de preguntas reales del tema y cuaderno de fallos.' : 'Primera vuelta: texto legal, guía de examen y esquema; luego sus preguntas reales.'}`, fuente: 'Plan de estudio · prioridades', accion: ['Estudiarlo', `#/tema/${d.siguiente.id}`] });
  if (!d.vistos) c.unshift({ nivel: 1, titulo: 'Empecemos por lo que más pesa', texto: 'Diez temas son la mitad del examen. El primero es el procedimiento administrativo (III.3), con el 10 % de las preguntas. Lee su guía y haz 20 preguntas reales.', fuente: 'Análisis de exámenes · apartado 4', accion: ['Empezar por III.3', '#/tema/III.3'] });
  return c.sort((a, b) => a.nivel - b.nivel);
}

// Plan de hoy: tareas concretas con su tiempo, según la semana tipo del plan y tu situación.
function planDeHoy(d) {
  const minDia = Math.round(((+E.ajustes.horas || 20) * 60) / (+E.ajustes.dias || 6));
  const hechos = (E.hechos || {})[hoy()] || [];
  const tareas = [];
  if (d.pend) tareas.push({ clave: 'repaso', titulo: `Repaso: ${Math.min(d.pend, 60)} preguntas`, detalle: 'Las que están a punto de olvidarse', min: Math.round(minDia * SEMANA_TIPO.repaso) });
  if (d.fase <= 2 && d.siguiente) tareas.push({ clave: 'tema', titulo: `${(E.vueltas[d.siguiente.id] || {}).v1 ? '2.ª vuelta' : 'Tema'}: ${d.siguiente.id} ${d.siguiente.titulo}`, detalle: 'Guía y esquema; luego 20 preguntas reales del tema', min: Math.round(minDia * SEMANA_TIPO.tema), href: `#/tema/${d.siguiente.id}` });
  if (d.refuerzo[0]) tareas.push({ clave: 'refuerzo', titulo: `Refuerzo: ${d.refuerzo[0].t.id}`, detalle: `Tus fallos y lo que no has visto de ${d.refuerzo[0].t.titulo}`, min: d.pend ? 0 : Math.round(minDia * SEMANA_TIPO.repaso) });
  tareas.push({ clave: 'ofimatica', titulo: 'Informática: 15 preguntas', detalle: 'Mejor con Word, Excel, Access u Outlook abiertos delante', min: Math.round(minDia * SEMANA_TIPO.ofimatica) });
  const semanaSim = d.sims.some((s) => Date.now() - s.ts < 7 * 864e5);
  if (d.fase >= 3 || (!semanaSim && d.vistos >= 150)) tareas.push({ clave: 'simulacro', titulo: d.fase >= 3 ? 'Simulacro completo' : 'Simulacro de la semana', detalle: d.fase >= 3 ? 'Fase de simulacros: una convocatoria con cronómetro' : 'Una convocatoria o una parte, con cronómetro', min: Math.round(minDia * (d.fase >= 3 ? 0.6 : SEMANA_TIPO.simulacro * 6)), href: '#/simulacro' });
  if (d.fase === 4) tareas.unshift({ clave: 'chuleta', titulo: 'Chuletario: plazos, cifras y mayorías', detalle: 'Repaso final: nada nuevo', min: Math.round(minDia * 0.3), href: '#/chuletario' });
  tareas.forEach((t) => { t.hecha = hechos.includes(t.clave); });
  return { minDia, tareas };
}
// Preguntas de cada tarea o entrenamiento.
const porVencer = (a, b) => new Date(E.fsrs[a].due) - new Date(E.fsrs[b].due);
const noDominada = (id) => { const u = ultimo(id); return !u || !u[2]; };
function idsPara(clave, d) {
  if (clave === 'repaso') return pendientes().sort(porVencer).slice(0, 60);
  if (clave === 'tema') return d.siguiente ? barajar(poolTest('tema:' + d.siguiente.id, 'nuevas').concat(barajar(poolTest('tema:' + d.siguiente.id, 'falladas')))).slice(0, 20) : [];
  if (clave === 'refuerzo') { const t = d.refuerzo[0]; return t ? barajar([...t.flojas, ...barajar(t.ids.filter((id) => !ultimo(id)))]).slice(0, 15) : []; }
  if (clave === 'ofimatica') return barajar(poolTest('bVI', 'todas').filter(noDominada)).slice(0, 15);
  if (clave === 'resistentes') return barajar(d.resistentes).slice(0, 20);
  if (clave === 'repetidas') return barajar(d.repetidas.filter(noDominada));
  if (clave === 'supuestos') return barajar(poolTest('supuestos', 'todas').filter(noDominada)).slice(0, 20);
  if (clave.startsWith('tipo-')) { const tipo = clave.slice(5); return barajar(D.preguntas.filter((q) => corregible(q) && (q.tipos || []).includes(tipo) && noDominada(q.id)).map((q) => q.id)).slice(0, 20); }
  if (clave === 'inteligente') return entrenamiento(d);
  return [];
}
// Entrenamiento inteligente (20): lo que se olvida + tus puntos flojos que más pesan + lo nuevo que toca.
function entrenamiento(d) {
  const usadas = new Set(); const toma = (arr, n) => { const out = []; for (const id of arr) { if (out.length >= n) break; if (!usadas.has(id)) { usadas.add(id); out.push(id); } } return out; };
  const venc = toma(pendientes().sort(porVencer), 8);
  const flojas = toma(barajar(d.refuerzo.slice(0, 3).flatMap((x) => x.flojas)), 6);
  const nuevas = toma(barajar(d.siguiente ? poolTest('tema:' + d.siguiente.id, 'nuevas') : []), 6);
  let ids = [...venc, ...flojas, ...nuevas];
  if (ids.length < 20) ids = ids.concat(toma(barajar(poolTest('p1', 'nuevas').concat(poolTest('p2', 'nuevas'))), 20 - ids.length));
  return barajar(ids);
}
// «Dónde lo dice tu material»: párrafos de la guía y el esquema del tema que comparten artículo o palabras clave con la pregunta.
const VACIAS = new Set('para según sobre entre desde hasta cuando donde cuál cuáles siguiente siguientes respuesta correcta señale indique conforme acuerdo establece dispuesto artículo artículos podrá podrán deberá deberán será serán caso casos través mediante respecto dicho dicha estos estas otras otros todas todos tiene tienen previsto prevista'.split(' '));
function palabrasClave(t) { return new Set(sinTildes(t).match(/[a-zñ]{6,}/g)?.filter((w) => !VACIAS.has(w)) || []); }
// Índice de la guía y el esquema de cada tema: párrafos, viñetas y filas de tabla, con sus palabras y artículos.
const _indices = {};
const numsArt = (txt) => new Set((txt.match(/art[ií]culos?\s+\d+|arts?\.\s*\d+(\s*(a|y)\s*\d+)?/gi) || []).flatMap((x) => x.match(/\d+/g)));
function indiceTema(tid) {
  if (_indices[tid]) return _indices[tid];
  const trozos = [];
  for (const [doc, nombre] of [[`guia:${tid}`, 'Guía'], [`esquema:${tid}`, 'Esquema']]) {
    for (const b of D.documentos[doc] || []) {
      if (b.t.startsWith('h')) continue;
      if (b.t === 'table') {
        if (/^Indicador$/.test(b.rows[0][0])) continue;
        for (const r of b.rows.slice(1)) trozos.push({ txt: r.join(' · '), nombre });
      } else {
        const txt = (b.h || '').replace(/<[^>]+>/g, '').trim();
        if (txt.length >= 25 && !/^Programa oficial/.test(txt) && !/Código BOE-442, §/.test(txt)) trozos.push({ txt, nombre });
      }
    }
  }
  const df = {};
  for (const t of trozos) { t.pal = palabrasClave(t.txt); t.arts = numsArt(t.txt); t.pal.forEach((w) => (df[w] = (df[w] || 0) + 1)); }
  return (_indices[tid] = { trozos, df, n: trozos.length });
}
// Busca en tu guía y esquema del tema los trozos que mejor explican la pregunta: palabras poco comunes
// en el tema (pesan más cuanto más raras) y el mismo número de artículo.
function pistasGuia(q) {
  const ix = indiceTema(q.tema);
  if (!ix.n) return [];
  const arts = numsArt(q.enun);
  const claves = palabrasClave(q.enun + ' ' + q.ops[q.ok]);
  const cand = [];
  for (const t of ix.trozos) {
    let s = 0, comunes = 0;
    claves.forEach((w) => { if (t.pal.has(w)) { comunes++; s += Math.log((ix.n + 1) / ix.df[w]); } });
    let art = 0; arts.forEach((a) => { if (t.arts.has(a)) art++; });
    s += art * 4;
    if ((comunes >= 2 && s >= 7) || (art && comunes >= 1)) cand.push({ s, txt: t.txt, nombre: t.nombre });
  }
  const vistos = new Set();
  return cand.sort((a, b) => b.s - a.s).filter((c) => !vistos.has(c.txt) && vistos.add(c.txt)).slice(0, 2);
}
function marcarHecha(clave) {
  if (!clave) return; const d = hoy();
  E.hechos = E.hechos || {}; const l = (E.hechos[d] = E.hechos[d] || []);
  if (!l.includes(clave)) l.push(clave);
  for (const k of Object.keys(E.hechos)) if (k < new Date(Date.now() - 30 * 864e5).toLocaleDateString('sv-SE')) delete E.hechos[k];
  guardar();
}
function chipEstado(x) {
  const m = { nuevo: ['Sin empezar', ''], flojo: ['Flojo', 'mal'], 'en marcha': ['En marcha', 'p2'], dominado: ['Dominado', 'ok'] }[x.estado];
  return `<span class="chip ${m[1]}">${m[0]}</span>`;
}

// ------------------------------------------------------------------ navegación
const NAV = [
  ['inicio', 'Inicio', '#/'], ['preparador', 'Preparador', '#/preparador'], ['temas', 'Temas', '#/temas'], ['practicar', 'Test', '#/practicar'],
  ['simulacro', 'Simulacro', '#/simulacro'], ['supuesto', 'Supuestos', '#/supuesto'], ['repaso', 'Repaso', '#/repaso'], ['foco', 'Modo foco', '#/foco'], ['plan', 'Plan', '#/plan'],
  ['chuletario', 'Chuletario', '#/chuletario'], ['leyes', 'Leyes', '#/leyes'], ['analisis', 'Análisis', '#/analisis'], ['ajustes', 'Ajustes', '#/ajustes'],
];
const PESTANAS = ['inicio', 'temas', 'practicar', 'repaso', 'mas'];
function pintarNav(actual) {
  const grupo = { foco: 'inicio', simulacro: 'practicar', plan: 'mas', chuletario: 'mas', leyes: 'mas', vigia: 'mas', cambios: 'mas', analisis: 'mas', ajustes: 'mas', tema: 'temas', test: 'practicar', mas: 'mas', preparador: 'inicio', supuesto: 'practicar' };
  $('#nav-lateral').innerHTML = NAV.map(([k, n, h], i) =>
    `${i === 8 ? '<div class="lateral-sep"></div>' : ''}<a class="enlace-lateral" href="${h}" ${(actual === k || (actual === 'tema' && k === 'temas') || (actual === 'test' && k === 'practicar')) ? 'aria-current="page"' : ''}>${icono(k)}<span>${n}</span></a>`).join('');
  const sel = grupo[actual] || actual;
  const npend = D ? pendientes().length : 0;
  $('#nav-pestanas').innerHTML = PESTANAS.map((k) => {
    const [n, h] = k === 'mas' ? ['Más', '#/mas'] : NAV.find((x) => x[0] === k).slice(1);
    const ins = k === 'repaso' && npend ? `<span class="insignia chip mal num">${npend > 99 ? '99+' : npend}</span>` : '';
    return `<a class="pestana" href="${h}" ${sel === k ? 'aria-current="page"' : ''}>${icono(k)}${ins}<span>${n}</span></a>`;
  }).join('');
}
function cabecera(titulo, { atras = null, extra = '' } = {}) {
  $('#titulo').textContent = titulo;
  document.title = titulo === 'Sala de Estudio' ? 'Sala de Estudio C1' : `${titulo} · Sala de Estudio C1`;
  const b = $('#btn-atras'); b.hidden = !atras; b.onclick = atras ? () => (location.hash = atras) : null;
  $('#cabecera-extra').innerHTML = extra;
}

let sesion = null;   // test o repaso en curso
let simu = null;     // simulacro en curso
let relojId = null;

function ruta() {
  const h = location.hash.replace(/^#\/?/, '');
  const [vista, ...resto] = h.split('/');
  return { vista: vista || 'inicio', args: resto.map(decodeURIComponent) };
}
function pintar() {
  if (!D) return;
  // Transición entre pantallas (View Transitions): hacia dentro desliza a la izquierda, al volver a la derecha, entre pestañas funde.
  const nueva = !pintar.mantenerScroll && pintar.ultima !== undefined && pintar.ultima !== location.hash;
  if (nueva && document.startViewTransition && !pintar.enTransicion && !MENOS_MOV()) {
    const prof = (h) => h.replace(/^#\/?/, '').split('/').filter(Boolean).length;
    const a = prof(pintar.ultima), b = prof(location.hash);
    document.documentElement.dataset.dir = b > a ? 'adelante' : b < a ? 'atras' : 'lado';
    pintar.enTransicion = true;
    const vt = document.startViewTransition(() => pintarYa());
    vt.finished.finally(() => { pintar.enTransicion = false; });
    return;
  }
  pintarYa();
}
function pintarYa() {
  pintar.ultima = location.hash;
  const { vista, args } = ruta();
  if (vista !== 'simulacro' && relojId) { clearInterval(relojId); relojId = null; }
  const vistas = { foco: vFoco, inicio: vInicio, preparador: vPreparador, supuesto: vSupuesto, temas: vTemas, tema: vTema, practicar: vPracticar, test: vTest, simulacro: vSimulacro, repaso: vRepaso, plan: vPlan, chuletario: vChuletario, leyes: vLeyes, cambios: vCambios, vigia: vVigia, analisis: vAnalisis, ajustes: vAjustes, mas: vMas };
  const f = vistas[vista] || vInicio;
  pintarNav(vista);
  document.documentElement.classList.toggle('modo-examen', vista === 'test' || ((vista === 'simulacro' || vista === 'supuesto') && !!simu && !simu.fin));
  const main = $('#main');
  main.innerHTML = '';
  main.classList.remove('entra');
  f(main, args);
  if (!pintar.mantenerScroll) { window.scrollTo(0, 0); if (!pintar.enTransicion) { void main.offsetWidth; main.classList.add('entra'); } animarCifras(main); }
  pintarPildora();
  pintar.mantenerScroll = false;
}
// Ruta de la que se viene: si se abre una ley desde una explicación o un tema, «atrás» devuelve allí.
let rutaPrevia = '';
window.addEventListener('hashchange', (e) => { try { rutaPrevia = new URL(e.oldURL).hash; } catch (_) { rutaPrevia = ''; } });
window.addEventListener('hashchange', pintar);
window.addEventListener('scroll', () => $('#cabecera').classList.toggle('con-borde', window.scrollY > 4), { passive: true });

// ------------------------------------------------------------------ piezas
function chipPrioridad(t) {
  const txt = { 1: 'Prioridad 1', 2: 'Prioridad 2', 3: 'Prioridad 3' }[t.prioridad];
  return `<span class="chip p${t.prioridad}">${txt}</span>`;
}
function pesoTema(tid) { return (PT[tid] || []).length / D.preguntas.length; }
function filaTema(t) {
  const e = estadoTema(t.id); const v = E.vueltas[t.id] || {};
  const n = (PT[t.id] || []).length;
  return `<a class="fila-tema" href="#/tema/${t.id}">
    <span class="id">${t.id}</span>
    <span><span class="t">${t.estrella ? '★ ' : ''}${esc(t.titulo)}</span>
      <span class="sub">${chipPrioridad(t)}${(() => { const x = diagnostico().temas.find((y) => y.t.id === t.id); return x && x.estado !== 'nuevo' ? chipEstado(x) : ''; })()}<span class="barra-doble" style="width:70px;height:5px" title="${e.bien} acertadas y ${e.mal} falladas de ${e.total}"><i class="a" style="width:${e.total ? (100 * e.bien) / e.total : 0}%"></i><i class="f" style="width:${e.total ? (100 * e.mal) / e.total : 0}%"></i></span>
      <span class="vueltas" title="1.ª y 2.ª vuelta"><i class="${v.v1 ? 'si' : ''}"></i><i class="${v.v2 ? 'si' : ''}"></i></span></span></span>
    <span class="peso">${fmt(100 * pesoTema(t.id), 1)} %<small>${n} preg.</small></span></a>`;
}
function bloquesDoc(bloques) {
  let html = '', lista = null;
  const cerrar = () => { if (lista) { html += `</${lista}>`; lista = null; } };
  for (const b of bloques || []) {
    if (b.t === 'li' || b.t === 'ol') {
      const tipo = b.t === 'li' ? 'ul' : 'ol';
      if (lista !== tipo) { cerrar(); html += `<${tipo}>`; lista = tipo; }
      html += `<li>${b.h}</li>`; continue;
    }
    cerrar();
    if (b.t === 'h1') html += `<h2>${b.h}</h2>`;
    else if (b.t === 'h2') html += `<h2>${b.h}</h2>`;
    else if (b.t === 'h3') html += `<h3>${b.h}</h3>`;
    else if (b.t === 'p') html += `<p>${b.h}</p>`;
    else if (b.t === 'table' && b.rows[0] && b.rows[0][1] === 'Antes') html += comparativaHTML(b.rows);
    else if (b.t === 'table') html += tablaHTML(b.rows);
  }
  cerrar();
  return `<div class="doc">${html}</div>`;
}
function tablaHTML(rows, { tapar = false } = {}) {
  if (!rows || !rows.length) return '';
  const [cab, ...cuerpo] = rows;
  return `<div class="tabla-env"><table><thead><tr>${cab.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${cuerpo.map((r) => `<tr>${r.map((c, i) => `<td${tapar && i === r.length - 1 ? ' class="tapado"' : ''}>${celda(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
// Tabla «Concepto | Antes | Ahora» como lista: se lee bien también en el móvil.
function comparativaHTML(rows) {
  const [cab, ...filas] = rows;
  return `<div class="comparativa">${filas.map(([c, antes, ahora]) => {
    const igual = /^sin cambio/i.test(ahora) || /sin cambio$/i.test(ahora);
    const nuevo = antes === '—';
    return `<div class="comp-fila"><b>${esc(c)}</b>${nuevo ? '<span class="chip aviso">Nuevo</span>' : igual ? '' : `<span class="tachado">${esc(cab[1])}: ${esc(antes)}</span>`}<span class="${igual ? 'suave' : 'cambio'}">${esc(ahora)}</span></div>`;
  }).join('')}</div>`;
}
// Celda con corrección normativa: «texto antiguo\n⟶ Desde el …: dato nuevo».
function celda(c) {
  const [antes, nuevo] = String(c).split('\n⟶ ');
  return nuevo ? `<span class="tachado">${esc(antes)}</span><span class="cambio">${esc(nuevo)}</span>` : esc(c);
}
// Cambios de la ley posteriores al material (claves que no empiezan por cifra, p. ej. «R42»).
const novedadesRecientes = () => Object.entries(D.novedades).filter(([sid]) => !/^\d/.test(sid));
function seccionNovedad(sid, abierta = false) {
  const s = D.novedades[sid];
  if (!s) return '';
  const reciente = !/^\d/.test(sid);
  return `<details class="caso${reciente ? ' reciente' : ''}"${abierta ? ' open' : ''}><summary>${reciente ? '<span class="chip aviso">Cambio de ley</span> ' : esc(sid) + ' · '}${esc(s.titulo)}</summary><div class="texto">${bloquesDoc(s.bloques)}</div></details>`;
}
function metaPregunta(q) {
  return `<span class="chip">${q.academia ? 'Academia · no oficial' : q.tema}</span><span>${esc(convNombre(q.conv))} · ${PARTE[q.parte]}${q.reserva ? ' (reserva)' : ''} · n.º ${q.n}</span>` +
    (q.anulada ? '<span class="chip aviso">Anulada</span>' : '') + (q.exp && q.exp.hoy && q.exp.hoy.motivo === 'ley' ? '<span class="chip aviso">Ley cambiada después del examen</span>' : '') + (q.sin_plantilla ? '<span class="chip aviso">Sin plantilla</span>' : '') + (q.provisional ? '<span class="chip">Plantilla provisional</span>' : '') +
    (q.avisos && !q.exp ? '<span class="chip aviso">Norma reformada</span>' : '') +
    (vigiaDePregunta(q.id).length ? '<span class="chip aviso" title="El BOE ha cambiado el artículo que cita después de tu copia de las leyes">BOE: ley cambiada</span>' : '');
}
function casoSupuesto(q, abierto = false) {
  if (q.parte === 'T') return '';
  const txt = (D.supuestos[q.conv] || {})[q.parte];
  if (!txt) return '';
  return `<details class="caso"${q.encadenada || abierto ? ' open' : ''}><summary>Ver el caso del ${PARTE[q.parte]} (${esc(convNombre(q.conv))})</summary><div class="texto"><p>${esc(txt)}</p></div></details>`;
}


// ---------------------------------------------------------------- temario de Daniel Rodríguez
// Apartado del temario donde cae cada pregunta real (tools/analizar_temario.py).
let _apartados = null;
function apartadoDe(qid) {
  if (!TD) return null;
  if (!_apartados) { _apartados = {}; for (const [tid, t] of Object.entries(TD.temas)) for (const s of t.secciones || []) for (const id of s.ids) _apartados[id] = { tema: tid, b: s.b, titulo: s.titulo }; }
  return _apartados[qid] || null;
}
function resumenApartados(tid) {
  const secs = (TD.temas[tid].secciones || []).filter((s) => s.n).sort((a, b) => b.n - a.n);
  if (!secs.length) return '';
  const total = secs.reduce((x, s) => x + s.n, 0);
  return `<div class="tarjeta preparador" style="margin-bottom:14px"><p class="voz">Lo que más cae de este tema</p>
    <p class="suave peque" style="margin:0 0 8px">Las ${total} preguntas reales de 2018-2025 que tocan este temario, situadas en sus apartados (estimación por contenido).</p>
    <div class="barras">${secs.slice(0, 6).map((s) => `<a class="barra-fila" href="#/tema/${tid}/temario/${s.b}"><span class="et">${esc(s.titulo)}</span><span class="v">${s.n}</span><span class="barra"><i style="width:${(100 * s.n) / secs[0].n}%"></i></span></a>`).join('')}</div></div>`;
}
// El temario con sus apartados marcados: cuántas preguntas reales ha tenido cada uno y botón para practicarlas.
function temarioHTML(tid) {
  const t = TD.temas[tid];
  const secs = {}; for (const s of t.secciones || []) secs[s.b] = s;
  let html = '', lista = null;
  const cerrar = () => { if (lista) { html += `</${lista}>`; lista = null; } };
  const cambio = (b) => (b.cambio ? `<span class="cambio">${esc(b.cambio)}</span>` : '');
  t.bloques.forEach((b, i) => {
    const ancla = b.cambio ? ` id="b-${i}"` : '';   // «Cambios respecto a tu temario» lleva a este párrafo
    if (b.t === 'li' || b.t === 'ol') {
      const tipo = b.t === 'li' ? 'ul' : 'ol';
      if (lista !== tipo) { cerrar(); html += `<${tipo}>`; lista = tipo; }
      html += `<li${ancla}>${b.h}${cambio(b)}</li>`; return;
    }
    cerrar();
    const sec = secs[i];
    const marca = sec ? `<span class="marca-ap"><span class="chip ${sec.n >= 5 ? 'mal' : sec.n >= 2 ? 'aviso' : ''}">${sec.n} ${sec.n === 1 ? 'pregunta' : 'preguntas'} de examen</span><button class="boton peque" data-ap="${tid}|${i}">Practicarlas</button></span>` : '';
    if (b.t === 'h1' || b.t === 'h2') html += `<h2 id="ap-${i}">${b.h}</h2>${marca}`;
    else if (b.t === 'h3') html += `<h3 id="ap-${i}">${b.h}</h3>${marca}${cambio(b)}`;
    else if (b.t === 'p') html += `<p${ancla}>${b.h}${cambio(b)}</p>`;
    else if (b.t === 'table') html += tablaHTML(b.rows);
  });
  cerrar();
  return `<div class="doc temario">${html}</div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ap]');
  if (!b || !TD) return;
  const [tid, i] = b.dataset.ap.split('|');
  const sec = (TD.temas[tid].secciones || []).find((s) => String(s.b) === i);
  const ids = (sec ? sec.ids : []).filter((id) => Q[id] && corregible(Q[id]));
  if (!ids.length) { aviso('Las preguntas de este apartado no se pueden corregir (anuladas)'); return; }
  sesion = { modo: 'test', ids: barajar(ids), i: 0, resp: {}, volver: `#/tema/${tid}/temario/${i}`, titulo: `Apartado de ${tid}` };
  location.hash = '#/test/sesion';
});

// ------------------------------------------------------------------ vistas
// ----------------------------------------------------- vigía del BOE (data/vigia.json)
// Una GitHub Action (.github/vigia/vigia.py) mira el BOE cada mañana: artículos de las 62 normas de Leyes cuya
// redacción ha cambiado desde tu leyes.json y normas nuevas que las modifican. Aquí se cruza con tus temas y preguntas.
// Es un aviso: la respuesta oficial no cambia (regla «la plantilla manda»). Desaparece al regenerar leyes.json en el PC.
let VIGIA = null;
function cargarVigia() {
  return fetch('data/vigia.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((v) => (VIGIA = v)).catch(() => null);
}
function temasDeNorma(boe, ids) {
  const ts = new Set();
  (ids || []).forEach((id) => Q[id] && Q[id].tema && ts.add(Q[id].tema));
  if (!ts.size) D.temas.forEach((t) => (t.leyes || []).some(([id]) => id === boe) && ts.add(t.id));
  return [...ts].sort();
}
// Avisos ordenados por lo que pesan en el examen: preguntas reales que citan el artículo y peso de sus temas.
function avisosVigia() {
  if (!VIGIA || !D) return [];
  const out = (VIGIA.cambios || []).map((c) => {
    const ids = (c.ids || []).filter((id) => Q[id]);
    const temas = temasDeNorma(c.norma, ids);
    return Object.assign({}, c, { clave: 'v:' + c.id, ids, temas, peso: temas.reduce((x, t) => x + pesoTema(t), 0) });
  });
  for (const r of VIGIA.referencias || []) {
    const temas = temasDeNorma(r.norma, []);
    out.push({ tipo: 'ref', clave: `v:${r.norma}#${r.id}`, norma: r.norma, c: r.c, fecha: r.visto, rel: r.rel, texto: r.texto, ref: r.id, ids: [], temas, peso: temas.reduce((x, t) => x + pesoTema(t), 0) / 4 });
  }
  return out.sort((a, b) => b.ids.length - a.ids.length || b.peso - a.peso || String(b.fecha).localeCompare(String(a.fecha)));
}
const avisosVigiaPendientes = () => avisosVigia().filter((a) => !(E.vistos || {})[a.clave]);
const vigiaDePregunta = (id) => avisosVigia().filter((a) => a.ids.includes(id));
const vigiaDeTema = (tid) => avisosVigia().filter((a) => a.temas.includes(tid));
function marcarVigiaVistos(lista) { E.vistos = E.vistos || {}; for (const a of lista) E.vistos[a.clave] = Date.now(); guardar(); }
// Párrafos de antes y de ahora: lo que desaparece tachado y lo nuevo resaltado.
function difParrafos(antes, ahora) {
  const k = (x) => sinTildes(x).replace(/[^a-z0-9]+/g, ' ').trim();
  const A = new Set((antes || []).map(k)), B = new Set((ahora || []).map(k));
  const quitados = (antes || []).filter((x) => !B.has(k(x)));
  return `${quitados.map((x) => `<p class="tachado">${esc(x)}</p>`).join('')}${(ahora || []).map((x) => `<p class="${A.has(k(x)) ? 'suave' : 'cambio'}">${esc(x)}</p>`).join('')}`;
}
function avisoVigiaHTML(a, { conVisto = false } = {}) {
  const visto = conVisto && (E.vistos || {})[a.clave];
  const temas = a.temas.length ? `Afecta a ${a.temas.map((t) => `<a href="#/tema/${t}">${t}</a>`).join(', ')}` : 'No la cita ningún tema';
  const enlace = a.tipo === 'ref' ? `https://www.boe.es/buscar/doc.php?id=${encodeURIComponent(a.ref)}` : `https://www.boe.es/buscar/act.php?id=${encodeURIComponent(a.norma)}#${encodeURIComponent(a.b)}`;
  const cab = a.tipo === 'ref' ? `${esc(a.c)}: ${esc(a.rel.toLowerCase())} ${esc(a.texto)}`
    : a.tipo === 'baja' ? `${esc(a.c)} · ${esc(a.art)} ya no aparece en el texto consolidado`
    : `${esc(a.c)} · ${esc(a.art)}`;
  const cuando = a.tipo === 'ref' ? `Visto en el BOE el ${fechaBOE(a.fecha)}` : a.tipo === 'baja' ? `Detectado el ${fechaBOE(a.fecha)}` : `Cambió el ${fechaBOE(a.fecha)}${a.vigor ? (a.futuro ? ` · entra en vigor el ${fechaBOE(a.vigor)}` : ` · en vigor desde el ${fechaBOE(a.vigor)}`) : ''}`;
  return `<div class="tarjeta vigia-item${visto ? ' visto' : ''}">
    <p class="peque suave" style="margin:0 0 4px"><span class="chip aviso">BOE</span> ${cuando}</p>
    <p style="margin:0 0 6px"><b>${cab}</b>${a.t && a.tipo === 'cambio' ? `<br><span class="suave peque">${esc(a.t)}</span>` : ''}</p>
    <p class="peque" style="margin:0 0 8px">${temas}${a.ids.length ? ` · lo citan <b>${nPreg(a.ids.length)}</b> de examen` : ''}${a.temas.length ? ` · ${fmt(100 * a.temas.reduce((x, t) => x + pesoTema(t), 0), 1)} % del examen` : ''}</p>
    ${a.tipo === 'cambio' ? `<details class="caso"><summary>Antes y ahora</summary><div class="texto dif">${difParrafos(a.antes, a.ahora)}</div></details>` : ''}
    ${a.tipo === 'ref' ? '<p class="suave peque" style="margin:0 0 8px">El BOE aún no ha consolidado el texto: el artículo exacto saldrá aquí en unos días.</p>' : ''}
    <div class="botones">${a.ids.length ? `<button class="boton peque primario" data-vigia-test="${esc(a.clave)}">Repasar esas preguntas</button>` : ''}${a.b && a.tipo !== 'baja' ? `<a class="boton peque" href="#/leyes/${esc(a.norma)}/${esc(a.b)}">Leer el artículo</a>` : ''}<a class="boton peque" href="${enlace}" target="_blank" rel="noopener">BOE</a>${conVisto && !visto ? `<button class="boton peque" data-vigia-visto="${esc(a.clave)}">Entendido</button>` : ''}</div>
  </div>`;
}
function enlazarVigia(raiz, volver) {
  $$('[data-vigia-visto]', raiz).forEach((b) => (b.onclick = () => { marcarVigiaVistos(avisosVigia().filter((a) => a.clave === b.dataset.vigiaVisto)); pintar.mantenerScroll = true; pintar(); }));
  $$('[data-vigia-test]', raiz).forEach((b) => (b.onclick = () => {
    const a = avisosVigia().find((x) => x.clave === b.dataset.vigiaTest);
    const ids = a ? a.ids.filter((id) => corregible(Q[id])) : [];
    if (!ids.length) { aviso('Esas preguntas no se pueden corregir (anuladas)'); return; }
    sesion = { modo: 'test', ids: barajar(ids), i: 0, resp: {}, volver: volver || '#/vigia', titulo: `${a.c} · ${a.art}` };
    location.hash = '#/test/sesion';
  }));
}
function vVigia(main) {
  cabecera('Vigía del BOE', { atras: '#/' });
  const todos = avisosVigia(), pend = avisosVigiaPendientes();
  const rev = VIGIA && VIGIA.generado ? `Última revisión del BOE: ${fechaBOE(VIGIA.generado)} · ${VIGIA.normas} normas.` : 'Aún no hay ninguna revisión del BOE.';
  main.innerHTML = `<p class="suave">Cada mañana se revisan en el BOE las normas de la sección Leyes. Aquí sale cada artículo cuya redacción ha cambiado desde tu copia, ordenado por lo que pesa en el examen. La respuesta oficial de las preguntas no cambia: cambia lo que tienes que saber para el próximo examen.</p>
    <p class="suave peque">${rev}</p>
    ${pend.length ? `<div class="botones" style="margin-bottom:12px"><button class="boton" id="vigia-todo">Marcar los ${pend.length} como vistos</button></div>` : ''}
    ${todos.length ? todos.map((a) => avisoVigiaHTML(a, { conVisto: true })).join('') : '<p class="vacio">Sin cambios en el BOE que afecten a tu temario.</p>'}`;
  const b = $('#vigia-todo', main); if (b) b.onclick = () => { marcarVigiaVistos(pend); aviso('Marcados como vistos'); pintar(); };
  enlazarVigia(main, '#/vigia');
  if (!VIGIA) cargarVigia().then((v) => { if (v && ruta().vista === 'vigia') pintar(); });
}
// Convocatoria 2026 (BOE-A-2026-24839, 26-11-2026): plazo de solicitudes y lo nuevo del programa.
const CONVOCATORIA = { boe: 'BOE-A-2026-24839', publicada: '2026-11-26', plazo: '2026-12-29' };
const NUEVO_2026 = {
  'VI.7': 'Entorno colaborativo: Microsoft Teams y OneDrive.',
  'VI.8': 'Asistentes de inteligencia artificial en el puesto de trabajo. Uso responsable y riesgos.',
};
// ----------------------------------------------------- cambios respecto al temario de Daniel (temario.json → cambios)
// Lo que una ley cambió DESPUÉS de la edición del temario (31-8-2026), comprobado en el BOE y marcado en amarillo en su párrafo.
const cambiosTemario = () => (TD && TD.cambios) || [];
const cambiosPendientes = () => cambiosTemario().filter((c) => !(E.vistos || {})['c:' + c.id]);
function marcarCambiosVistos(lista) { E.vistos = E.vistos || {}; for (const c of lista) E.vistos['c:' + c.id] = Date.now(); guardar(); }
function listaCambiosHTML(lista, conVistos = false) {
  const porTema = {};
  for (const c of lista) (porTema[c.tema] = porTema[c.tema] || []).push(c);
  const fechaES = (f) => (f ? new Date(f + 'T00:00:00').toLocaleDateString('es-ES') : '');
  return Object.keys(porTema).sort().map((tid) => `<div class="cambios-tema"><h3><a href="#/tema/${tid}">${tid}</a> · ${esc((T[tid] || {}).titulo || '')}</h3>
    ${porTema[tid].map((c) => `<div class="cambio-item${conVistos && (E.vistos || {})['c:' + c.id] ? ' visto' : ''}">
      <p class="peque suave" style="margin:0 0 4px">${esc(fechaES(c.fecha))}${c.norma ? ' · ' + esc(c.norma) : ''}</p>
      <p style="margin:0 0 6px">${esc(c.nota.replace(/^Desde el [\d-]+\s*/, '').replace(/^\((.*?)\)\s*:?\s*/, '$1: '))}</p>
      <a class="boton peque" data-ir-cambio="${tid}|${c.i}" href="#/tema/${tid}/temario/${c.i}">Ver en el temario</a>${c.fuente ? ` <a class="peque" href="${esc(c.fuente)}" target="_blank" rel="noopener">BOE</a>` : ''}</div>`).join('')}</div>`).join('');
}
function vCambios(main) {
  cabecera('Cambios en tu temario', { atras: '#/' });
  const todos = cambiosTemario();
  const pend = cambiosPendientes();
  main.innerHTML = `<p class="suave">Lo que ha cambiado por ley desde la edición del temario de Daniel Rodríguez (31-8-2026), comprobado en el BOE. Cada cambio está también marcado en amarillo en su tema.</p>
    ${pend.length ? `<div class="botones" style="margin-bottom:12px"><button class="boton primario" id="todo-visto">Marcar los ${pend.length} como vistos</button></div>` : '<p class="suave peque">Los has visto todos.</p>'}
    <div class="tarjeta">${todos.length ? listaCambiosHTML(todos, true) : '<p class="suave" style="margin:0">Cargando…</p>'}</div>`;
  const b = $('#todo-visto', main); if (b) b.onclick = () => { marcarCambiosVistos(pend); aviso('Marcados como vistos'); pintar(); };
  if (!todos.length) cargarTemario().then(() => { if (ruta().vista === 'cambios') pintar(); });
}
// Nada más abrir la app: si hay cambios que no has visto, salen en una hoja. Primero los del vigía del BOE (nuevos).
function hojaVigia(pv) {
  const hoja = document.createElement('div');
  hoja.id = 'hoja-cambios'; hoja.className = 'hoja-fondo';
  hoja.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-titulo">
    <p class="voz" style="margin:0">Vigía del BOE</p>
    <h2 id="hoja-titulo" style="margin:4px 0 6px">${pv.length === 1 ? 'Ha cambiado una ley' : `Han cambiado ${pv.length} artículos`} de tu examen</h2>
    <p class="suave peque" style="margin:0 0 10px">Detectado en el BOE desde tu última copia de las leyes. Ordenado por lo que pesa en el examen.</p>
    <div class="hoja-lista">${pv.map((a) => avisoVigiaHTML(a)).join('')}</div>
    <div class="botones hoja-botones"><button class="boton primario" id="hoja-visto">Entendido</button><button class="boton" id="hoja-luego">Más tarde</button></div></div>`;
  document.body.appendChild(hoja);
  document.documentElement.classList.add('con-hoja');
  const cerrar = () => { hoja.remove(); document.documentElement.classList.remove('con-hoja'); if (['inicio', 'tema'].includes(ruta().vista)) { pintar.mantenerScroll = true; pintar(); } };
  $('#hoja-visto', hoja).onclick = () => { marcarVigiaVistos(pv); cerrar(); };
  $('#hoja-luego', hoja).onclick = () => { sessionStorage.setItem('c1.cambios.mas.tarde', '1'); cerrar(); };
  hoja.addEventListener('click', (e) => { if (e.target.closest('a,[data-vigia-test]')) { sessionStorage.setItem('c1.cambios.mas.tarde', '1'); cerrar(); } });
  enlazarVigia(hoja, '#/');
}
function avisarCambiosAlAbrir() {
  const pend = cambiosPendientes();
  const pv = avisosVigiaPendientes();
  if (pv.length && !sessionStorage.getItem('c1.cambios.mas.tarde') && !['test', 'simulacro', 'supuesto'].includes(ruta().vista) && !$('#hoja-cambios')) return hojaVigia(pv);
  if (!pend.length || sessionStorage.getItem('c1.cambios.mas.tarde') || ['test', 'simulacro', 'supuesto'].includes(ruta().vista) || $('#hoja-cambios')) return;
  const hoja = document.createElement('div');
  hoja.id = 'hoja-cambios'; hoja.className = 'hoja-fondo';
  hoja.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-titulo">
    <p class="voz" style="margin:0">Cambios de ley</p>
    <h2 id="hoja-titulo" style="margin:4px 0 6px">${pend.length} ${pend.length === 1 ? 'cambio' : 'cambios'} respecto a tu temario</h2>
    <p class="suave peque" style="margin:0 0 10px">Desde la edición del temario de Daniel (31-8-2026). Comprobados en el BOE y marcados en amarillo en cada tema.</p>
    <div class="hoja-lista">${listaCambiosHTML(pend)}</div>
    <div class="botones hoja-botones"><button class="boton primario" id="hoja-visto">Entendido</button><button class="boton" id="hoja-luego">Más tarde</button></div></div>`;
  document.body.appendChild(hoja);
  document.documentElement.classList.add('con-hoja');
  const cerrar = () => { hoja.remove(); document.documentElement.classList.remove('con-hoja'); };
  $('#hoja-visto', hoja).onclick = () => { marcarCambiosVistos(pend); cerrar(); if (ruta().vista === 'inicio') pintar(); };
  $('#hoja-luego', hoja).onclick = () => { sessionStorage.setItem('c1.cambios.mas.tarde', '1'); cerrar(); };
  hoja.addEventListener('click', (e) => { if (e.target.closest('[data-ir-cambio]')) { sessionStorage.setItem('c1.cambios.mas.tarde', '1'); cerrar(); } });
}
function vInicio(main) {
  cabecera('Sala de Estudio');
  const d = diagnostico();
  const plan = planDeHoy(d);
  const totalCorr = D.preguntas.filter(corregible).length;
  const d7 = []; for (let i = 0; i < 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); d7.push(x.toLocaleDateString('sv-SE')); }
  const semana = d7.reduce((s, k) => s + (E.dias[k] || 0), 0);
  const fecha = E.ajustes.fecha ? new Date(E.ajustes.fecha + 'T00:00:00') : null;
  const dias = fecha ? Math.ceil((fecha - new Date()) / 864e5) : null;
  const cambios = novedadesRecientes().filter(([sid]) => !(E.vistos || {})[sid]);
  const pendTemario = cambiosPendientes();
  const pendVigia = avisosVigiaPendientes();
  const [c1, ...resto] = d.consejos;
  const fechaES = (f) => new Date(f + 'T00:00:00').toLocaleDateString('es-ES');
  // Avisos en una sola tarjeta, una línea cada uno: el plan de hoy tiene que verse sin desplazar en el móvil.
  const lineas = [];
  if (pendVigia.length) lineas.push(`<a class="aviso-linea fuerte" href="#/vigia"><span class="chip aviso">BOE</span><span><b>${pendVigia.length === 1 ? '1 cambio de ley' : `${pendVigia.length} cambios de ley`}</b> que tocan tu examen${pendVigia[0].temas.length ? ` (${pendVigia[0].temas.slice(0, 3).join(', ')})` : ''}</span><span aria-hidden="true">›</span></a>`);
  if (hoy() <= CONVOCATORIA.plazo) lineas.push(`<a class="aviso-linea" href="https://www.boe.es/diario_boe/txt.php?id=${CONVOCATORIA.boe}" target="_blank" rel="noopener"><span class="chip">Convocatoria</span><span>Solicitudes hasta el <b>${fechaES(CONVOCATORIA.plazo)}</b>. Novedades en VI.7 y VI.8</span><span aria-hidden="true">›</span></a>`);
  cambios.forEach(([sid, s]) => lineas.push(`<div class="aviso-linea"><span class="chip aviso">Ley</span><a href="#/tema/${s.temas[0]}">${esc(s.titulo.split(':')[0])} · ${s.temas.join(', ')}</a><button class="boton mini" data-visto="${esc(sid)}" aria-label="Entendido: ${esc(s.titulo)}">✓</button></div>`));
  if (pendTemario.length) lineas.push(`<a class="aviso-linea" href="#/cambios"><span class="chip aviso">Temario</span><span>${pendTemario.length} ${pendTemario.length === 1 ? 'cambio' : 'cambios'} respecto a tu temario sin ver</span><span aria-hidden="true">›</span></a>`);
  const hechas = plan.tareas.filter((t) => t.hecha).length;
  main.innerHTML = `
    <section class="hero" aria-label="Resumen de hoy">
      <p class="ceja">${esc(new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
      <h2>${saludo().replace('.', '')}</h2>
      <p>Estás en la fase de <b>${FASES[d.fase][0].toLowerCase()}</b>.</p>
      <div class="hero-datos">
        ${fecha && dias >= 0 ? `<span class="hero-dato"><b>${fmt(dias)}</b> ${dias === 1 ? 'día' : 'días'} para el examen</span>` : ''}
        <span class="hero-dato"><b data-cuenta="${racha()}">${racha()}</b> ${racha() === 1 ? 'día' : 'días'} de racha</span>
        <span class="hero-dato"><b data-cuenta="${Math.round(100 * d.domExamen)}" data-suf=" %">${fmt(100 * d.domExamen, 0)} %</b> dominado</span>
        <span class="hero-dato"><b data-cuenta="${focoDatos().dias[hoy()] || 0}">${focoDatos().dias[hoy()] || 0}</b> min de foco</span>
      </div>
      <a class="hero-foco" href="#/foco">${focoEstado() ? 'Volver a tu bloque de foco' : 'Empezar un bloque de foco'} <span aria-hidden="true">→</span></a>
      <div class="hero-plan">
        <div class="fila"><span>Plan de hoy · <b>${hechas} de ${plan.tareas.length}</b> hechas</span><span class="num">≈ ${fmt(plan.minDia)} min</span></div>
        <div class="barra"><i style="width:${plan.tareas.length ? (100 * hechas) / plan.tareas.length : 0}%"></i></div>
      </div>
    </section>
    <div class="lista">${plan.tareas.map((t) => `<a class="fila-tema tarea ${t.hecha ? 'hecha' : ''}" href="${t.href || `#/test/plan/${t.clave}`}" style="grid-template-columns:28px 1fr auto"><span class="check" aria-hidden="true">${t.hecha ? '✓' : ''}</span><span><span class="t">${esc(t.titulo)}</span><span class="sub">${esc(t.detalle)}</span></span><span class="peso num">${t.min ? `${t.min}<small>min</small>` : ''}</span></a>`).join('')}</div>
    <a class="boton primario ancho" href="#/test/plan/inteligente" style="margin-top:12px">Entrenamiento inteligente · 20 preguntas</a>
    <p class="suave peque" style="margin-top:6px">Mezcla lo que se te olvida, tus puntos flojos que más pesan y lo nuevo que toca. El tiempo sale de la semana tipo del plan aplicada a tus ${E.ajustes.horas || 20} h en ${E.ajustes.dias || 6} días.</p>
    ${lineas.length ? `<div class="tarjeta avisos-inicio">${lineas.join('')}</div>` : ''}
    ${c1 ? `<div class="tarjeta preparador">
      <p class="voz">Tu preparador</p>
      <h3>${esc(c1.titulo)}</h3>
      <p>${esc(c1.texto)}</p>
      <div class="botones"><a class="boton primario" href="${c1.accion[1]}">${esc(c1.accion[0])}</a><a class="boton" href="#/preparador">Diagnóstico completo</a></div>
      ${resto.length ? `<ul class="otros-consejos">${resto.slice(0, 3).map((x) => `<li><a href="${x.accion[1]}"><b>${esc(x.titulo)}</b></a></li>`).join('')}</ul>` : ''}
    </div>` : ''}
    <div class="seccion"><h2>Cómo vas</h2><a class="mas" href="#/preparador">Diagnóstico</a></div>
    <div class="rejilla cifras">
      <div class="cifra"><b class="num">${fmt(100 * d.domExamen, 1)} %</b><span>del examen dominado${d.hace7 !== null ? ` · ${d.domExamen >= d.hace7 ? '+' : '−'}${fmt(Math.abs(100 * (d.domExamen - d.hace7)), 1)} en 7 días` : ''}</span></div>
      <div class="cifra"><b class="num" data-cuenta="${d.previstas}">${fmt(d.previstas)}</b><span>de ${NEXAMEN} preguntas que hoy sabrías</span></div>
      <div class="cifra"><b class="num" data-cuenta="${d.vistos}">${fmt(d.vistos)}</b><span>de ${fmt(totalCorr)} preguntas vistas</span></div>
      <div class="cifra"><b class="num">${racha()}</b><span>${racha() === 1 ? 'día' : 'días'} de racha · ${fmt(semana)} respuestas esta semana</span></div>
    </div>
    <div class="seccion"><h2>Dónde te juegas más preguntas</h2><a class="mas" href="#/temas">Los 45 temas</a></div>
    <div class="lista">${d.temas.slice().sort((a, b) => b.enJuego - a.enJuego).slice(0, 5).map((x) => filaTema(x.t)).join('')}</div>`;
  $$('[data-visto]', main).forEach((b) => (b.onclick = () => { (E.vistos = E.vistos || {})[b.dataset.visto] = Date.now(); guardar(); pintar(); }));
}

function vPreparador(main) {
  cabecera('Preparador');
  const d = diagnostico();
  const pc = (x, dec = 0) => (x === null || x === undefined ? '—' : fmt(100 * x, dec) + ' %');
  const porBloque = D.bloques.map((b) => {
    const xs = d.temas.filter((x) => x.t.bloque === b.id);
    const peso = xs.reduce((s, x) => s + x.peso, 0);
    return { b, peso, dom: peso ? xs.reduce((s, x) => s + x.peso * x.dom, 0) / peso : 0 };
  });
  const juego = d.temas.slice().sort((a, b) => b.enJuego - a.enJuego).slice(0, 8);
  const hist = d.hist.slice(-30);
  const spark = hist.length >= 2 ? (() => {
    const W = 300, H = 60, max = Math.max(0.05, ...hist.map(([, v]) => v));
    const pts = hist.map(([, v], i) => `${((i / (hist.length - 1)) * W).toFixed(1)},${(H - (v / max) * (H - 6) - 3).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Evolución del dominio en los últimos ${hist.length} días con estudio"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  })() : '<p class="suave peque" style="margin:0">La curva aparece cuando estudies dos días distintos.</p>';
  const tipos = Object.entries(d.porTipo).filter(([, x]) => x.n >= 5);
  main.innerHTML = `
    <div class="tarjeta preparador">
      <p class="voz">Fase ${d.fase} de 4 · ${esc(FASES[d.fase][0])}</p>
      <p style="margin:0">${esc(FASES[d.fase][1])}</p>
      <p class="suave peque" style="margin:8px 0 0">${E.ajustes.fecha ? 'Calculada con tu fecha de examen.' : 'Sin fecha de examen: la fase sale de las vueltas que has marcado a los temas de prioridad 1 y 2. Con fecha (en Ajustes) se reparte por calendario.'}</p>
    </div>
    <div class="rejilla cifras" style="margin-top:12px">
      <div class="cifra"><b class="num">${pc(d.domExamen, 1)}</b><span>del examen dominado hoy</span></div>
      <div class="cifra"><b class="num">${fmt(d.previstas)}/${NEXAMEN}</b><span>preguntas que hoy sabrías</span></div>
      <div class="cifra"><b class="num">${pc(d.global30)}</b><span>de aciertos en 30 días</span></div>
      <div class="cifra"><b class="num">${d.ultSim ? pc(d.ultSim.neta / d.ultSim.max) : '—'}</b><span>último simulacro (neta)</span></div>
    </div>
    <p class="suave peque" style="margin-top:8px">«Dominado» no es lo que acertaste alguna vez, sino lo que hoy recordarías: cada pregunta cuenta según la probabilidad de acordarte (FSRS) y vale 0 si la última vez la fallaste. Cada tema pesa lo que pesó en los exámenes de 2018 a 2025. No incluye lo que acertarías por descarte.</p>
    <div class="seccion"><h2>Evolución</h2></div>
    <div class="tarjeta">${spark}</div>
    <div class="seccion"><h2>Qué hacer, por orden</h2></div>
    ${d.consejos.length ? d.consejos.map((c) => `<div class="tarjeta consejo n${c.nivel}"><h3>${esc(c.titulo)}</h3><p>${esc(c.texto)}</p><div class="botones" style="align-items:center"><a class="boton peque ${c.nivel === 1 ? 'primario' : ''}" href="${c.accion[1]}">${esc(c.accion[0])}</a><span class="suave peque">Fuente: ${esc(c.fuente)}</span></div></div>`).join('') : '<p class="vacio">Nada urgente. Sigue con tu plan de hoy.</p>'}
    <div class="seccion"><h2>Por bloque: dominio frente a peso</h2></div>
    <div class="tarjeta"><div class="barras">${porBloque.map(({ b, peso, dom }) => `<div class="barra-fila"><span class="et"><b>${b.id}</b> ${esc(b.nombre)} <span class="suave peque">· ${fmt(100 * peso, 1)} % del examen</span></span><span class="v">${pc(dom)}</span><span class="barra ok"><i style="width:${100 * dom}%"></i></span></div>`).join('')}</div></div>
    <div class="seccion"><h2>Dónde te juegas más preguntas</h2></div>
    <p class="suave peque">Preguntas del examen (de ${NEXAMEN}) que aún no tienes aseguradas en cada tema: su peso por lo que te falta por dominar.</p>
    <div class="lista">${juego.map((x) => `<a class="fila-tema" href="#/tema/${x.t.id}"><span class="id">${x.t.id}</span><span><span class="t">${esc(x.t.titulo)}</span><span class="sub">${chipEstado(x)}<span>${x.vistas ? `aciertas ${pc(x.acierto)} · dominas ${pc(x.dom)}` : 'sin empezar'}</span></span></span><span class="peso num">${fmt(x.enJuego, 1)}<small>en juego</small></span></a>`).join('')}</div>
    <div class="seccion"><h2>Los 45 temas</h2></div>
    <div class="mapa-temas">${d.temas.map((x) => `<a href="#/tema/${x.t.id}" class="mt ${x.estado.replace(' ', '-')}" title="${esc(x.t.titulo)}">${x.t.id}</a>`).join('')}</div>
    <p class="suave peque leyenda"><span class="mt nuevo">·</span> sin empezar <span class="mt flojo">·</span> flojo (menos del 60 % de aciertos) <span class="mt en-marcha">·</span> en marcha <span class="mt dominado">·</span> dominado</p>
    ${tipos.length ? `<div class="seccion"><h2>Por tipo de pregunta (30 días)</h2></div>
    <div class="tarjeta"><div class="barras">${tipos.map(([k, x]) => `<a class="barra-fila" href="#/test/plan/tipo-${k}"><span class="et">${esc(ETQ_TIPO[k])} <span class="suave peque">· ${x.n} respuestas</span></span><span class="v">${pc(x.acierto)}</span><span class="barra ${x.acierto >= (d.global30 || 0) ? 'ok' : ''}"><i style="width:${100 * (x.acierto || 0)}%"></i></span></a>`).join('')}</div>
    <p class="suave peque" style="margin:10px 0 0">Media de todas: ${pc(d.global30)}. Toca un tipo para practicarlo.</p></div>` : ''}
    <div class="rejilla dos" style="margin-top:12px">
      <div class="tarjeta"><h3>Test y supuestos</h3><p style="margin:0">Test: <b>${pc(d.test.acierto)}</b> (${d.test.n}) · Supuestos: <b>${pc(d.sup.acierto)}</b> (${d.sup.n})</p><p class="suave peque" style="margin:6px 0 0">Los supuestos son el 36 % del examen.</p></div>
      <div class="tarjeta"><h3>Preguntas que el tribunal repite</h3><p style="margin:0"><b>${d.repDominadas}</b> de ${d.repetidas.length} dominadas</p><a class="boton peque" href="#/test/plan/repetidas" style="margin-top:8px">Practicarlas</a></div>
      <div class="tarjeta"><h3>Se te resisten</h3><p style="margin:0"><b>${d.resistentes.length}</b> preguntas falladas dos veces o más</p>${d.resistentes.length ? '<a class="boton peque" href="#/test/plan/resistentes" style="margin-top:8px">Atacarlas</a>' : ''}</div>
      <div class="tarjeta"><h3>Informática</h3><p style="margin:0">${d.cuotaVI === null ? 'Sin datos de las dos últimas semanas.' : `Le dedicas el <b>${pc(d.cuotaVI)}</b> de tus respuestas; pesa el 20,4 %.`}</p><a class="boton peque" href="#/test/plan/ofimatica" style="margin-top:8px">Practicar</a></div>
    </div>`;
}
function saludo() {
  const h = new Date().getHours();
  return h < 7 ? 'Buenas noches.' : h < 14 ? 'Buenos días.' : h < 21 ? 'Buenas tardes.' : 'Buenas noches.';
}

function vMas(main) {
  cabecera('Más');
  main.innerHTML = `<div class="lista">${[['foco', 'Modo foco', 'Pomodoro, ruido de fondo y pantalla siempre encendida'], ['preparador', 'Preparador', 'Diagnóstico, puntos flojos y qué hacer'], ['simulacro', 'Simulacro', 'Una convocatoria entera con cronómetro'], ['supuesto', 'Supuestos prácticos', 'Un caso real entero: sus 20 preguntas en orden'], ['plan', 'Plan de estudio', 'Prioridades, semana tipo y vueltas'], ['chuletario', 'Chuletario', 'Plazos, cifras y mayorías'], ['leyes', 'Leyes', 'Texto vigente del BOE, con buscador'], ['vigia', 'Vigía del BOE', 'Cambios de ley de cada día que tocan tu examen'], ['cambios', 'Cambios en tu temario', 'Lo que ha cambiado por ley desde su edición'], ['analisis', 'Análisis de exámenes', 'Peso de cada tema y qué se repite'], ['ajustes', 'Ajustes', 'Fecha, aspecto, copia del progreso e instalar']]
    .map(([k, n, s]) => `<a class="fila-tema fila-mas" href="#/${k}" style="grid-template-columns:38px 1fr auto"><span class="ico">${icono(k)}</span><span><span class="t">${n}</span><span class="sub">${s}</span></span><span class="suave">›</span></a>`).join('')}</div>`;
}

function vTemas(main) {
  cabecera('Temas');
  const filtro = vTemas.filtro || 'fases';
  const lista = (b) => D.temas.filter((t) => t.bloque === b && (filtro === 'todos' || String(t.prioridad) === filtro));
  const fases = [...new Set(D.temas.map((t) => t.fase).filter(Boolean))].sort((a, b) => a - b);
  main.innerHTML = `
    <div class="opciones-fila" role="group" aria-label="Ordenar o filtrar">
      ${[['fases', 'Por fases (temario)'], ['todos', 'Por bloques'], ['1', 'Prioridad 1'], ['2', 'Prioridad 2'], ['3', 'Prioridad 3']].map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${filtro === k}">${n}</button>`).join('')}
    </div>
    ${filtro === 'fases' ? `<p class="suave peque" style="margin:10px 0 0">El orden de estudio del temario de Daniel Rodríguez, en 10 fases. ★ = tema estrella.</p>` + fases.map((f) => `<div class="cab-bloque"><h2>Fase ${f}</h2><span class="num">${pct(D.temas.filter((t) => t.fase === f).reduce((s, t) => s + (PT[t.id] || []).length, 0), D.preguntas.length, 1)} del examen</span></div><div class="lista">${ordenPlan().filter((t) => t.fase === f).map(filaTema).join('')}</div>`).join('') : D.bloques.map((b) => {
      const ts = lista(b.id); if (!ts.length) return '';
      const n = D.preguntas.filter((q) => q.tema.split('.')[0] === b.id).length;
      return `<div class="cab-bloque"><h2>Bloque ${b.id} · ${esc(b.nombre)}</h2><span class="num">${pct(n, D.preguntas.length, 1)}</span></div><div class="lista">${ts.map(filaTema).join('')}</div>`;
    }).join('')}
    <p class="suave peque" style="margin-top:14px">El porcentaje es el peso del tema en las 1.115 preguntas de las 9 convocatorias de 2018 a 2025. La barra: verde, acertadas; rojo, falladas (último intento). Los dos puntos: 1.ª y 2.ª vuelta.</p>`;
  $$('[data-f]', main).forEach((b) => (b.onclick = () => { vTemas.filtro = b.dataset.f; pintar(); }));
}

function vTema(main, [tid, pest, ancla]) {
  const t = T[tid];
  if (!t) { location.hash = '#/temas'; return; }
  pest = pest || 'temario';
  cabecera(`Tema ${t.id}`, { atras: '#/temas' });
  const ids = PT[tid] || [];
  const e = estadoTema(tid);
  const v = E.vueltas[tid] || {};
  const g = t.guia_datos;
  const porConv = D.convocatorias.map((c) => [c.id, ids.filter((id) => Q[id].conv === c.id).length]);
  const maxConv = Math.max(1, ...porConv.map((x) => x[1]));
  const arts = {}; ids.forEach((id) => (Q[id].arts || []).forEach((a) => (arts[a] = (arts[a] || 0) + 1)));
  const topArts = Object.entries(arts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const secs = Object.entries(D.novedades).filter(([sid, s]) => /^\d/.test(sid) && s.temas.includes(tid)).map(([sid]) => sid);
  const recientes = novedadesRecientes().filter(([, s]) => s.temas.includes(tid)).map(([sid]) => sid);
  // Aviso de cambio de ley arriba del todo en Resumen, Guía y Esquema: el material del ECAP es anterior.
  const avisoReciente = recientes.length ? `<div class="nota-aviso" style="margin:0 0 10px"><b>Este tema ha cambiado por ley después de tu material.</b> Lo que digan la guía y el esquema sobre estos puntos está superado: manda lo de abajo.</div>${recientes.map((sid) => seccionNovedad(sid, pest === 'resumen')).join('')}` : '';
  const enSup = ids.filter((id) => Q[id].parte !== 'T').length;
  const vt = vigiaDeTema(tid);
  const avisoVigia = vt.length ? `<a class="nota-aviso" href="#/vigia" style="display:block;margin:0 0 10px;color:inherit"><b>El BOE ha cambiado ${vt.length === 1 ? 'una norma' : `${vt.length} artículos`} de este tema</b> después de tu copia de las leyes: ${vt.slice(0, 3).map((a) => esc(a.c + (a.art ? ' ' + a.art.replace('Artículo', 'art.') : ''))).join(', ')}. Tócalo para ver qué cambia.</a>` : '';
  const nuevo26 = NUEVO_2026[tid] ? `<div class="nota-aviso" style="margin:0 0 10px"><b>Nuevo en el programa de 2026:</b> ${esc(NUEVO_2026[tid])} Aún no ha caído en ningún examen, así que no hay preguntas reales: estúdialo en el temario.</div>` : '';
  let cuerpo = '';
  if (pest === 'resumen') {
    cuerpo = `
      ${avisoVigia}${nuevo26}${avisoReciente}
      ${t.programa ? `<p class="suave"><b>Programa oficial:</b> ${esc(t.programa)}</p>` : ''}
      <div class="rejilla cifras">
        <div class="cifra"><b class="num" data-cuenta="${ids.length}">${ids.length}</b><span>preguntas en 9 convocatorias</span></div>
        <div class="cifra"><b class="num">${fmt(100 * pesoTema(tid), 1)} %</b><span>del examen · ${esc(g.ranking || '—')}</span></div>
        <div class="cifra"><b class="num">${enSup}</b><span>en supuestos prácticos</span></div>
        <div class="cifra"><b class="num">${e.vistas ? pct(e.bien, e.vistas) : '—'}</b><span>tus aciertos (${e.vistas}/${e.total} vistas)</span></div>
      </div>
      ${t.nivel_txt ? `<p class="suave peque" style="margin-top:12px"><b>Prioridad ${t.prioridad}:</b> ${esc(t.nivel_txt)}</p>` : ''}
      ${leyesTema(t)}
      <div class="tarjeta" style="margin-top:12px">
        <h3>Practicar este tema</h3>
        <div class="botones">
          <a class="boton primario" href="#/test/tema/${tid}/10">10 preguntas</a>
          <a class="boton" href="#/test/tema/${tid}/todas">Todas (${e.total})</a>
          <a class="boton" href="#/test/tema/${tid}/nuevas">Sin ver (${e.total - e.vistas})</a>
          <a class="boton" href="#/test/tema/${tid}/falladas" ${e.mal ? '' : 'aria-disabled="true"'}>Falladas (${e.mal})</a>
        </div>
        <div class="botones" style="margin-top:12px">
          <button class="chip" id="v1" aria-pressed="${!!v.v1}">1.ª vuelta hecha</button>
          <button class="chip" id="v2" aria-pressed="${!!v.v2}">2.ª vuelta hecha</button>
        </div>
      </div>
      ${secs.length ? `<div class="seccion"><h2>Ojo: preceptos reformados</h2></div><p class="suave peque">Según «Novedades normativas y huecos del temario»: lo que ha cambiado respecto de los manuales antiguos.</p>${secs.map(seccionNovedad).join('')}` : ''}
      <div class="seccion"><h2>Preguntas por convocatoria</h2></div>
      <div class="tarjeta"><div class="barras">${porConv.map(([c, n]) => `<div class="barra-fila"><span class="et">${esc(convNombre(c))}</span><span class="v">${n}</span><span class="barra"><i style="width:${(100 * n) / maxConv}%"></i></span></div>`).join('')}</div></div>
      ${topArts.length ? `<div class="seccion"><h2>Artículos que más caen</h2></div><div class="tarjeta"><div class="barras">${topArts.map(([a, n]) => `<div class="barra-fila"><span class="et">${esc(a)}</span><span class="v">${n}</span><span class="barra"><i style="width:${(100 * n) / topArts[0][1]}%"></i></span></div>`).join('')}</div><p class="suave peque" style="margin:10px 0 0">Artículos citados expresamente en el enunciado.</p></div>` : ''}`;
  } else if (pest === 'temario') {
    if (!TD) { cuerpo = '<p class="vacio">Cargando el temario…</p>'; cargarTemario().then(() => { if (ruta().vista === 'tema') { pintar.mantenerScroll = true; pintar(); } }); }
    else if (!TD.temas[tid]) cuerpo = '<p class="vacio">Este tema no está en el temario de Daniel Rodríguez.</p>';
    else {
      cuerpo = `${avisoVigia}${nuevo26}${avisoReciente}${leyesTema(t)}${resumenApartados(tid)}<p class="suave peque">Temario de Daniel Rodríguez Oposiciones · fase ${TD.temas[tid].fase} de 10${TD.temas[tid].estrella ? ' · tema estrella' : ''}. Lo que haya cambiado por ley después de su edición va corregido en amarillo.</p>${temarioHTML(tid)}`;
      if (ancla) setTimeout(() => { const el = document.getElementById(`ap-${ancla}`) || document.getElementById(`b-${ancla}`); if (el) { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); } }, 30);
    }
  } else if (pest === 'guia') cuerpo = avisoVigia + nuevo26 + avisoReciente + bloquesDoc(D.documentos[`guia:${tid}`]);
  else if (pest === 'esquema') cuerpo = avisoVigia + nuevo26 + avisoReciente + bloquesDoc(D.documentos[`esquema:${tid}`]);
  else if (pest === 'preguntas') {
    cuerpo = `<p class="suave peque">Las ${ids.length} preguntas reales de este tema, de la más reciente a la más antigua. Toca una para ver la respuesta oficial.</p>
      <div class="lista">${ids.slice().sort((a, b) => Q[b].conv.localeCompare(Q[a].conv)).map((id) => {
        const q = Q[id]; const u = ultimo(id);
        return `<details class="caso" style="border:0;border-top:1px solid var(--line);border-radius:0;margin:0"><summary style="color:var(--ink);font-weight:500">${u ? (u[2] ? '<span class="chip ok">✓</span> ' : '<span class="chip mal">✗</span> ') : ''}${esc(q.enun.length > 150 ? q.enun.slice(0, 150) + '…' : q.enun)}<br><span class="suave peque">${esc(convNombre(q.conv))} · ${PARTE[q.parte]}${q.reserva ? ' (reserva)' : ''} · n.º ${q.n}</span></summary>
          <div class="texto">${q.enun.length > 150 ? `<p>${enunHTML(q)}</p>` : ''}<ol class="ops" style="gap:6px">${q.ops.map((o, i) => `<li class="op ${esBuena(q, i) ? 'bien' : ''}" style="cursor:default"><span class="letra">${LETRAS[i]}</span><span>${esc(o)}</span></li>`).join('')}</ol>
          ${q.anulada ? '<p class="nota-aviso"><b>Anulada</b> por el tribunal en la plantilla definitiva.</p>' : ''}${q.sin_plantilla ? '<p class="nota-aviso"><b>Sin plantilla:</b> no hay plantilla oficial de esta convocatoria entre tus archivos.</p>' : ''}${q.exp ? explicacionHTML(q) : ''}</div></details>`;
      }).join('')}</div>`;
  }
  main.innerHTML = `
    <header class="cab-tema">
      <p class="ceja">Bloque ${t.bloque} · ${esc(D.bloques.find((b) => b.id === t.bloque).nombre)}</p>
      <h2>${esc(t.titulo)}</h2>
      <div class="chips">${chipPrioridad(t)}<span class="chip num">${fmt(100 * pesoTema(tid), 1)} % del examen</span>${TD && TD.temas[tid] && TD.temas[tid].estrella ? '<span class="chip aviso">★ Tema estrella</span>' : ''}</div>
    </header>
    <div class="segmentos" role="tablist">${[['temario', 'Temario'], ['resumen', 'Resumen'], ['guia', 'Guía'], ['esquema', 'Esquema'], ['preguntas', 'Preguntas']].map(([k, n]) => `<button role="tab" aria-selected="${pest === k}" data-p="${k}">${n}</button>`).join('')}</div>
    ${cuerpo}`;
  $$('[data-p]', main).forEach((b) => (b.onclick = () => history.replaceState(null, '', `#/tema/${tid}/${b.dataset.p}`) || pintar()));
  const vuelta = (k) => () => { const x = (E.vueltas[tid] = E.vueltas[tid] || {}); x[k] = x[k] ? null : Date.now(); guardar(); pintar.mantenerScroll = true; pintar(); };
  if ($('#v1', main)) { $('#v1', main).onclick = vuelta('v1'); $('#v2', main).onclick = vuelta('v2'); }
}

// ----------------------------------------------------------------- test
function vPracticar(main) {
  cabecera('Test');
  const c = vPracticar.conf || (vPracticar.conf = { ambito: 'p1', n: '20', filtro: 'todas' });
  const ambitos = [['todo', 'Todo el temario'], ['p1', 'Prioridad 1'], ['p2', 'Prioridad 2'], ['p3', 'Prioridad 3'], ...D.bloques.map((b) => ['b' + b.id, `Bloque ${b.id}`]), ['supuestos', 'Solo supuestos'], ['repetidas', 'Con aviso de norma reformada']];
  const pool = poolTest(c.ambito, c.filtro);
  main.innerHTML = `
    <div class="tarjeta">
      <div class="campo"><span class="etq">Qué entra</span><div class="opciones-fila">${ambitos.map(([k, n]) => `<button class="chip" data-a="${k}" aria-pressed="${c.ambito === k}">${n}</button>`).join('')}</div></div>
      <div class="campo"><span class="etq">Qué preguntas</span><div class="opciones-fila">${[['todas', 'Todas'], ['nuevas', 'Sin ver'], ['falladas', 'Falladas']].map(([k, n]) => `<button class="chip" data-fi="${k}" aria-pressed="${c.filtro === k}">${n}</button>`).join('')}</div></div>
      <div class="campo"><span class="etq">Cuántas</span><div class="opciones-fila">${['10', '20', '40', '70'].map((k) => `<button class="chip" data-n="${k}" aria-pressed="${c.n === k}">${k}</button>`).join('')}</div></div>
      <p class="suave peque">${fmt(pool.length)} preguntas disponibles. Corrección al momento. Las anuladas no entran. Todas se corrigen con la plantilla definitiva del tribunal.</p>
      <a class="boton primario ancho" href="#/test/libre" ${pool.length ? '' : 'aria-disabled="true"'}>Empezar</a>
    </div>
    <div class="seccion"><h2>Por tema</h2><a class="mas" href="#/temas">Ver todos</a></div>
    <div class="lista">${ordenPlan().slice(0, 10).map(filaTema).join('')}</div>
    <div class="seccion"><h2>Simulacro</h2></div>
    <div class="rejilla dos"><div class="tarjeta"><h3>Simulacro</h3><p class="suave">Una convocatoria entera con cronómetro y la nota calculada como en el examen.</p><a class="boton" href="#/simulacro">Preparar un simulacro</a></div>
    <div class="tarjeta"><h3>Supuesto completo</h3><p class="suave">Uno de los 18 casos reales, entero: lees el caso y respondes sus 20 preguntas en orden.</p><a class="boton" href="#/supuesto">Elegir un supuesto</a></div></div>`;
  $$('[data-a]', main).forEach((b) => (b.onclick = () => { c.ambito = b.dataset.a; pintar.mantenerScroll = true; pintar(); }));
  $$('[data-fi]', main).forEach((b) => (b.onclick = () => { c.filtro = b.dataset.fi; pintar.mantenerScroll = true; pintar(); }));
  $$('[data-n]', main).forEach((b) => (b.onclick = () => { c.n = b.dataset.n; pintar.mantenerScroll = true; pintar(); }));
}
function poolTest(ambito, filtro) {
  let ids = D.preguntas.filter(corregible).map((q) => q.id);
  if (/^p\d$/.test(ambito)) ids = ids.filter((id) => T[Q[id].tema].prioridad === +ambito[1]);
  else if (ambito.startsWith('b')) ids = ids.filter((id) => Q[id].tema.split('.')[0] === ambito.slice(1));
  else if (ambito === 'supuestos') ids = ids.filter((id) => Q[id].parte !== 'T');
  else if (ambito === 'repetidas') ids = ids.filter((id) => Q[id].avisos);
  else if (ambito.startsWith('tema:')) ids = ids.filter((id) => Q[id].tema === ambito.slice(5));
  if (filtro === 'nuevas') ids = ids.filter((id) => !ultimo(id));
  if (filtro === 'falladas') ids = ids.filter((id) => { const u = ultimo(id); return u && !u[2]; });
  return ids;
}
function vTest(main, args) {
  // #/test/libre · #/test/tema/III.3/10|todas|nuevas|falladas · #/test/sesion (en curso)
  if (args[0] === 'libre') {
    const c = vPracticar.conf || { ambito: 'p1', n: '20', filtro: 'todas' };
    const ids = barajar(poolTest(c.ambito, c.filtro)).slice(0, +c.n);
    if (!ids.length) { location.hash = '#/practicar'; return; }
    sesion = { modo: 'test', ids, i: 0, resp: {}, volver: '#/practicar', titulo: 'Test' };
    history.replaceState(null, '', '#/test/sesion'); return pintar();
  }
  if (args[0] === 'tema') {
    const tid = args[1], k = args[2] || '10';
    const filtro = ['nuevas', 'falladas'].includes(k) ? k : 'todas';
    let ids = barajar(poolTest('tema:' + tid, filtro));
    if (k === '10') ids = ids.slice(0, 10);
    if (!ids.length) { aviso(k === 'falladas' ? 'No tienes falladas en este tema' : 'No quedan preguntas sin ver'); history.replaceState(null, '', `#/tema/${tid}`); return pintar(); }
    sesion = { modo: 'test', ids, i: 0, resp: {}, volver: `#/tema/${tid}`, titulo: `Test ${tid}` };
    history.replaceState(null, '', '#/test/sesion'); return pintar();
  }
  if (args[0] === 'plan') {
    // tareas del preparador: repaso, tema, refuerzo, ofimatica, resistentes, repetidas, supuestos, tipo-…, inteligente
    const clave = args[1] || 'inteligente';
    const ids = idsPara(clave, diagnostico());
    const titulos = { repaso: 'Repaso', tema: 'Tema del plan', refuerzo: 'Refuerzo', ofimatica: 'Informática', resistentes: 'Se te resisten', repetidas: 'Repetidas del tribunal', supuestos: 'Supuestos', inteligente: 'Entrenamiento inteligente' };
    if (!ids.length) { aviso('No hay preguntas pendientes para eso ahora mismo'); history.replaceState(null, '', '#/'); return pintar(); }
    sesion = { modo: clave === 'repaso' ? 'repaso' : 'test', ids, i: 0, resp: {}, volver: '#/', titulo: titulos[clave] || `Practicar ${ETQ_TIPO[clave.slice(5)] || ''}`, clave };
    history.replaceState(null, '', '#/test/sesion'); return pintar();
  }
  if (!sesion) { location.hash = '#/practicar'; return; }
  pintarPregunta(main);
}
function pintarPregunta(main) {
  const s = sesion;
  if (s.i >= s.ids.length) return pintarFinSesion(main);
  const id = s.ids[s.i], q = Q[id], r = s.resp[id];
  cabecera(s.titulo, { atras: s.volver, extra: `<span class="num">${s.i + 1}/${s.ids.length}</span>` });
  const hechas = Object.keys(s.resp).length;
  const bien = Object.values(s.resp).filter((x) => x.ok).length;
  main.innerHTML = `
    <div class="progreso-test"><span class="barra"><i style="width:${(100 * s.i) / s.ids.length}%"></i></span><span class="num">${hechas ? `${bien}/${hechas} bien` : ''}</span></div>
    <div class="q">
      <div class="q-meta">${metaPregunta(q)}</div>
      ${casoSupuesto(q)}
      ${q.encadenada ? '<p class="suave peque">Pregunta encadenada: se apoya en el caso y en las preguntas anteriores del supuesto.</p>' : ''}
      <p class="q-enun">${enunHTML(q)}</p>
      <ol class="ops">${q.ops.map((o, i) => {
        let cls = '';
        if (r) cls = esBuena(q, i) ? 'bien' : i === r.elegida ? 'mal' : '';
        return `<li><button class="op ${cls}" data-i="${i}" ${r ? 'disabled' : ''}><span class="letra">${LETRAS[i]}</span><span>${esc(o)}</span>${cls === 'bien' ? '<span class="marca-ok" aria-label="Respuesta correcta">✓</span>' : cls === 'mal' ? '<span class="marca-mal" aria-label="Tu respuesta">✗</span>' : ''}</button></li>`;
      }).join('')}</ol>
      ${r ? `<div class="resultado ${q.desfasada ? '' : r.ok ? 'bien' : 'mal'}">${q.desfasada ? 'No puntúa: con la norma de hoy ninguna opción es correcta. Abajo tienes el dato actualizado.'
        : r.ok ? (q.exp && q.exp.hoy && q.exp.hoy.motivo === 'ley' ? 'Correcta en ese examen, pero ojo: la ley ha cambiado.' : r.dude ? 'Correcta, pero con duda: volverá antes.' : 'Correcta.')
        : q.okOficial !== undefined ? `No. Hoy la correcta es la ${q.validas.map((x) => LETRAS[x]).join(') o la ')}).` : `No. La respuesta oficial es la ${LETRAS[q.ok]}).`}</div>` : ''}
      ${r && q.provisional ? '<p class="suave peque" style="margin-top:10px">Respuesta de la plantilla <b>provisional</b> de ${esc(convNombre(q.conv))}: la definitiva podría cambiarla.</p>' : ''}
      ${r && q.avisos && !q.exp ? `<div class="nota-aviso"><b>Ojo, precepto reformado.</b> La respuesta marcada es la de la plantilla oficial de ${CONV[q.conv].anio}. Compruébala con la redacción vigente:</div>${q.avisos.map(seccionNovedad).join('')}` : ''}
      ${r && vigiaDePregunta(q.id).length ? `<div class="nota-aviso"><b>Ojo: el BOE ha cambiado el artículo que cita esta pregunta</b> (${vigiaDePregunta(q.id).map((a) => esc(a.c + ' ' + a.art.replace('Artículo', 'art.') + ', ' + fechaBOE(a.fecha))).join('; ')}). La respuesta oficial sigue siendo la de la plantilla; para el próximo examen, mira <a href="#/vigia">qué cambia</a>.</div>` : ''}
      ${r ? explicacionHTML(q) : ''}
      ${r && !r.ok ? ayudaFallo(q) : ''}
    </div>
    <div class="barra-q">
      ${r ? `<button class="boton primario" id="sig">${s.i + 1 < s.ids.length ? 'Siguiente' : 'Ver resultado'}</button>`
        : `<button class="boton" id="dudo" aria-pressed="${!!s.dudo}">${s.dudo ? 'Con duda ✓' : 'Tengo duda'}</button><button class="boton" id="saltar">Saltar</button>`}
    </div>`;
  $$('.op', main).forEach((b) => (b.onclick = () => responder(+b.dataset.i)));
  if ($('#sig', main)) $('#sig', main).onclick = siguiente;
  if ($('#dudo', main)) $('#dudo', main).onclick = () => { s.dudo = !s.dudo; pintar.mantenerScroll = true; pintarPregunta(main); };
  if ($('#saltar', main)) $('#saltar', main).onclick = () => { s.ids.push(s.ids.splice(s.i, 1)[0]); s.dudo = false; pintarPregunta(main); window.scrollTo(0, 0); };
}
function responder(i) {
  const s = sesion; const id = s.ids[s.i];
  if (s.resp[id]) return;
  const ok = registrar(id, i, s.modo, !!s.dudo);
  s.resp[id] = { elegida: i, ok, dude: !!s.dudo };
  s.dudo = false;
  TACTO(ok ? 'bien' : 'mal');
  pintarPregunta($('#main'));
  pintarNav('test');
  const r = $('.op.bien') || $('.resultado'); if (r) r.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function siguiente() { sesion.i++; pintarPregunta($('#main')); window.scrollTo(0, 0); }
// Tras un fallo: cuántas veces la has fallado, si el tribunal la repite y dónde lo explica tu material.
// Explicación de la respuesta oficial, con la cita literal de la norma o del temario (tools/explicar.py).
const ESTADO_EXP = { verificada: ['Comprobada con la fuente', 'ok'], parcial: ['Deducida de las fuentes', 'p2'], sin_fuente: ['Sin fuente exacta', 'aviso'], discrepa: ['Ojo: la fuente vigente dice otra cosa', 'mal'] };
// «Ley X, artículo N — https://…» → nombre de la fuente + enlace a la página oficial.
// ley («BOE-A-…#a21», de tools/leyes.py): enlace al artículo dentro de la app, en la sección Leyes.
function refHTML(r, ley) {
  const m = /^(.*?)\s*—\s*(https?:\/\/\S+)\s*$/.exec(r || '');
  const leer = ley && ley.includes('#') ? ` · <a class="leer-art" href="#/leyes/${ley.split('#').map(esc).join('/')}">Leer el artículo</a>` : '';
  return (m ? `${esc(m[1])} · <a href="${esc(m[2])}" target="_blank" rel="noopener">ver la fuente</a>` : esc(r || '')) + leer;
}
// Ley cambiada después del examen (exp.hoy con motivo «ley»): lo que valía en ESE examen y lo que vale para el PRÓXIMO.
function avisoLeyHTML(q) {
  const h = q.exp && q.exp.hoy;
  if (!h || h.motivo !== 'ley' || q.ok === null) return '';
  const c = CONV[q.conv] || {};
  const examen = `${q.academia ? 'el simulacro de' : 'el examen de'} ${convNombre(q.conv)}${c.examen ? ` (${c.examen})` : ''}`;
  const lista = (ls) => ls.map((l) => `la ${l})`).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const ahora = h.letras.length ? `ahora sería ${lista(h.letras)}` : 'ahora no valdría ninguna de estas opciones';
  const txt = h.texto.replace(/^(actualizada|corregida)\s*:\s*/i, '').replace(/^./, (x) => x.toUpperCase());
  return `<div class="actualizada"><b>En ${esc(examen)}, la correcta es la ${LETRAS[q.ok]}). Pero la ley ha cambiado y ${ahora}.</b>
    <span>${esc(txt)}</span><span class="proximo">Para el próximo examen, quédate con lo de ahora.</span></div>`;
}
function explicacionHTML(q) {
  const x = q.exp;
  if (!x) return '<p class="suave peque" style="margin-top:12px">La explicación de esta pregunta aún está en preparación.</p>';
  // La correcta es siempre la de la plantilla oficial. Si la ley cambió después del examen, se avisa aparte.
  const h = x.hoy && x.hoy.motivo === 'ley' ? x.hoy : null;
  const oficial = LETRAS[q.ok];
  const [etq, cls] = h ? ['Ley cambiada después del examen', 'aviso'] : x.estado === 'discrepa' ? ['Explicación en revisión', 'aviso'] : ESTADO_EXP[x.estado] || ['', ''];
  const desc = Object.entries(x.descartes || {}).sort();
  const titulo = h ? `Por qué en ese examen era la ${oficial})` : `Por qué es la ${oficial})`;
  // Informática: el paso práctico («Pruébalo en tu PC: …») va aparte, para hacerlo con el ordenador delante.
  const [cuerpo, prueba] = x.texto.split(/\s*Pruébalo en tu PC:\s*/);
  return `<div class="tarjeta explicacion">${avisoLeyHTML(q)}<p class="voz">${titulo}</p><p>${esc(cuerpo)}</p>
    ${prueba ? `<p class="pruebalo"><b>Pruébalo en tu PC</b>${esc(prueba)}</p>` : ''}
    ${x.cita ? `<blockquote>${esc(x.cita)}<cite>${refHTML(x.ref, x.ley)}</cite></blockquote>` : x.ref ? `<p class="suave peque">Fuente: ${refHTML(x.ref, x.ley)}</p>` : ''}
    ${x.cita2 ? `<blockquote>${esc(x.cita2)}<cite>${refHTML(x.ref2, x.ley2)}</cite></blockquote>` : ''}
    ${desc.length ? `<details class="descartes"><summary>Por qué no las otras</summary><ul>${desc.map(([l, m]) => `<li><b>${l})</b> ${esc(m)}</li>`).join('')}</ul></details>` : ''}
    ${x.nota ? `<p class="nota-aviso">${esc(x.nota)}</p>` : ''}
    <p class="peque" style="margin:8px 0 0"><span class="chip ${cls}">${etq}</span></p></div>`;
}
function ayudaFallo(q) {
  const fallos = (E.intentos[q.id] || []).filter((x) => !x[2]).length;
  const ap = apartadoDe(q.id);
  const pistas = ap || (q.exp && q.exp.estado === 'verificada') ? [] : pistasGuia(q);
  const extra = [];
  if (fallos >= 2) extra.push(`Es la ${fallos}.ª vez que la fallas: volverá pronto en el repaso.`);
  if (q.repetida) extra.push('El tribunal la ha repetido en otra convocatoria: merece la pena fijarla.');
  if ((q.tipos || []).includes('plazo')) extra.push('Es de plazos: compruébala también en el chuletario.');
  if (!pistas.length && !extra.length && !ap) return '';
  return `<div class="tarjeta ayuda"><p class="voz">Tu preparador</p>${extra.map((x) => `<p>${esc(x)}</p>`).join('')}
    ${ap ? `<p><b>Está en tu temario:</b> tema ${esc(ap.tema)}, apartado «${esc(ap.titulo)}».</p><a class="boton peque primario" href="#/tema/${ap.tema}/temario/${ap.b}">Abrir ese apartado</a>` : ''}
    ${pistas.length ? `<p style="margin-bottom:6px"><b>Lo más parecido en tu material del tema ${esc(T[q.tema].id)}:</b></p>${pistas.map((p) => `<blockquote>${esc(p.txt.length > 420 ? p.txt.slice(0, 420) + '…' : p.txt)}<cite>${p.nombre} del tema</cite></blockquote>`).join('')}<a class="boton peque" href="#/tema/${q.tema}/guia">Abrir la guía del tema</a>` : ''}</div>`;
}
// Lectura del preparador al acabar un test: qué ha pasado y qué hacer ahora.
function lecturaSesion(s, res) {
  const out = [];
  const mal = res.filter(([, r]) => !r.ok).map(([id]) => id);
  if (!res.length) return out;
  const porTema = {};
  for (const [id, r] of res) { const t = Q[id].tema; (porTema[t] = porTema[t] || { b: 0, m: 0 })[r.ok ? 'b' : 'm']++; }
  const peor = Object.entries(porTema).filter(([, x]) => x.b + x.m >= 3 && x.b / (x.b + x.m) < 0.5).sort((a, b) => b[1].m - a[1].m)[0];
  if (peor) out.push(`En ${peor[0]} (${esc(T[peor[0]].titulo)}) has fallado ${peor[1].m} de ${peor[1].b + peor[1].m}: <a href="#/tema/${peor[0]}/guia">repasa su guía</a> antes de seguir con preguntas.`);
  const tiposMal = {}; mal.forEach((id) => (Q[id].tipos || []).forEach((t) => (tiposMal[t] = (tiposMal[t] || 0) + 1)));
  const [tipo, n] = Object.entries(tiposMal).filter(([t]) => t !== 'ofimática').sort((a, b) => b[1] - a[1])[0] || [];
  if (tipo && n >= 2 && n / mal.length >= 0.5) out.push(`${n} de tus ${mal.length} fallos son de ${ETQ_TIPO[tipo]}: <a href="#/chuletario">mira el chuletario</a> y <a href="#/test/plan/tipo-${tipo}">practícalos aparte</a>.`);
  const pct_ = (res.length - mal.length) / res.length;
  if (pct_ >= 0.85 && res.length >= 10) out.push('Muy bien: por encima del 85 %. El repaso irá espaciando estas preguntas.');
  else if (mal.length) out.push(`Tus ${mal.length} ${mal.length === 1 ? 'fallo vuelve' : 'fallos vuelven'} en el repaso: ${mal.length === 1 ? 'aparecerá' : 'aparecerán'} pronto, cuando más rinde volver a verlos.`);
  const sig = planDeHoy(diagnostico()).tareas.find((t) => !t.hecha);
  if (sig) out.push(`Lo siguiente de tu plan de hoy: <a href="${sig.href || `#/test/plan/${sig.clave}`}">${esc(sig.titulo)}</a>.`);
  return out;
}
function pintarFinSesion(main) {
  const s = sesion;
  const res = Object.entries(s.resp);
  const bien = res.filter(([, r]) => r.ok).length;
  const mal = res.filter(([, r]) => !r.ok).map(([id]) => id);
  if (s.clave && !s.marcada && res.length) { s.marcada = true; marcarHecha(s.clave); }
  if (res.length && !s.celebrada) { s.celebrada = true; if (bien / res.length >= 0.7) { setTimeout(confeti, 250); TACTO('fin'); } }
  cabecera(s.titulo, { atras: s.volver });
  const porTema = {};
  for (const [id, r] of res) { const t = Q[id].tema; (porTema[t] = porTema[t] || [0, 0])[r.ok ? 0 : 1]++; }
  const lectura = lecturaSesion(s, res);
  main.innerHTML = `
    <div class="tarjeta" style="text-align:center;margin-top:8px">
      <p class="suave">Resultado</p>
      <p style="font:500 3.2rem/1 var(--serif);margin:6px 0;letter-spacing:-.02em" class="num"><span data-cuenta="${bien}">${bien}</span>/${res.length}</p>
      <p class="suave">${pct(bien, res.length)} de aciertos · ${mal.length} ${mal.length === 1 ? 'fallo' : 'fallos'}</p>
    </div>
    ${lectura.length ? `<div class="tarjeta preparador" style="margin-top:12px"><p class="voz">Tu preparador</p>${lectura.map((x) => `<p>${x}</p>`).join('')}</div>` : ''}
    <div class="botones" style="margin-top:12px">
      ${mal.length ? '<button class="boton primario" id="rep">Repetir los fallos</button>' : ''}
      <a class="boton" href="${s.volver}">Terminar</a>
    </div>
    ${Object.keys(porTema).length > 1 ? `<div class="seccion"><h2>Por tema</h2></div><div class="tarjeta"><table><thead><tr><th>Tema</th><th class="n">Bien</th><th class="n">Mal</th></tr></thead><tbody>${Object.entries(porTema).sort().map(([t, [b, m]]) => `<tr><td><a href="#/tema/${t}">${t}</a> ${esc(T[t].titulo)}</td><td class="n">${b}</td><td class="n">${m}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  if ($('#rep', main)) $('#rep', main).onclick = () => { sesion = { modo: s.modo, ids: barajar(mal), i: 0, resp: {}, volver: s.volver, titulo: 'Repetir fallos' }; pintar(); };
}

// ----------------------------------------------------------------- repaso
function vRepaso(main) {
  cabecera('Repaso');
  const ahora = new Date();
  const pend = pendientes(ahora);
  const manana = new Date(); manana.setHours(24, 0, 0, 0);
  const semana = new Date(); semana.setDate(semana.getDate() + 7);
  const conTarjeta = Object.keys(E.fsrs).filter((id) => Q[id]);
  const proximas = (hasta) => conTarjeta.filter((id) => { const d = new Date(E.fsrs[id].due); return d > ahora && d <= hasta; }).length;
  const falladas = conTarjeta.filter((id) => { const u = ultimo(id); return u && !u[2]; });
  main.innerHTML = `
    <div class="tarjeta">
      <h3>${pend.length ? `${pend.length} ${pend.length === 1 ? 'pregunta toca' : 'preguntas tocan'} hoy` : 'Repaso al día'}</h3>
      <p class="suave">Cada pregunta que contestas vuelve cuando estás a punto de olvidarla. Si fallas, vuelve pronto; si aciertas, cada vez más tarde. (Repetición espaciada FSRS, objetivo: recordar el ${fmt(100 * (E.ajustes.retencion || 0.9))} %.)</p>
      <div class="botones"><button class="boton primario" id="empezar" ${pend.length ? '' : 'disabled'}>Repasar ${pend.length ? Math.min(pend.length, 50) : ''}</button>
      <button class="boton" id="fallos" ${falladas.length ? '' : 'disabled'}>Solo falladas (${falladas.length})</button></div>
    </div>
    <div class="rejilla cifras" style="margin-top:12px">
      <div class="cifra"><b class="num">${pend.length}</b><span>para hoy</span></div>
      <div class="cifra"><b class="num">${proximas(manana) - 0}</b><span>más hasta medianoche</span></div>
      <div class="cifra"><b class="num">${proximas(semana)}</b><span>en los próximos 7 días</span></div>
      <div class="cifra"><b class="num">${conTarjeta.length}</b><span>preguntas en el repaso</span></div>
    </div>
    ${!conTarjeta.length ? '<p class="vacio">Todavía no hay nada que repasar: haz un test y las preguntas entrarán aquí solas.</p>' : ''}`;
  const empezar = (ids, titulo) => { sesion = { modo: 'repaso', ids, i: 0, resp: {}, volver: '#/repaso', titulo }; location.hash = '#/test/sesion'; };
  $('#empezar', main).onclick = () => empezar(pend.sort((a, b) => new Date(E.fsrs[a].due) - new Date(E.fsrs[b].due)).slice(0, 50), 'Repaso');
  $('#fallos', main).onclick = () => empezar(barajar(falladas).slice(0, 50), 'Falladas');
}

// ----------------------------------------------------------------- simulacro
const TIEMPO_OFICIAL = 100; // minutos: portada oficial de 2019 (test + un supuesto)
function partesConv(cid, sup) {
  const qs = TD && TD.simulacro && cid === TD.simulacro.id ? TD.simulacro.preguntas.map((x) => Q[x.id]) : D.preguntas.filter((q) => q.conv === cid);
  const orden = (p, res) => qs.filter((q) => q.parte === p && q.reserva === res).sort((a, b) => a.n - b.n).map((q) => q.id);
  const partes = String(sup).startsWith('solo') ? [] : [{ p: 'T', ids: orden('T', false), res: orden('T', true) }];
  if (['S1', 'ambos', 'soloS1'].includes(sup)) partes.push({ p: 'S1', ids: orden('S1', false), res: orden('S1', true) });
  if (['S2', 'ambos', 'soloS2'].includes(sup)) partes.push({ p: 'S2', ids: orden('S2', false), res: orden('S2', true) });
  return partes;
}
function vSimulacro(main, args) {
  if (simu && !simu.fin && args[0] !== 'nuevo') return pintarSimu(main);
  if (simu && simu.fin) return pintarResultadoSimu(main);
  cabecera('Simulacro');
  const c = vSimulacro.conf || (vSimulacro.conf = { conv: '2025O', sup: 'S1', min: TIEMPO_OFICIAL });
  const convs = D.convocatorias.filter((x) => !D.preguntas.some((q) => q.conv === x.id && q.sin_plantilla));
  if (TD && TD.simulacro) convs.push(CONV[TD.simulacro.id]); else cargarTemario().then((t) => { if (t && ruta().vista === 'simulacro' && !simu) pintar(); });
  const hechos = (cid) => E.sims.filter((s) => s.conv === cid);
  main.innerHTML = `
    <div class="tarjeta">
      <div class="campo"><span class="etq">Convocatoria</span><div class="opciones-fila">${convs.map((x) => `<button class="chip" data-c="${x.id}" aria-pressed="${c.conv === x.id}">${esc(convNombre(x.id))}${hechos(x.id).length ? ' ✓' : ''}</button>`).join('')}</div></div>
      <div class="campo"><span class="etq">Segunda parte</span><div class="opciones-fila">${[['S1', 'Supuesto I'], ['S2', 'Supuesto II'], ['ambos', 'Los dos (práctica)'], ['no', 'Solo el test']].map(([k, n]) => `<button class="chip" data-s="${k}" aria-pressed="${c.sup === k}">${n}</button>`).join('')}</div></div>
      <div class="campo"><label for="min">Tiempo (minutos)</label><input id="min" type="number" inputmode="numeric" min="10" max="240" value="${c.min}"></div>
      <p class="suave peque">Como en la convocatoria de 2026 (<a href="https://www.boe.es/diario_boe/txt.php?id=${CONVOCATORIA.boe}" target="_blank" rel="noopener">BOE del 26-11-2026</a>): ${c.conv === '2018O' ? '60' : '70'} preguntas de test más 5 de reserva y <b>un supuesto a elegir entre dos</b>, de 20 preguntas más 5 de reserva, todo en 100 minutos. Cada error resta un tercio de un acierto y el blanco no resta. Cada parte vale 50 puntos y en cada una hay que sacar 25. Las de reserva solo cuentan si se anuló alguna de su parte.${c.sup === 'ambos' ? ' <b>Los dos supuestos no entran en el examen:</b> úsalo como práctica y sube el tiempo.' : ''}</p>
      <button class="boton primario ancho" id="ir">Empezar el simulacro</button>
    </div>
    <p class="suave peque" style="margin-top:10px">Las dos de 2025 son los exámenes del 23-5-2026 (ordinaria) y del 24-7-2026 (extraordinaria), con su plantilla definitiva del 8-9-2026.</p>
    ${E.sims.length ? `<div class="seccion"><h2>Tus simulacros</h2></div><div class="tarjeta"><table><thead><tr><th>Fecha</th><th>Convocatoria</th><th class="n">Neta</th><th class="n">%</th></tr></thead><tbody>${E.sims.slice().reverse().slice(0, 20).map((s) => `<tr><td class="num">${new Date(s.ts).toLocaleDateString('es-ES')}</td><td>${esc(convNombre(s.conv))} · ${esc(s.etq)}</td><td class="n">${fmt(s.neta, 2)}/${s.max}</td><td class="n">${pct(s.neta, s.max)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  $$('[data-c]', main).forEach((b) => (b.onclick = () => { c.conv = b.dataset.c; pintar.mantenerScroll = true; pintar(); }));
  $$('[data-s]', main).forEach((b) => (b.onclick = () => { c.sup = b.dataset.s; pintar.mantenerScroll = true; pintar(); }));
  $('#min', main).onchange = (e) => (c.min = Math.max(10, Math.min(240, +e.target.value || TIEMPO_OFICIAL)));
  $('#ir', main).onclick = () => {
    const partes = partesConv(c.conv, c.sup);
    const ids = partes.flatMap((p) => [...p.ids, ...p.res]);
    simu = { conv: c.conv, sup: c.sup, partes, ids, i: 0, resp: {}, marcadas: {}, inicio: Date.now(), limite: Date.now() + c.min * 60000, fin: null };
    if (location.hash !== '#/simulacro') location.hash = '#/simulacro'; else pintar();
  };
}
function pintarSimu(main) {
  const s = simu; const id = s.ids[s.i]; const q = Q[id];
  const reloj = () => {
    if (!s.limite) { const t = Date.now() - s.inicio, el = $('#reloj'); if (el) el.textContent = `${Math.floor(t / 60000)}:${String(Math.floor((t % 60000) / 1000)).padStart(2, '0')}`; return; }
    const resta = Math.max(0, s.limite - Date.now());
    const m = Math.floor(resta / 60000), sg = Math.floor((resta % 60000) / 1000);
    const el = $('#reloj'); if (el) { el.textContent = `${m}:${String(sg).padStart(2, '0')}`; el.classList.toggle('poco', resta < 5 * 60000); }
    if (!resta) terminarSimu();
  };
  const esSup = s.modo === 'supuesto';
  cabecera(esSup ? `${PARTE[s.partes[0].p]} · ${convNombre(s.conv)}` : `Simulacro ${convNombre(s.conv)}`, { extra: '<span class="reloj" id="reloj">—</span>' });
  const r = s.resp[id];
  // supuesto completo: el caso abierto en la primera pregunta y, como aconseja el análisis, las preguntas de un vistazo
  const vistazo = esSup && s.i === 0 ? `<details class="caso"><summary>Las ${s.partes[0].ids.length} preguntas de un vistazo (léelas antes que el caso)</summary><div class="texto"><ol>${s.partes[0].ids.map((x) => `<li>${esc(Q[x].enun)}</li>`).join('')}</ol></div></details>` : '';
  main.innerHTML = `
    <div class="q">
      <div class="q-meta"><span class="chip">${PARTE[q.parte]}${q.reserva ? ' · reserva' : ''}</span><span class="num">Pregunta ${q.n} · ${Object.keys(s.resp).length}/${s.ids.length} contestadas</span></div>
      ${vistazo}${casoSupuesto(q, esSup && s.i === 0)}
      <p class="q-enun">${enunHTML(q)}</p>
      <ol class="ops">${q.ops.map((o, i) => `<li><button class="op ${r === i ? 'elegida' : ''}" data-i="${i}"><span class="letra">${LETRAS[i]}</span><span>${esc(o)}</span></button></li>`).join('')}</ol>
    </div>
    <div class="barra-q">
      <button class="boton" id="ant" ${s.i ? '' : 'disabled'}>Anterior</button>
      <button class="boton" id="marca" aria-pressed="${!!s.marcadas[id]}">${s.marcadas[id] ? 'Marcada ★' : 'Marcar'}</button>
      <button class="boton primario" id="sig">${s.i + 1 < s.ids.length ? 'Siguiente' : 'Revisar'}</button>
    </div>
    ${s.partes.map((p) => `<div class="seccion"><h2>${PARTE[p.p]}</h2></div><div class="mapa">${[...p.ids, ...p.res].map((x) => { const k = s.ids.indexOf(x); return `<button data-k="${k}" class="${s.resp[x] !== undefined ? 'resp' : ''} ${k === s.i ? 'actual' : ''} ${s.marcadas[x] ? 'marcada' : ''}" aria-label="Pregunta ${Q[x].n}${Q[x].reserva ? ' de reserva' : ''}">${Q[x].reserva ? 'R' : ''}${Q[x].n}</button>`; }).join('')}</div>`).join('')}
    <button class="boton ancho" id="entregar" style="margin-top:22px">Entregar y corregir</button>`;
  $$('.op', main).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; if (s.resp[id] === i) delete s.resp[id]; else s.resp[id] = i; pintar.mantenerScroll = true; pintarSimu(main); }));
  $('#ant', main).onclick = () => { s.i--; pintarSimu(main); window.scrollTo(0, 0); };
  $('#sig', main).onclick = () => { if (s.i + 1 < s.ids.length) { s.i++; pintarSimu(main); window.scrollTo(0, 0); } else $('#entregar', main).scrollIntoView({ behavior: 'smooth' }); };
  $('#marca', main).onclick = () => { s.marcadas[id] = !s.marcadas[id]; pintarSimu(main); };
  $$('[data-k]', main).forEach((b) => (b.onclick = () => { s.i = +b.dataset.k; pintarSimu(main); window.scrollTo(0, 0); }));
  $('#entregar', main).onclick = () => { const faltan = s.ids.length - Object.keys(s.resp).length; if (!faltan || confirm(`Quedan ${faltan} sin contestar (en blanco no restan). ¿Entregar?`)) terminarSimu(); };
  clearInterval(relojId); relojId = setInterval(reloj, 1000); reloj();
}
// Puntuación de una parte: cada error resta 1/3; las de reserva sustituyen, por orden, a las anuladas.
function puntuarParte(p, resp) {
  const anuladas = p.ids.filter((id) => noCuenta(Q[id])).length;
  const reservas = p.res.filter((id) => !noCuenta(Q[id])).slice(0, anuladas);
  const cuentan = [...p.ids.filter((id) => !noCuenta(Q[id])), ...reservas];
  let a = 0, e = 0, b = 0;
  for (const id of cuentan) { const r = resp[id]; if (r === undefined) b++; else if (esBuena(Q[id], r)) a++; else e++; }
  return { p: p.p, a, e, b, max: cuentan.length, neta: a - e / 3, anuladas, cuentan };
}
function terminarSimu() {
  const s = simu; if (!s || s.fin) return;
  clearInterval(relojId); relojId = null;
  s.fin = Date.now();
  s.res = s.partes.map((p) => puntuarParte(p, s.resp));
  const neta = s.res.reduce((x, r) => x + r.neta, 0), max = s.res.reduce((x, r) => x + r.max, 0);
  const etq = { S1: 'test + supuesto I', S2: 'test + supuesto II', ambos: 'test + los dos supuestos', no: 'solo test', soloS1: 'supuesto I', soloS2: 'supuesto II' }[s.sup];
  (s.modo === 'supuesto' ? (E.sups = E.sups || []) : E.sims).push({ p: s.modo === 'supuesto' ? s.partes[0].p : undefined, ts: s.fin, conv: s.conv, etq, neta: Math.round(neta * 100) / 100, max, min: Math.round((s.fin - s.inicio) / 60000), partes: s.res.map(({ p, a, e, b, max: m }) => ({ p, a, e, b, max: m })) });
  // las respuestas del simulacro también alimentan el repaso
  for (const r of s.res) for (const id of r.cuentan) if (s.resp[id] !== undefined && !Q[id].academia) registrar(id, s.resp[id], 'simulacro');
  guardar();
  pintar();
}
function pintarResultadoSimu(main) {
  const s = simu;
  cabecera(s.modo === 'supuesto' ? `Resultado · ${PARTE[s.partes[0].p]} ${convNombre(s.conv)}` : `Resultado ${convNombre(s.conv)}`);
  const neta = s.res.reduce((x, r) => x + r.neta, 0), max = s.res.reduce((x, r) => x + r.max, 0);
  const fallosPorTema = {};
  for (const r of s.res) for (const id of r.cuentan) { const x = s.resp[id]; if (x !== undefined && !esBuena(Q[id], x) && Q[id].tema) fallosPorTema[Q[id].tema] = (fallosPorTema[Q[id].tema] || 0) + 1; }
  main.innerHTML = `
    <div class="tarjeta" style="text-align:center;margin-top:8px">
      <p class="suave">Puntuación neta (aciertos − errores ÷ 3)</p>
      <p style="font:600 2.4rem/1 var(--serif);margin:6px 0" class="num">${fmt(neta, 2)} <span class="suave" style="font-size:1.2rem">/ ${max}</span></p>
      <p class="suave">${pct(neta, max, 1)} del máximo · ${Math.round((s.fin - s.inicio) / 60000)} min</p>
    </div>
    <div class="tarjeta" style="margin-top:12px"><table><thead><tr><th>Parte</th><th class="n">Bien</th><th class="n">Mal</th><th class="n">Blanco</th><th class="n">Neta</th></tr></thead><tbody>
      ${s.res.map((r) => `<tr><td>${PARTE[r.p]}${r.anuladas ? ` <span class="chip aviso">${r.anuladas} no puntúa${r.anuladas > 1 ? 'n' : ''}</span>` : ''}</td><td class="n">${r.a}</td><td class="n">${r.e}</td><td class="n">${r.b}</td><td class="n">${fmt(r.neta, 2)}/${r.max}</td></tr>`).join('')}
    </tbody></table><p class="suave peque" style="margin:10px 0 0">Ambas partes son eliminatorias. La nota de corte la fija cada tribunal y no está en tus archivos.</p></div>
    ${Object.keys(fallosPorTema).length ? `<div class="seccion"><h2>Dónde has fallado</h2></div><div class="lista">${Object.entries(fallosPorTema).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<a class="fila-tema" href="#/tema/${t}"><span class="id">${t}</span><span class="t">${esc(T[t].titulo)}</span><span class="peso num">${n}<small>fallos</small></span></a>`).join('')}</div>` : ''}
    <div class="seccion"><h2>Revisar las preguntas</h2></div>
    ${s.partes.map((p) => `<div class="mapa" style="margin-bottom:12px">${[...p.ids, ...p.res].map((x) => { const r = s.resp[x]; const q = Q[x]; const cls = noCuenta(q) ? '' : r === undefined ? '' : esBuena(q, r) ? 'bien' : 'mal'; return `<button data-rev="${x}" class="${cls}">${q.reserva ? 'R' : ''}${q.n}</button>`; }).join('')}</div>`).join('')}
    <div id="revision"></div>
    <div class="botones" style="margin-top:16px"><button class="boton primario" id="otro">${s.modo === 'supuesto' ? 'Otro supuesto' : 'Otro simulacro'}</button></div>`;
  $$('[data-rev]', main).forEach((b) => (b.onclick = () => {
    const q = Q[b.dataset.rev]; const r = s.resp[q.id];
    $('#revision', main).innerHTML = `<div class="tarjeta"><div class="q-meta">${metaPregunta(q)}</div>${casoSupuesto(q)}<p class="q-enun">${enunHTML(q)}</p><ol class="ops">${q.ops.map((o, i) => `<li><div class="op ${esBuena(q, i) ? 'bien' : i === r ? 'mal' : ''}"><span class="letra">${LETRAS[i]}</span><span>${esc(o)}</span></div></li>`).join('')}</ol>${q.ok !== null && (!q.academia || q.exp) ? explicacionHTML(q) : ''}${q.avisos && !q.exp ? q.avisos.map(seccionNovedad).join('') : ''}</div>`;
    $('#revision', main).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  $('#otro', main).onclick = () => { const sup = s.modo === 'supuesto'; simu = null; if (sup) location.hash = '#/supuesto'; else pintar(); };
}

// ----------------------------------------------------------------- supuestos completos
function vSupuesto(main) {
  if (simu && !simu.fin && simu.modo === 'supuesto') { location.hash = '#/simulacro'; return; }
  cabecera('Supuestos prácticos');
  const casos = [];
  for (const c of D.convocatorias.slice().reverse()) for (const p of ['S1', 'S2']) { const txt = (D.supuestos[c.id] || {})[p]; if (txt) casos.push({ c, p, txt }); }
  const hechos = E.sups || [];
  main.innerHTML = `
    <p class="suave" style="margin-top:4px">Los ${casos.length} casos reales de 2018 a 2025, completos. Lees el caso y respondes sus 20 preguntas en el orden del examen, con las 5 de reserva al final. Al entregar sale la nota como en el examen (cada error resta un tercio de un acierto) y puedes repasar cada pregunta con su explicación.</p>
    <p class="nota-aviso" style="margin-top:0"><b>Técnica del análisis:</b> lee primero todas las preguntas del supuesto y luego el caso. Ganas tiempo y ves qué datos importan (fechas, importes, cuerpo y grupo, tipo de contrato).</p>
    ${casos.map(({ c, p, txt }) => {
      const qs = D.preguntas.filter((q) => q.conv === c.id && q.parte === p && !q.reserva);
      const cuenta = {}; qs.forEach((q) => (cuenta[q.tema] = (cuenta[q.tema] || 0) + 1));
      const temas = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t);
      const h = hechos.filter((x) => x.conv === c.id && x.p === p).pop();
      return `<div class="tarjeta">
        <div class="q-meta"><span class="chip p2">${PARTE[p]}</span><b>${esc(convNombre(c.id))}</b>${D.preguntas.some((q) => q.conv === c.id && q.provisional) ? '<span class="chip">Plantilla provisional</span>' : ''}${h ? `<span class="chip ok">Hecho: ${pct(h.neta, h.max)}</span>` : ''}</div>
        <p style="margin-bottom:8px">${esc(txt.length > 230 ? txt.slice(0, 230) + '…' : txt)}</p>
        <p class="suave peque">Temas: ${temas.map((t) => `<a href="#/tema/${t}">${t}</a>`).join(' · ')}</p>
        <button class="boton primario peque" data-caso="${c.id}|${p}">Hacer este supuesto</button></div>`;
    }).join('')}`;
  $$('[data-caso]', main).forEach((b) => (b.onclick = () => {
    const [conv, p] = b.dataset.caso.split('|');
    const partes = partesConv(conv, 'solo' + p);
    simu = { modo: 'supuesto', conv, sup: 'solo' + p, partes, ids: partes.flatMap((x) => [...x.ids, ...x.res]), i: 0, resp: {}, marcadas: {}, inicio: Date.now(), limite: null, fin: null };
    location.hash = '#/simulacro';
  }));
}

// ----------------------------------------------------------------- plan
function vPlan(main) {
  cabecera('Plan de estudio');
  const horas = +E.ajustes.horas || 20;
  const fecha = E.ajustes.fecha ? new Date(E.ajustes.fecha + 'T00:00:00') : null;
  const semanaTipo = [['Tema nuevo de prioridad 1 o 2', 8, 'Lectura del texto legal + guía de examen + esquema propio'], ['Preguntas reales del tema estudiado', 3, 'Dosier del tema, corrigiendo y anotando fallos'], ['Repaso de lo anterior', 4, 'Esquemas y tablas de plazos y cifras'], ['Informática y ofimática', 3, 'Delante del ordenador, practicando en Word, Excel, Access, Outlook y Windows'], ['Simulacro o convocatoria completa', 2, 'Una parte de un examen real, con cronómetro']];
  const fases = [['1. Primera vuelta', 0.5, 'Ver todo el temario una vez, con esquemas propios. Prioridad 1 y 2 a fondo; prioridad 3, lectura.'], ['2. Segunda vuelta + test', 0.3, 'Repaso con los dosieres de preguntas reales tema a tema. Cuaderno de fallos.'], ['3. Simulacros', 0.15, 'Convocatorias completas cronometradas. Analizar cada fallo.'], ['4. Repaso final', 0.05, 'Solo tablas, cifras, plazos y cuaderno de fallos. Nada nuevo.']];
  let calendario = '';
  if (fecha && fecha > new Date()) {
    const total = fecha - new Date(); let ini = new Date();
    calendario = fases.map(([n, f]) => { const fin = new Date(ini.getTime() + total * f); const fila = `<tr><td>${n}</td><td class="num">${ini.toLocaleDateString('es-ES')} – ${fin.toLocaleDateString('es-ES')}</td></tr>`; ini = fin; return fila; }).join('');
  }
  const prio = (k) => ordenPlan().filter((t) => t.prioridad === k);
  const hechos = (k, v) => prio(k).filter((t) => (E.vueltas[t.id] || {})[v]).length;
  main.innerHTML = `
    <p class="suave">Construido sobre el peso real de cada tema en los exámenes de 2018 a 2025 («Plan de estudio» de tu análisis). Un plan sirve para decidir qué no haces.</p>
    <div class="rejilla tres">${[1, 2, 3].map((k) => `<div class="cifra"><b class="num">${hechos(k, 'v1')}/${prio(k).length}</b><span>Prioridad ${k}: 1.ª vuelta · 2.ª: ${hechos(k, 'v2')}</span></div>`).join('')}</div>
    <div class="seccion"><h2>Calendario</h2><a class="mas" href="#/ajustes">${fecha ? 'Cambiar fecha' : 'Poner fecha'}</a></div>
    <div class="tarjeta">${calendario ? `<table><thead><tr><th>Fase</th><th>Fechas</th></tr></thead><tbody>${calendario}</tbody></table>` : `<p class="suave" style="margin:0">Sin fecha de examen: sigue el orden de prioridades y, cuando haya convocatoria, pon la fecha en Ajustes para repartir las 4 fases (50 %, 30 %, 15 % y 5 % del tiempo).</p>`}</div>
    <div class="seccion"><h2>Semana tipo · ${horas} h</h2></div>
    <div class="tarjeta"><table><thead><tr><th>Bloque de trabajo</th><th class="n">Horas</th></tr></thead><tbody>${semanaTipo.map(([n, h, d]) => `<tr><td><b>${n}</b><br><span class="suave peque">${d}</span></td><td class="n">${fmt((h * horas) / 20, horas % 20 ? 1 : 0)}</td></tr>`).join('')}</tbody></table>
    ${horas !== 20 ? `<p class="suave peque" style="margin:10px 0 0">El plan reparte 20 h; aquí está escalado a tus ${horas} h.</p>` : ''}</div>
    <div class="seccion"><h2>Fases</h2></div>
    <div class="tarjeta"><table><tbody>${fases.map(([n, f, d]) => `<tr><td><b>${n}</b><br><span class="suave peque">${d}</span></td><td class="n">${fmt(100 * f)} %</td></tr>`).join('')}</tbody></table></div>
    <div class="seccion"><h2>Orden de estudio: las 10 fases del temario</h2></div>
    <p class="suave peque">Es el orden de Daniel Rodríguez, y el que sigue tu preparador. Dentro de cada fase va primero lo que más pesa en el examen. ★ = tema estrella.</p>
    ${[...new Set(D.temas.map((t) => t.fase).filter(Boolean))].sort((a, b) => a - b).map((f) => `<div class="cab-bloque"><h2>Fase ${f}</h2><span>${ordenPlan().filter((t) => t.fase === f && (E.vueltas[t.id] || {}).v1).length}/${ordenPlan().filter((t) => t.fase === f).length} con 1.ª vuelta</span></div><div class="lista">${ordenPlan().filter((t) => t.fase === f).map(filaTema).join('')}</div>`).join('')}
    <div class="seccion"><h2>Por prioridad del análisis de exámenes</h2></div>
    ${[1, 2, 3].map((k) => `<div class="cab-bloque"><h2>Prioridad ${k}</h2><span>${{ 1: 'Literalidad: texto legal delante', 2: 'Comprensión sólida y test', 3: 'Lectura y esquema' }[k]} · ${pct(prio(k).reduce((s, t) => s + (PT[t.id] || []).length, 0), D.preguntas.length, 1)}</span></div><div class="lista">${prio(k).map(filaTema).join('')}</div>`).join('')}`;
}

// ----------------------------------------------------------------- chuletario
function vChuletario(main) {
  cabecera('Chuletario');
  const doc = D.documentos.chuletario || [];
  const st = vChuletario.st || (vChuletario.st = { q: '', tapar: false });
  main.innerHTML = `
    <input class="buscador" id="bus" type="search" placeholder="Buscar: plazo, mes, mayoría, 15.000 €…" value="${esc(st.q)}" enterkeyhint="search" autocomplete="off">
    <div class="opciones-fila" style="margin:10px 0 4px"><button class="chip" id="tapar" aria-pressed="${st.tapar}">Tapar los datos</button><span class="suave peque" id="cuenta"></span></div>
    <div id="res"></div>`;
  const pintarRes = () => {
    const q = sinTildes(st.q.trim());
    let html = '', n = 0, sec = '';
    for (const b of doc) {
      if (b.t === 'h2') { sec = b.h; continue; }
      if (b.t !== 'table') continue;
      const [cab, ...filas] = b.rows;
      const ok = filas.filter((r) => !q || sinTildes(r.join(' ') + ' ' + sec).includes(q));
      if (!ok.length) continue;
      n += ok.length;
      html += `<div class="seccion"><h2>${sec}</h2><span class="mas num">${ok.length}</span></div><div class="tabla-env"><table><thead><tr>${cab.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${ok.map((r) => `<tr>${r.map((c, i) => i === 0 && T[c] ? `<td><a href="#/tema/${c}">${c}</a></td>` : `<td class="${i === r.length - 1 && st.tapar ? 'dato tapado' : ''}">${celda(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    $('#res', main).innerHTML = html || '<p class="vacio">Nada con esa búsqueda.</p>';
    $('#cuenta', main).textContent = `${n} de 169 datos${st.tapar ? ' · toca un dato para verlo' : ''}`;
    $$('td.tapado', main).forEach((td) => (td.onclick = () => td.classList.toggle('visto')));
  };
  $('#bus', main).oninput = (e) => { st.q = e.target.value; pintarRes(); };
  $('#tapar', main).onclick = () => { st.tapar = !st.tapar; $('#tapar', main).setAttribute('aria-pressed', st.tapar); pintarRes(); };
  pintarRes();
}

// ----------------------------------------------------------------- leyes (texto vigente del BOE)
// data/leyes.json (tools/leyes.py): las normas del Código del BOE con su texto consolidado de hoy y, en cada
// artículo, las preguntas de examen que lo citan. Pesa varios MB: se carga al usarlo y el service worker lo
// guarda entonces. Es texto público del BOE, así que no va cifrado.
let LEYES = null, _cargandoLeyes = null;
function cargarLeyes() {
  if (LEYES) return Promise.resolve(LEYES);
  if (!_cargandoLeyes) _cargandoLeyes = fetch('data/leyes.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((l) => {
    l.porId = {}; l.normas.forEach((n) => (l.porId[n.id] = n));
    LEYES = l; return l;
  }).catch(() => { _cargandoLeyes = null; return null; });
  return _cargandoLeyes;
}
const fechaBOE = (f) => (f && f.length >= 8 ? `${f.slice(6, 8)}-${f.slice(4, 6)}-${f.slice(0, 4)}` : '—');
const nPreg = (k) => `${k} ${k === 1 ? 'pregunta' : 'preguntas'}`;
// Acceso desde el tema: las normas que más citan sus preguntas (t.leyes, de tools/leyes.py).
function leyesTema(t) {
  if (!t.leyes || !t.leyes.length) return '';
  return `<p class="leyes-tema"><span class="suave peque">Empieza por el texto legal:</span>${t.leyes.map(([id, c, k]) => `<a class="chip" href="#/leyes/${esc(id)}" title="${nPreg(k)} de este tema la citan">${esc(c)} · ${k} preg.</a>`).join('')}</p>`;
}

function vLeyes(main, [id, bloque]) {
  // Volver: si se entra en una norma desde fuera (una explicación, un tema), la flecha devuelve allí.
  // Al acabar un test lanzado desde un artículo se vuelve a él y se conserva ese origen.
  const deSuTest = rutaPrevia === '#/test/sesion' && sesion && sesion.volver === location.hash;
  if (!/^#\/leyes/.test(rutaPrevia) && !deSuTest) vLeyes.origen = id && rutaPrevia ? rutaPrevia : null;
  if (!LEYES) {
    cabecera('Leyes', { atras: id ? vLeyes.origen || '#/leyes' : null });
    main.innerHTML = '<p class="vacio">Cargando el texto de las leyes…</p>';
    cargarLeyes().then((l) => {
      if (ruta().vista !== 'leyes') return;
      if (l) { pintar.mantenerScroll = true; pintar(); return; }
      main.innerHTML = '<div class="vacio"><p><b>No se pudo cargar el texto de las leyes.</b></p><p>La primera vez hace falta conexión; después queda guardado en el aparato.</p><button class="boton" id="otra-vez">Reintentar</button></div>';
      $('#otra-vez', main).onclick = () => pintar();
    });
    return;
  }
  if (id) return vNorma(main, id, bloque);
  cabecera('Leyes');
  const st = vLeyes.st || (vLeyes.st = { q: '', orden: 'codigo' });
  main.innerHTML = `
    <input class="buscador" id="bus" type="search" placeholder="Buscar: silencio, recurso de alzada, 15 días…" value="${esc(st.q)}" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Buscar en el texto de las leyes">
    <div id="res"></div>`;
  const pintarRes = () => {
    const q = st.q.trim();
    $('#res', main).innerHTML = sinTildes(q).replace(/\s+/g, '').length >= 3 ? resultadosLeyes(q) : listaNormas(st);
    $$('[data-o]', main).forEach((b) => (b.onclick = () => { st.orden = b.dataset.o; pintarRes(); }));
  };
  let espera = null;
  $('#bus', main).oninput = (e) => { st.q = e.target.value; clearTimeout(espera); espera = setTimeout(pintarRes, 160); };
  pintarRes();
}
function listaNormas(st) {
  const total = LEYES.normas.reduce((s, n) => s + n.a.length, 0);
  const normas = st.orden === 'cae' ? LEYES.normas.slice().sort((a, b) => (b.q || 0) - (a.q || 0) || a.o - b.o) : LEYES.normas;
  return `<p class="suave peque" style="margin:10px 0 8px">Texto vigente del BOE (legislación consolidada) de las ${LEYES.normas.length} normas del Código del opositor: ${fmt(total)} artículos. A la derecha, las preguntas de examen que citan sus artículos.</p>
    <div class="opciones-fila" role="group" aria-label="Ordenar">${[['codigo', 'Orden del Código'], ['cae', 'Lo que más cae']].map(([k, n]) => `<button class="chip" data-o="${k}" aria-pressed="${st.orden === k}">${n}</button>`).join('')}</div>
    <div class="lista" style="margin-top:10px">${normas.map((n) => `<a class="fila-tema fila-ley" href="#/leyes/${esc(n.id)}">
      <span><span class="t">${esc(n.c)}</span><span class="nombre">${esc(n.n)}</span><span class="sub">${n.a.length} ${n.a.length === 1 ? 'artículo' : 'artículos'}${n.cod ? ' · texto del Código' : ''}</span></span>
      <span class="peso${n.q ? '' : ' suave'}">${n.q || 0}<small>${n.q === 1 ? 'pregunta' : 'preguntas'}</small></span></a>`).join('')}</div>`;
}
// Buscador: en todas las normas a la vez, sin tildes ni mayúsculas, con todas las palabras. Como mucho 50 resultados.
let _textoLeyes = null;
function textoLeyes() {
  if (!_textoLeyes) _textoLeyes = LEYES.normas.flatMap((n) => n.a.map((a) => ({ n, a, tit: sinTildes(`${a.n} ${a.t || ''}`), txt: sinTildes(a.p.join('\n')) })));
  return _textoLeyes;
}
function resultadosLeyes(q) {
  const frase = sinTildes(q).replace(/\s+/g, ' ').trim();
  const pals = [...new Set(frase.split(' '))];
  const hall = [];
  for (const x of textoLeyes()) {
    if (!pals.every((w) => x.tit.includes(w) || x.txt.includes(w))) continue;
    hall.push([(x.tit.includes(frase) ? 8 : 0) + (pals.every((w) => x.tit.includes(w)) ? 4 : 0) + (x.txt.includes(frase) ? 2 : 0), x]);
  }
  if (!hall.length) return '<p class="vacio">Nada con esa búsqueda en el texto de las leyes.</p>';
  hall.sort((a, b) => b[0] - a[0] || (b[1].a.q || 0) - (a[1].a.q || 0));
  const marcar = pals.filter((w) => w.length >= 3).length ? pals.filter((w) => w.length >= 3) : pals;
  return `<p class="suave peque" style="margin:10px 0 8px">${hall.length > 50 ? `${fmt(hall.length)} artículos; aquí los 50 primeros. Añade otra palabra para afinar.` : `${hall.length} ${hall.length === 1 ? 'artículo' : 'artículos'}.`} Primero, los que lo dicen en el título y los que más caen.</p>
    <div class="lista">${hall.slice(0, 50).map(([, { n, a }]) => `<a class="fila-tema fila-ley res" href="#/leyes/${esc(n.id)}/${esc(a.b)}">
      <span><span class="t">${esc(n.c)} · ${esc(a.n)}</span>${a.t ? `<span class="art-t">${resaltar(a.t, marcar)}</span>` : ''}<span class="trozo">${trozo(a, frase, pals, marcar)}</span>
      ${a.q ? `<span class="sub">${chipCae(a.q)}</span>` : ''}</span></a>`).join('')}</div>`;
}
// Trozo del párrafo donde aparece lo buscado, con lo buscado en <mark>.
function trozo(a, frase, pals, marcar) {
  const ns = a.p.map(sinTildes);
  let i = ns.findIndex((p) => p.includes(frase));
  if (i < 0) { let mejor = 0; ns.forEach((p, k) => { const c = pals.filter((w) => p.includes(w)).length; if (c > mejor) { mejor = c; i = k; } }); }
  if (i < 0) { const p = a.p[0] || ''; return esc(p.length > 170 ? p.slice(0, 170) + '…' : p); }
  const p = a.p[i], np = ns[i];
  let pos = np.indexOf(frase);
  if (pos < 0) pos = Math.min(...pals.map((w) => np.indexOf(w)).filter((x) => x >= 0));
  let ini = Math.max(0, pos - 70), fin = Math.min(p.length, pos + 170);
  if (ini > 0) ini = p.indexOf(' ', ini) + 1 || ini;
  if (fin < p.length) fin = p.lastIndexOf(' ', fin) > pos ? p.lastIndexOf(' ', fin) : fin;
  return (ini > 0 ? '…' : '') + resaltar(p.slice(ini, fin), marcar) + (fin < p.length ? '…' : '');
}
function resaltar(txt, pals) {
  const n = sinTildes(txt);
  if (n.length !== txt.length) return esc(txt);   // sin correspondencia letra a letra: mejor sin marcar
  const marcas = [];
  for (const w of pals) for (let i = n.indexOf(w); w && i >= 0; i = n.indexOf(w, i + w.length)) marcas.push([i, i + w.length]);
  marcas.sort((a, b) => a[0] - b[0]);
  const unidas = [];
  for (const m of marcas) { const u = unidas[unidas.length - 1]; if (u && m[0] <= u[1]) u[1] = Math.max(u[1], m[1]); else unidas.push(m.slice()); }
  let html = '', k = 0;
  for (const [a, b] of unidas) { html += `${esc(txt.slice(k, a))}<mark>${esc(txt.slice(a, b))}</mark>`; k = b; }
  return html + esc(txt.slice(k));
}
const chipCae = (q) => `<span class="chip ${q >= 5 ? 'p1' : q >= 2 ? 'p2' : ''}">Cae en ${nPreg(q)}</span>`;

// Una norma: sus artículos plegados; #/leyes/<BOE>/<bloque> abre ese artículo y lo pone a la vista.
function vNorma(main, id, bloque) {
  const n = LEYES.porId[id];
  if (!n) { location.hash = '#/leyes'; return; }
  cabecera(n.c, { atras: vLeyes.origen || '#/leyes' });
  const st = vNorma.st || (vNorma.st = { solo: false });
  const destino = bloque ? n.a.find((a) => a.b === bloque) : null;
  const nCaen = n.a.filter((a) => a.q).length;
  const solo = st.solo && nCaen > 0 && (!destino || destino.q);
  main.innerHTML = `
    <h2 class="titulo-ley">${esc(n.n)}</h2>
    <p class="suave peque">${n.cod ? 'Texto del Código del BOE (junio de 2026): esta norma no está en la API de legislación consolidada.' : `Texto vigente · última actualización en el BOE: ${fechaBOE(n.f)}`} · ${n.a.length} ${n.a.length === 1 ? 'artículo' : 'artículos'} del Código · <a href="https://www.boe.es/buscar/act.php?id=${esc(n.id)}" target="_blank" rel="noopener">Ver en boe.es</a></p>
    ${nCaen ? `<div class="opciones-fila" style="margin:4px 0 12px;align-items:center"><button class="chip" id="solo" aria-pressed="${solo}">Solo los que caen (${nCaen})</button><span class="suave peque">${nPreg(n.q)} de examen citan esta norma</span></div>` : '<p class="suave peque">Ninguna pregunta de examen de 2018-2025 cita expresamente sus artículos.</p>'}
    <div class="arts">${n.a.filter((a) => !solo || a.q).map((a) => articuloHTML(n, a, a === destino)).join('')}</div>`;
  if ($('#solo', main)) $('#solo', main).onclick = () => { st.solo = !st.solo; if (st.solo && destino && !destino.q) history.replaceState(null, '', `#/leyes/${n.id}`); pintar.mantenerScroll = true; pintar(); };
  // el cuerpo de cada artículo se pinta al abrirlo (la LOPJ tiene más de 700)
  $('.arts', main).addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d.matches || !d.matches('details.art') || !d.open) return;
    const c = $('.art-cuerpo', d);
    if (!c.dataset.ok) { c.innerHTML = cuerpoArticulo(n, n.a.find((a) => a.b === d.dataset.b)); c.dataset.ok = '1'; }
    history.replaceState(null, '', `#/leyes/${n.id}/${d.dataset.b}`);
  }, true);
  if (destino) setTimeout(() => { const el = document.getElementById(`art-${destino.b}`); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
}
function articuloHTML(n, a, abierto) {
  const mod = a.m && a.f >= '20250101';   // cambiado por otra norma en 2025 o 2026
  const chips = (a.q ? chipCae(a.q) : '') + (mod ? `<span class="chip aviso">Modificado el ${fechaBOE(a.f)}</span>` : '') + (a.cod && !n.cod ? '<span class="chip">Texto del Código</span>' : '');
  return `<details class="art" id="art-${esc(a.b)}" data-b="${esc(a.b)}"${abierto ? ' open' : ''}><summary><span class="art-n">${esc(a.n)}</span>${a.t ? `<span class="art-t">${esc(a.t)}</span>` : ''}${chips ? `<span class="art-chips">${chips}</span>` : ''}</summary>
    <div class="art-cuerpo"${abierto ? ' data-ok="1"' : ''}>${abierto ? cuerpoArticulo(n, a) : ''}</div></details>`;
}
function cuerpoArticulo(n, a) {
  const ids = (a.ids || []).filter((id) => Q[id]);
  const practicables = ids.filter((id) => corregible(Q[id]));
  return `<div class="doc ley">${a.p.map((p) => `<p>${esc(p)}</p>`).join('') || '<p class="suave">Sin texto.</p>'}</div>
    ${a.cod && !n.cod ? '<p class="suave peque">No aparece en el texto consolidado del BOE: es el texto del Código (junio de 2026).</p>' : ''}
    ${ids.length ? `<div class="art-preguntas"><div class="art-cab"><p class="voz">${ids.length === 1 ? 'La pregunta que lo cita' : `Las ${ids.length} preguntas que lo citan`}</p>${practicables.length ? `<button class="boton peque primario" data-practicar="${esc(n.id)}|${esc(a.b)}">Practicarlas</button>` : ''}</div>
      ${ids.map((id) => preguntaPlegada(Q[id])).join('')}</div>` : ''}`;
}
function preguntaPlegada(q) {
  const u = ultimo(q.id);
  const corto = q.enun.length > 150 ? q.enun.slice(0, 150) + '…' : q.enun;
  return `<details class="caso"><summary>${u ? (u[2] ? '<span class="chip ok">✓</span> ' : '<span class="chip mal">✗</span> ') : ''}${esc(corto)}<br><span class="suave peque">${esc(convNombre(q.conv))} · ${PARTE[q.parte]}${q.reserva ? ' (reserva)' : ''} · n.º ${q.n}</span></summary>
    <div class="texto">${q.enun.length > 150 ? `<p>${enunHTML(q)}</p>` : ''}<ol class="ops" style="gap:6px">${q.ops.map((o, i) => `<li class="op ${esBuena(q, i) ? 'bien' : ''}" style="cursor:default"><span class="letra">${LETRAS[i]}</span><span>${esc(o)}</span></li>`).join('')}</ol>${q.exp ? explicacionHTML(q) : ''}</div></details>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-practicar]');
  if (!b || !LEYES) return;
  const [id, bl] = b.dataset.practicar.split('|');
  const n = LEYES.porId[id], a = n && n.a.find((x) => x.b === bl);
  const ids = ((a && a.ids) || []).filter((x) => Q[x] && corregible(Q[x]));
  if (!ids.length) { aviso('Las preguntas de este artículo no se pueden corregir (anuladas)'); return; }
  sesion = { modo: 'test', ids: barajar(ids), i: 0, resp: {}, volver: `#/leyes/${id}/${bl}`, titulo: `${n.c} · ${a.n.replace(/^Artículo\s/, 'Art. ')}` };
  location.hash = '#/test/sesion';
});

// ----------------------------------------------------------------- análisis
function vAnalisis(main) {
  cabecera('Análisis de exámenes');
  const P = D.preguntas, N = P.length;
  const porBloque = D.bloques.map((b) => { const qs = P.filter((q) => q.tema.split('.')[0] === b.id); return { b, n: qs.length, sup: qs.filter((q) => q.parte !== 'T').length, temas: D.temas.filter((t) => t.bloque === b.id).length }; });
  const ranking = D.temas.map((t) => ({ t, n: (PT[t.id] || []).length })).sort((a, b) => b.n - a.n);
  let acum = 0;
  const maxR = ranking[0].n;
  const normas = {}; P.forEach((q) => (q.normas || []).forEach((n) => (normas[n] = (normas[n] || 0) + 1)));
  const topNormas = Object.entries(normas).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const anuladas = P.filter((q) => q.anulada);
  const vista = vAnalisis.v || 'peso';
  let cuerpo = '';
  if (vista === 'peso') {
    cuerpo = `
      <div class="tarjeta"><h3>Cómo es el examen</h3><p class="suave" style="margin:0">Primera parte: 70 preguntas de test (+5 de reserva). Dos supuestos prácticos de 20 preguntas (+5 de reserva cada uno). En 2018 el test tenía 60 preguntas. Los supuestos son el 36 % del examen.</p></div>
      <div class="seccion"><h2>Peso de cada bloque</h2><span class="mas num">${fmt(N)} preguntas</span></div>
      <div class="tarjeta"><div class="barras">${porBloque.sort((a, b) => b.n - a.n).map(({ b, n, sup, temas }) => `<div class="barra-fila"><span class="et"><b>${b.id}</b> ${esc(b.nombre)} <span class="suave peque">· ${temas} temas · ${sup} en supuestos</span></span><span class="v">${pct(n, N, 1)}</span><span class="barra"><i style="width:${(100 * n) / porBloque[0].n}%"></i></span></div>`).join('')}</div></div>
      <div class="seccion"><h2>Los 45 temas, de más a menos preguntado</h2></div>
      <p class="suave peque">Los 10 primeros suman la mitad del examen; los 20 primeros, tres cuartas partes. Toca un tema para estudiarlo.</p>
      <div class="tarjeta"><div class="barras">${ranking.map(({ t, n }, i) => { acum += n; return `<a class="barra-fila" href="#/tema/${t.id}"><span class="et"><span class="num suave">${i + 1}.</span> <b>${t.id}</b> ${esc(t.titulo)}</span><span class="v">${pct(n, N, 1)}<br><span class="peque">${pct(acum, N)}</span></span><span class="barra"><i style="width:${(100 * n) / maxR}%;${t.prioridad === 1 ? '' : t.prioridad === 2 ? 'opacity:.6' : 'opacity:.32'}"></i></span></a>`; }).join('')}</div>
      <p class="suave peque" style="margin:12px 0 0">Columna de la derecha: peso del tema y, debajo, el acumulado. Intensidad de la barra: prioridad 1, 2 o 3.</p></div>`;
  } else if (vista === 'evolucion') {
    const convs = D.convocatorias;
    cuerpo = `
      <p class="suave">Preguntas de cada bloque en cada convocatoria (modelo A o único, con las de reserva). El reparto es muy estable: sirve de brújula para la próxima.</p>
      <div class="tabla-env"><table class="mapa-calor"><thead><tr><th>Bloque</th>${convs.map((c) => `<th class="n">${String(c.anio).slice(2)}${c.tipo[0]}</th>`).join('')}</tr></thead><tbody>
      ${D.bloques.map((b) => `<tr><td><b>${b.id}</b></td>${convs.map((c) => { const n = P.filter((q) => q.conv === c.id && q.tema.split('.')[0] === b.id).length; return `<td class="n" style="background:color-mix(in srgb, var(--accent) ${Math.round(n * 2.2)}%, transparent)">${n}</td>`; }).join('')}</tr>`).join('')}
      <tr><td><b>Total</b></td>${convs.map((c) => `<td class="n"><b>${P.filter((q) => q.conv === c.id).length}</b></td>`).join('')}</tr></tbody></table></div>
      <p class="suave peque">O = ordinaria, E = extraordinaria. En 2018 el bloque VI no tuvo preguntas.</p>
      <div class="seccion"><h2>Test frente a supuestos</h2></div>
      <div class="tabla-env"><table><thead><tr><th>Bloque</th><th class="n">Test</th><th class="n">Supuestos</th><th class="n">% de los supuestos</th></tr></thead><tbody>
      ${D.bloques.map((b) => { const qs = P.filter((q) => q.tema.split('.')[0] === b.id); const s = qs.filter((q) => q.parte !== 'T').length; const ts = P.filter((q) => q.parte !== 'T').length; return `<tr><td><b>${b.id}</b> ${esc(b.nombre)}</td><td class="n">${qs.length - s}</td><td class="n">${s}</td><td class="n">${pct(s, ts, 1)}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  } else if (vista === 'normas') {
    cuerpo = `
      <p class="suave">Normas citadas expresamente en el enunciado de las preguntas (una vez por pregunta). Si tienes que elegir qué leer del BOE, empieza por arriba.</p>
      <div class="tarjeta"><div class="barras">${topNormas.map(([n, c]) => `<div class="barra-fila"><span class="et">${esc(n)}</span><span class="v">${c}</span><span class="barra"><i style="width:${(100 * c) / topNormas[0][1]}%"></i></span></div>`).join('')}</div></div>
      <div class="seccion"><h2>Del informe de análisis</h2></div>
      ${bloquesDoc(seccionDoc(D.documentos.analisis, /^7\./, /^8\./))}`;
  } else if (vista === 'repetidas') {
    cuerpo = `${bloquesDoc(seccionDoc(D.documentos.analisis, /^9\./, /^10\./))}
      <div class="seccion"><h2>Anuladas por el tribunal (${anuladas.length})</h2></div>
      <p class="suave peque">Marcan dónde la norma admite dos lecturas: el tribunal las considera preguntables.</p>
      <div class="lista">${anuladas.map((q) => `<a class="fila-tema" href="#/tema/${q.tema}/preguntas"><span class="id">${q.tema}</span><span><span class="t" style="font-weight:450">${esc(q.enun.length > 140 ? q.enun.slice(0, 140) + '…' : q.enun)}</span><span class="sub">${esc(convNombre(q.conv))} · ${PARTE[q.parte]} · n.º ${q.n}</span></span><span></span></a>`).join('')}</div>`;
  } else if (vista === 'informe') {
    cuerpo = bloquesDoc(D.documentos.analisis);
  }
  main.innerHTML = `
    <div class="segmentos" role="tablist">${[['peso', 'Peso'], ['evolucion', 'Por año'], ['normas', 'Normas'], ['repetidas', 'Repetidas'], ['informe', 'Informe']].map(([k, n]) => `<button role="tab" aria-selected="${vista === k}" data-v="${k}">${n}</button>`).join('')}</div>
    ${cuerpo}`;
  $$('[data-v]', main).forEach((b) => (b.onclick = () => { vAnalisis.v = b.dataset.v; pintar(); }));
}
function seccionDoc(bloques, desde, hasta) {
  const out = []; let dentro = false;
  for (const b of bloques || []) {
    if (b.t === 'h1' || b.t === 'h2') { if (desde.test(b.h)) dentro = true; else if (dentro && hasta.test(b.h)) break; }
    if (dentro) out.push(b);
  }
  return out;
}

// ----------------------------------------------------------------- ajustes
function vAjustes(main) {
  cabecera('Ajustes');
  const a = E.ajustes;
  const nResp = Object.values(E.intentos).reduce((s, x) => s + x.length, 0);
  main.innerHTML = `
    <div class="tarjeta">
      <div class="campo"><label for="fecha">Fecha del examen (si la hay)</label><input id="fecha" type="date" value="${esc(a.fecha)}"></div>
      <div class="campo"><label for="horas">Horas de estudio a la semana</label><input id="horas" type="number" inputmode="numeric" min="1" max="80" value="${a.horas}"></div>
      <div class="campo"><label for="dias">Días de estudio a la semana</label><input id="dias" type="number" inputmode="numeric" min="1" max="7" value="${a.dias || 6}"></div>
      <div class="campo"><span class="etq">Sensaciones</span><div class="opciones-fila"><button class="chip" id="aj-vibrar" aria-pressed="${a.vibrar !== false}">Vibración al responder</button><button class="chip" id="aj-sonido" aria-pressed="${a.sonido !== false}">Campana del modo foco</button></div></div>
      <div class="campo"><span class="etq">Aspecto</span><div class="opciones-fila">${[['sistema', 'Como el sistema'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([k, n]) => `<button class="chip" data-t="${k}" aria-pressed="${a.tema === k}">${n}</button>`).join('')}</div></div>
    </div>
    <div class="seccion"><h2>Sincronización y acceso desde fuera</h2></div>
    <div class="tarjeta" id="nube"></div>
    <div class="seccion"><h2>Tu progreso</h2></div>
    <div class="tarjeta">
      <p class="suave">${fmt(nResp)} respuestas guardadas en este aparato. Con la sincronización activada se combinan solas con las del otro aparato; si no, puedes exportarlas aquí e importarlas allí.</p>
      <div class="botones"><button class="boton" id="exp">Exportar progreso</button><label class="boton" for="imp" role="button">Importar progreso</label><input id="imp" type="file" accept="application/json,.json" hidden></div>
    </div>
    <div class="seccion"><h2>Abrirla en el iPhone</h2></div>
    <div class="tarjeta" id="red"><p class="suave" style="margin:0">Con el PC encendido y la Sala de Estudio abierta en él, el iPhone la abre por la misma wifi en esta dirección:</p><p id="red-url" style="font:600 1.15rem var(--sans);margin:10px 0 0;user-select:all;-webkit-user-select:all">—</p></div>
    <div class="seccion"><h2>Instalar la app</h2></div>
    <div class="tarjeta doc">
      <h3 style="margin-top:0">En el PC (Edge o Chrome)</h3>
      <p>Abre la Sala de Estudio y pulsa el icono de instalar de la barra de direcciones (⊕) o el menú ⋯ → Aplicaciones → Instalar. Queda en el menú Inicio y en el Escritorio, con su propia ventana, y funciona sin conexión.</p>
      <h3>En el iPhone (Safari)</h3>
      <p>Abre la dirección de la app, pulsa Compartir (□↑) → «Añadir a pantalla de inicio». Se abre a pantalla completa, como una app.</p>
    </div>
    <div class="seccion"><h2>Sobre el contenido</h2></div>
    <div class="tarjeta peque suave">
      <p>${fmt(D.preguntas.length)} preguntas reales de 9 convocatorias (2018-2025) con las respuestas de las plantillas oficiales definitivas (las de 2025, exámenes del 23-5-2026 y del 24-7-2026, son del 8-9-2026). Las guías, los esquemas, el chuletario, el plan y el análisis salen de tu carpeta «Análisis Temario C1 Admin Estado». Contenido generado el ${esc(D.generado)}.</p>
      <p style="margin:0">El examen de 2018 viene de un OCR: alguna opción puede arrastrar restos sueltos del escaneo.</p>
    </div>
    <div class="botones" style="margin-top:16px"><button class="boton" id="borrar" style="color:var(--bad)">Borrar el progreso de este aparato</button></div>`;
  fetch('red.json').then((r) => (r.ok ? r.json() : null)).then((red) => {
    const el = $('#red-url', main); if (!el) return;
    if (red && red.ips && red.ips.length) el.textContent = red.ips.map((ip) => `http://${ip}:${red.puerto}`).join('  ·  ');
    else $('#red', main).hidden = true;
  }).catch(() => { const r = $('#red', main); if (r) r.hidden = true; });
  pintarNube($('#nube', main));
  $('#fecha', main).onchange = (e) => { a.fecha = e.target.value; guardar(); aviso('Fecha guardada'); };
  $('#horas', main).onchange = (e) => { a.horas = Math.max(1, Math.min(80, +e.target.value || 20)); guardar(); aviso('Horas guardadas'); };
  $('#dias', main).onchange = (e) => { a.dias = Math.max(1, Math.min(7, +e.target.value || 6)); guardar(); aviso('Días guardados'); };
  $$('[data-t]', main).forEach((b) => (b.onclick = () => { a.tema = b.dataset.t; guardar(); aplicarTema(); pintar.mantenerScroll = true; pintar(); }));
  $('#aj-vibrar', main).onclick = () => { a.vibrar = a.vibrar === false; guardar(); if (a.vibrar) TACTO('bien'); pintar.mantenerScroll = true; pintar(); };
  $('#aj-sonido', main).onclick = () => { a.sonido = a.sonido === false; guardar(); if (a.sonido) campana(1); pintar.mantenerScroll = true; pintar(); };
  $('#exp', main).onclick = () => {
    const blob = new Blob([JSON.stringify(E)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const enl = Object.assign(document.createElement('a'), { href: url, download: `sala-estudio-c1-progreso-${hoy()}.json` });
    document.body.appendChild(enl); enl.click(); enl.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('#imp', main).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const otro = JSON.parse(await f.text());
      if (!otro || otro.v !== 1) throw new Error('formato');
      fusionar(otro); guardar(); aviso('Progreso importado y combinado'); pintar();
    } catch (_) { aviso('Ese archivo no es una copia de la Sala de Estudio'); }
  };
  $('#borrar', main).onclick = () => { if (confirm('¿Borrar todo el progreso guardado en este aparato? No se puede deshacer.')) { E = ESTADO_VACIO(); planificador = null; guardar(); aviso('Progreso borrado'); pintar(); } };
}
// Dirección de la app publicada (GitHub Pages): funciona fuera de casa y sin conexión.
const URL_PUBLICA = 'https://ssanchezz-07.github.io/sala-c1/';
function pintarNube(el, cambiar = false) {
  if (!el) return;
  const enPC = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (NUBE.syncActiva() && !cambiar) {
    const t = NUBE.ultimaVez();
    el.innerHTML = `<p style="margin-top:0"><span class="chip ok">Activada</span> Tu progreso se sincroniza cifrado entre el PC y el móvil.</p>
      <p class="suave peque">${t ? `Última vez: ${new Date(t).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}.` : 'Aún no se ha sincronizado.'} Fuera de casa: <b style="user-select:all;-webkit-user-select:all">${URL_PUBLICA}</b></p>
      <div class="botones"><button class="boton" id="sync-ya">Sincronizar ahora</button>${enPC ? '<button class="boton" id="sync-cambiar">Cambiar la contraseña</button>' : ''}<button class="boton" id="sync-no">Desactivar en este aparato</button></div>`;
    $('#sync-ya', el).onclick = () => sincronizarAhora(true);
    if (enPC) $('#sync-cambiar', el).onclick = () => pintarNube(el, true);
    $('#sync-no', el).onclick = () => { if (confirm('¿Desactivar la sincronización en este aparato? Tu progreso se queda aquí y en la nube.')) { NUBE.olvidar(); pintarNube(el); } };
    return;
  }
  if (!enPC && !NUBE.publicada()) { el.innerHTML = `<p class="suave" style="margin:0">Se activa desde la app del PC (Ajustes) o en el móvil desde <b>${URL_PUBLICA}</b>.</p>`; return; }
  el.innerHTML = '<p class="suave" style="margin:0">Comprobando…</p>';
  NUBE.leerLlave().then((llave) => {
    const nueva = enPC && (!llave || cambiar);
    el.innerHTML = `<p style="margin-top:0">${nueva ? 'Elige una contraseña (8 caracteres o más). Con ella el iPhone abre el temario cifrado desde cualquier sitio y tu progreso se sincroniza entre el PC y el móvil. No se guarda en ningún servidor: si la olvidas, crea otra aquí.' : 'Escribe tu contraseña para sincronizar este aparato.'}</p>
      <form id="f-nube"><div class="campo"><label for="n1">Contraseña</label><input id="n1" type="password" minlength="8" autocomplete="${nueva ? 'new-password' : 'current-password'}" required></div>
      ${nueva ? '<div class="campo"><label for="n2">Repítela</label><input id="n2" type="password" minlength="8" autocomplete="new-password" required></div>' : ''}
      <div class="botones"><button class="boton primario" type="submit">${nueva ? 'Crear y activar' : 'Activar'}</button>${cambiar ? '<button class="boton" type="button" id="n-cancelar">Cancelar</button>' : ''}</div>
      <p id="n-msg" class="suave peque" role="status"></p></form>`;
    if (cambiar) $('#n-cancelar', el).onclick = () => pintarNube(el);
    $('#f-nube', el).onsubmit = async (e) => {
      e.preventDefault();
      const msg = $('#n-msg', el); const p1 = $('#n1', el).value;
      if (nueva && p1 !== $('#n2', el).value) { msg.textContent = 'Las dos contraseñas no coinciden.'; return; }
      msg.textContent = 'Un momento…';
      try {
        if (nueva) await NUBE.crearLlave(p1);
        else { const r = await NUBE.desbloquear(p1); if (r !== 'ok') { msg.textContent = r === 'mal' ? 'Esa no es la contraseña.' : 'Todavía no hay contraseña: créala en la app del PC.'; return; } }
        await sincronizarAhora(true);
        pintarNube(el);
        if (nueva) aviso('Contraseña creada. En cuanto se publique la app, el iPhone podrá entrar con ella');
      } catch (err) { msg.textContent = String(err.message || err); }
    };
  });
}
// Versión publicada: la primera vez en cada aparato pide la contraseña que abre el temario cifrado.
function pedirContrasena() {
  return NUBE.leerLlave().then(async (llave) => (!llave && (await NUBE.leerAlta()) ? pedirAlta() : pedirContrasenaNormal()));
}
// Primera vez, desde el móvil: código de alta de un solo uso + contraseña nueva (que no sale del aparato).
function pedirAlta() {
  return new Promise((listo) => {
    $('#main').innerHTML = `<div class="tarjeta" style="max-width:440px;margin:24px auto">
      <p class="voz">Sala de Estudio C1</p><h2 style="margin:4px 0 8px">Crea tu contraseña</h2>
      <p class="suave">Escribe el código de alta que te dio Claude y elige tu contraseña (8 caracteres o más). Con ella entrarás en este y en otros aparatos, y se sincronizará tu progreso. No sale de este móvil.</p>
      <form id="f-alta"><div class="campo"><label for="a-cod">Código de alta</label><input id="a-cod" autocapitalize="characters" autocorrect="off" autocomplete="one-time-code" spellcheck="false" required></div>
      <div class="campo"><label for="a-p1">Contraseña nueva</label><input id="a-p1" type="password" minlength="8" autocomplete="new-password" required></div>
      <div class="campo"><label for="a-p2">Repítela</label><input id="a-p2" type="password" minlength="8" autocomplete="new-password" required></div>
      <button class="boton primario" type="submit">Crear y entrar</button><p id="a-msg" class="suave peque" role="status"></p></form></div>`;
    $('#f-alta').onsubmit = async (e) => {
      e.preventDefault();
      const msg = $('#a-msg'); const p1 = $('#a-p1').value;
      if (p1 !== $('#a-p2').value) { msg.textContent = 'Las dos contraseñas no coinciden.'; return; }
      msg.textContent = 'Un momento…';
      const r = await NUBE.darDeAlta($('#a-cod').value, p1).catch(() => 'red');
      if (r === 'ok') return listo();
      msg.textContent = r === 'mal-codigo' ? 'Ese código no es correcto: revísalo (no lleva 0, O, 1, I ni L).' : r === 'sin-alta' ? 'El código de alta ya no está activo.' : 'Sin conexión o error al guardar: inténtalo de nuevo.';
    };
  });
}
function pedirContrasenaNormal() {
  return new Promise((listo) => {
    $('#main').innerHTML = `<div class="tarjeta" style="max-width:440px;margin:24px auto">
      <p class="voz">Sala de Estudio C1</p><h2 style="margin:4px 0 8px">Escribe tu contraseña</h2>
      <p class="suave">El temario va cifrado. Es la contraseña que elegiste en el PC (Ajustes → Sincronización). Se recuerda en este aparato y, además, sincroniza tu progreso.</p>
      <form id="f-clave"><div class="campo"><label for="clave">Contraseña</label><input id="clave" type="password" autocomplete="current-password" required></div>
      <button class="boton primario" type="submit">Entrar</button><p id="clave-msg" class="suave peque" role="status"></p></form></div>`;
    $('#f-clave').onsubmit = async (e) => {
      e.preventDefault();
      const msg = $('#clave-msg'); msg.textContent = 'Comprobando…';
      const r = await NUBE.desbloquear($('#clave').value).catch(() => 'red');
      if (r === 'ok') return listo();
      msg.textContent = r === 'mal' ? 'Esa contraseña no abre el temario. Prueba otra vez.' : r === 'sin-llave' ? 'Aún no has creado la contraseña: hazlo en el PC, en Ajustes → Sincronización y acceso desde fuera.' : 'Sin conexión: hace falta internet la primera vez.';
    };
  });
}
// Combina dos progresos: une los intentos por fecha y se queda con la tarjeta de repaso más reciente.
function fusionar(otro) {
  for (const [id, lista] of Object.entries(otro.intentos || {})) {
    const vistos = new Set((E.intentos[id] || []).map((x) => x[0]));
    E.intentos[id] = [...(E.intentos[id] || []), ...lista.filter((x) => !vistos.has(x[0]))].sort((a, b) => a[0] - b[0]).slice(-30);
  }
  for (const [id, c] of Object.entries(otro.fsrs || {})) {
    const m = E.fsrs[id];
    if (!m || new Date(c.last_review || 0) > new Date(m.last_review || 0)) E.fsrs[id] = c;
  }
  for (const [t, v] of Object.entries(otro.vueltas || {})) E.vueltas[t] = { v1: (E.vueltas[t] || {}).v1 || v.v1, v2: (E.vueltas[t] || {}).v2 || v.v2 };
  const ts = new Set(E.sims.map((s) => s.ts)); E.sims.push(...(otro.sims || []).filter((s) => !ts.has(s.ts))); E.sims.sort((a, b) => a.ts - b.ts);
  for (const [d, n] of Object.entries(otro.dias || {})) E.dias[d] = Math.max(E.dias[d] || 0, n);
  E.vistos = Object.assign({}, otro.vistos || {}, E.vistos || {});
  E.hist = Object.assign({}, otro.hist || {}, E.hist || {});
  const tsS = new Set((E.sups || []).map((x) => x.ts)); E.sups = [...(E.sups || []), ...(otro.sups || []).filter((x) => !tsS.has(x.ts))].sort((a, b) => a.ts - b.ts);
  E.hechos = Object.assign({}, otro.hechos || {}, E.hechos || {});
  if (otro.foco) { const f = focoDatos(); for (const k of ['dias', 'sesiones']) for (const [d, n] of Object.entries(otro.foco[k] || {})) f[k][d] = Math.max(f[k][d] || 0, n); }
  if (otro.inicio && (!E.inicio || otro.inicio < E.inicio)) E.inicio = otro.inicio;
}
function aplicarTema() {
  const t = E.ajustes.tema;
  if (t === 'claro' || t === 'oscuro') document.documentElement.dataset.tema = t; else delete document.documentElement.dataset.tema;
}

// ----------------------------------------------------------------- app viva: transiciones, tacto y modo foco
const MENOS_MOV = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Vibración: Android con navigator.vibrate; en iPhone (iOS 18+) el truco del interruptor nativo da un toque háptico.
const TACTO = (() => {
  let sw = null;
  const ios = () => {
    if (!sw) {
      const l = document.createElement('label'); l.setAttribute('aria-hidden', 'true');
      l.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';
      l.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(l); sw = l;
    }
    sw.click();
  };
  return (tipo = 'toque') => {
    if (E.ajustes.vibrar === false) return;
    const pat = { toque: 8, bien: [14], mal: [28, 60, 28], fin: [20, 80, 20, 80, 40] }[tipo] || 8;
    if (navigator.vibrate) { try { navigator.vibrate(pat); } catch (_) { /* sin vibración */ } }
    else if (/iP(hone|ad|od)/.test(navigator.userAgent)) { ios(); if (tipo === 'mal' || tipo === 'fin') setTimeout(ios, 110); }
  };
})();
// Onda al pulsar botones, filas, opciones y pestañas.
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.boton, .fila-tema, .op:not([disabled]), .pestana, .aviso-linea, button.chip, .mt, .foco-pill');
  if (!el || MENOS_MOV()) return;
  const r = el.getBoundingClientRect(); const d = Math.max(r.width, r.height) * 1.2;
  const o = document.createElement('span'); o.className = 'onda';
  o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.classList.add('con-onda'); el.appendChild(o); setTimeout(() => o.remove(), 600);
}, { passive: true });
document.addEventListener('click', (e) => { if (e.target.closest('.pestana, .enlace-lateral, button.chip, .tarea')) TACTO('toque'); });
// Cifras que cuentan hacia su valor al aparecer.
function animarCifras(raiz) {
  if (MENOS_MOV()) return;
  $$('[data-cuenta]', raiz).forEach((el) => {
    const fin = +el.dataset.cuenta, dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '';
    if (!isFinite(fin) || fin === 0) return;
    const t0 = performance.now(), dur = 700;
    const paso = (t) => { const k = Math.min(1, (t - t0) / dur); const v = fin * (1 - Math.pow(1 - k, 3)); el.textContent = fmt(v, dec) + suf; if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  });
}
// Confeti discreto al terminar bien una sesión o el plan del día.
function confeti() {
  if (MENOS_MOV()) return;
  const c = document.createElement('div'); c.className = 'confeti'; c.setAttribute('aria-hidden', 'true');
  const cols = ['var(--oro)', 'var(--accent)', 'var(--ok)', '#e9c77f'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${50 + (Math.random() - .5) * 30}%;background:${cols[i % 4]};--x:${(Math.random() - .5) * 340}px;--y:${-180 - Math.random() * 260}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 90}ms`;
    c.appendChild(p);
  }
  document.body.appendChild(c); setTimeout(() => c.remove(), 1600);
}

// --- modo foco: Pomodoro con ruido de fondo y pantalla encendida
const FOCO_PRESETS = [[25, 5, 'Clásico'], [50, 10, 'Profundo'], [90, 15, 'Simulacro']];
const FOCO = { t: null, ruido: null, lock: null };
function focoEstado() { return (E.focoActual = E.focoActual || null); }
function focoDatos() { return (E.foco = E.foco || { dias: {}, sesiones: {} }); }
function focoRestante() {
  const f = focoEstado(); if (!f) return 0;
  const tot = (f.fase === 'estudio' ? f.est : f.desc) * 60000;
  const usado = f.pausa ? f.usado : f.usado + (Date.now() - f.desde);
  return Math.max(0, tot - usado);
}
function focoEmpezar(est, desc, intencion = '') {
  E.focoActual = { fase: 'estudio', est, desc, desde: Date.now(), usado: 0, pausa: false, intencion, ciclo: 1 };
  E.ajustes.foco = [est, desc]; guardar(false); focoTic(); pedirLuz(); TACTO('toque');
}
function focoPausa() {
  const f = focoEstado(); if (!f) return;
  if (f.pausa) { f.pausa = false; f.desde = Date.now(); pedirLuz(); } else { f.usado += Date.now() - f.desde; f.pausa = true; soltarLuz(); }
  guardar(false); focoTic(); TACTO('toque');
}
function focoParar() {
  const f = focoEstado(); if (!f) return;
  if (f.fase === 'estudio') { const min = Math.floor((f.usado + (f.pausa ? 0 : Date.now() - f.desde)) / 60000); if (min > 0) sumarFoco(min, false); }
  E.focoActual = null; guardar(); soltarLuz(); ruidoParar(); focoTic();
}
function sumarFoco(min, sesion) {
  const d = focoDatos(), k = hoy();
  d.dias[k] = (d.dias[k] || 0) + min; if (sesion) d.sesiones[k] = (d.sesiones[k] || 0) + 1;
}
function focoCambioFase() {
  const f = focoEstado();
  if (f.fase === 'estudio') { sumarFoco(f.est, true); f.fase = 'descanso'; aviso('¡Bloque terminado! Toca descansar'); campana(2); confeti(); }
  else { f.fase = 'estudio'; f.ciclo++; aviso('Descanso terminado: a por otro bloque'); campana(1); }
  f.desde = Date.now(); f.usado = 0; guardar(); TACTO('fin');
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
    try { new Notification(f.fase === 'descanso' ? 'Bloque terminado' : 'Descanso terminado', { body: f.fase === 'descanso' ? `Descansa ${f.desc} minutos.` : 'Vuelve a la Sala de Estudio.', icon: 'icons/icon-192.png' }); } catch (_) { /* sin aviso */ }
  }
}
function focoTic() {
  clearInterval(FOCO.t);
  const f = focoEstado();
  pintarPildora();
  if (!f) return;
  FOCO.t = setInterval(() => {
    if (!focoEstado()) return clearInterval(FOCO.t);
    if (!focoEstado().pausa && focoRestante() <= 0) focoCambioFase();
    pintarPildora();
    if (ruta().vista === 'foco') pintarReloj();
  }, 500);
}
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function pintarPildora() {
  let p = $('#foco-pill');
  const f = focoEstado();
  if (!f || ruta().vista === 'foco') { if (p) p.remove(); return; }
  if (!p) { p = document.createElement('a'); p.id = 'foco-pill'; p.className = 'foco-pill'; p.href = '#/foco'; document.body.appendChild(p); }
  p.classList.toggle('descanso', f.fase === 'descanso'); p.classList.toggle('pausa', !!f.pausa);
  p.innerHTML = `<i aria-hidden="true"></i><span>${f.fase === 'estudio' ? 'Foco' : 'Descanso'}</span><b class="num">${mmss(focoRestante())}</b>`;
  p.setAttribute('aria-label', `${f.fase === 'estudio' ? 'Bloque de foco' : 'Descanso'}: quedan ${mmss(focoRestante())}`);
}
function pintarReloj() {
  const f = focoEstado(); const el = $('#foco-reloj'); if (!el) return;
  const tot = f ? (f.fase === 'estudio' ? f.est : f.desc) * 60000 : (E.ajustes.foco || [25])[0] * 60000;
  const rest = f ? focoRestante() : tot;
  el.querySelector('.anillo-v').style.strokeDashoffset = String(1 - rest / tot);
  el.querySelector('.tiempo').textContent = mmss(rest);
}
async function pedirLuz() { try { if ('wakeLock' in navigator && !FOCO.lock) { FOCO.lock = await navigator.wakeLock.request('screen'); FOCO.lock.addEventListener('release', () => (FOCO.lock = null)); } } catch (_) { /* sin bloqueo de pantalla */ } }
function soltarLuz() { if (FOCO.lock) { FOCO.lock.release().catch(() => {}); FOCO.lock = null; } }
document.addEventListener('visibilitychange', () => { const f = focoEstado(); if (!document.hidden && f && !f.pausa) { pedirLuz(); focoTic(); } });

// Ruido de fondo generado en el momento (sin descargas): marrón, rosa o lluvia.
let AUDIO = null;
function audioCtx() { if (!AUDIO) AUDIO = new (window.AudioContext || window.webkitAudioContext)(); if (AUDIO.state === 'suspended') AUDIO.resume(); return AUDIO; }
function ruidoParar() { if (FOCO.ruido) { try { FOCO.ruido.src.stop(); } catch (_) { /* ya parado */ } FOCO.ruido = null; } }
function ruidoTocar(tipo, vol) {
  ruidoParar(); if (!tipo) return;
  const ctx = audioCtx(); const n = ctx.sampleRate * 4; const buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (tipo === 'marron') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      else if (tipo === 'rosa') { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
      else { last = (last + 0.06 * w) / 1.06; d[i] = last * 2 + (Math.random() < 0.0009 ? (Math.random() - .5) * 0.6 : 0); }
    }
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const g = ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 1.2);
  let nodo = src;
  if (tipo === 'lluvia') { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 400; src.connect(f); nodo = f; }
  nodo.connect(g); g.connect(ctx.destination); src.start();
  FOCO.ruido = { src, g, tipo };
}
function campana(n = 1) {
  if (E.ajustes.sonido === false) return;
  try {
    const ctx = audioCtx();
    for (let k = 0; k < n; k++) {
      const t = ctx.currentTime + k * 0.32; const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = k ? 784 : 659.25;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1.2);
    }
  } catch (_) { /* sin audio */ }
}

function vFoco(main) {
  cabecera('Modo foco');
  const f = focoEstado(); const d = focoDatos();
  const [est, desc] = E.ajustes.foco || [25, 5];
  const d7 = []; for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); d7.push(x.toLocaleDateString('sv-SE')); }
  const maxD = Math.max(30, ...d7.map((k) => d.dias[k] || 0));
  const semana = d7.reduce((s, k) => s + (d.dias[k] || 0), 0);
  const ruido = FOCO.ruido ? FOCO.ruido.tipo : '';
  const vol = E.ajustes.volRuido ?? 0.35;
  main.innerHTML = `
    <section class="foco ${f ? f.fase : 'parado'} ${f && f.pausa ? 'en-pausa' : ''}">
      <p class="ceja">${f ? (f.fase === 'estudio' ? `Bloque ${f.ciclo} · concentración` : 'Descanso') : 'Prepara tu bloque'}</p>
      <div class="foco-reloj" id="foco-reloj">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="anillo-f" cx="60" cy="60" r="54" pathLength="1"/><circle class="anillo-v" cx="60" cy="60" r="54" pathLength="1"/></svg>
        <div class="centro"><b class="tiempo num">${mmss(f ? focoRestante() : est * 60000)}</b><span>${f ? (f.pausa ? 'en pausa' : f.fase === 'estudio' ? 'para el descanso' : 'para volver') : `${est} + ${desc} min`}</span></div>
        ${f && f.fase === 'descanso' && !f.pausa ? '<div class="respira" aria-hidden="true"></div>' : ''}
      </div>
      ${f && f.intencion ? `<p class="foco-intencion">«${esc(f.intencion)}»</p>` : ''}
      ${f && f.fase === 'descanso' ? '<p class="suave" style="text-align:center">Levántate, bebe agua y sigue el círculo: inspira cuando crece, suelta cuando encoge.</p>' : ''}
      ${f ? `<div class="botones foco-botones">
          <button class="boton primario" id="f-pausa">${f.pausa ? 'Seguir' : 'Pausar'}</button>
          <button class="boton" id="f-parar">Terminar</button>
          ${f.fase === 'estudio' ? '<a class="boton" href="#/test/plan/inteligente">Estudiar ahora</a>' : ''}
        </div>` : `
        <div class="campo" style="margin-top:6px"><span class="etq">Duración</span><div class="opciones-fila">${FOCO_PRESETS.map(([a, b, n]) => `<button class="chip" data-pre="${a},${b}" aria-pressed="${a === est && b === desc}">${n} · ${a}/${b}</button>`).join('')}</div></div>
        <div class="campo"><label for="f-int">¿Qué vas a hacer en este bloque?</label><input id="f-int" maxlength="80" placeholder="Por ejemplo: tema III.3, recursos administrativos" value="${esc(E.ajustes.intencion || '')}"></div>
        <button class="boton primario ancho" id="f-empezar">Empezar ${est} minutos de foco</button>`}
    </section>
    <div class="seccion"><h2>Ambiente</h2></div>
    <div class="tarjeta">
      <div class="opciones-fila" role="group" aria-label="Ruido de fondo">${[['', 'Silencio'], ['marron', 'Ruido marrón'], ['rosa', 'Ruido rosa'], ['lluvia', 'Lluvia']].map(([k, n]) => `<button class="chip" data-ruido="${k}" aria-pressed="${ruido === k}">${n}</button>`).join('')}</div>
      <div class="campo" style="margin:14px 0 0"><label for="f-vol">Volumen</label><input id="f-vol" type="range" min="0.05" max="1" step="0.05" value="${vol}"></div>
      <div class="botones" style="margin-top:12px">
        <button class="boton peque" id="f-pantalla">${document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>
        ${'Notification' in window && Notification.permission === 'default' ? '<button class="boton peque" id="f-notif">Avisarme al terminar</button>' : ''}
      </div>
      <p class="suave peque" style="margin:10px 0 0">Mientras corre un bloque, la pantalla no se apaga y el reloj te sigue en una píldora sobre la barra inferior. El ruido marrón tapa voces y ruidos de casa sin distraer.</p>
    </div>
    <div class="seccion"><h2>Tu concentración</h2><span class="mas num" style="color:var(--ink-3)">${fmt(semana)} min esta semana</span></div>
    <div class="tarjeta">
      <div class="semana-foco">${d7.map((k) => { const m = d.dias[k] || 0; return `<div><i style="height:${Math.max(4, (100 * m) / maxD)}%" class="${k === hoy() ? 'hoy' : ''}" title="${m} min"></i><span>${new Date(k + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'narrow' })}</span></div>`; }).join('')}</div>
      <p class="suave peque" style="margin:10px 0 0">Hoy: <b>${fmt(d.dias[hoy()] || 0)} min</b> en ${d.sesiones[hoy()] || 0} ${(d.sesiones[hoy()] || 0) === 1 ? 'bloque completo' : 'bloques completos'}.</p>
    </div>`;
  pintarReloj();
  $$('[data-pre]', main).forEach((b) => (b.onclick = () => { E.ajustes.foco = b.dataset.pre.split(',').map(Number); guardar(false); pintar.mantenerScroll = true; pintar(); }));
  $$('[data-ruido]', main).forEach((b) => (b.onclick = () => { ruidoTocar(b.dataset.ruido, +$('#f-vol').value); pintar.mantenerScroll = true; pintar(); }));
  $('#f-vol', main).oninput = (e) => { E.ajustes.volRuido = +e.target.value; if (FOCO.ruido) FOCO.ruido.g.gain.value = +e.target.value; };
  $('#f-vol', main).onchange = () => guardar(false);
  if ($('#f-empezar', main)) $('#f-empezar', main).onclick = () => { const t = $('#f-int').value.trim(); E.ajustes.intencion = t; focoEmpezar(est, desc, t); pintar.mantenerScroll = true; pintar(); };
  if ($('#f-pausa', main)) $('#f-pausa', main).onclick = () => { focoPausa(); pintar.mantenerScroll = true; pintar(); };
  if ($('#f-parar', main)) $('#f-parar', main).onclick = () => { focoParar(); pintar.mantenerScroll = true; pintar(); };
  $('#f-pantalla', main).onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => aviso('Este navegador no deja usar pantalla completa')).finally(() => setTimeout(() => { pintar.mantenerScroll = true; pintar(); }, 200)); };
  if ($('#f-notif', main)) $('#f-notif', main).onclick = () => Notification.requestPermission().then(() => { pintar.mantenerScroll = true; pintar(); });
}

// ----------------------------------------------------------------- teclado (PC)
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
  const { vista } = ruta();
  const k = e.key.toLowerCase();
  if (vista === 'test' && sesion && sesion.i < sesion.ids.length) {
    const id = sesion.ids[sesion.i];
    if (!sesion.resp[id] && 'abcd1234'.includes(k) && k) { e.preventDefault(); responder('abcd'.includes(k) ? 'abcd'.indexOf(k) : +k - 1); }
    else if (sesion.resp[id] && (k === 'enter' || k === 'arrowright' || k === ' ')) { e.preventDefault(); siguiente(); }
  } else if (vista === 'simulacro' && simu && !simu.fin) {
    if ('abcd1234'.includes(k) && k) { e.preventDefault(); const b = $$('.op')['abcd'.includes(k) ? 'abcd'.indexOf(k) : +k - 1]; b && b.click(); }
    else if (k === 'arrowright') $('#sig') && $('#sig').click();
    else if (k === 'arrowleft') $('#ant') && !$('#ant').disabled && $('#ant').click();
  }
});

// ----------------------------------------------------------------- arranque
async function arrancar() {
  aplicarTema();
  pintarNav(ruta().vista);
  try {
    if (NUBE.publicada()) {
      if (!NUBE.tieneClave()) await pedirContrasena();
      D = await NUBE.leerDatos('contenido');
    } else {
      const r = await fetch('data/contenido.json');
      if (!r.ok) throw new Error(r.status);
      D = await r.json();
    }
  } catch (err) {
    $('#main').innerHTML = `<div class="vacio"><p><b>No se pudo cargar el contenido.</b></p><p>Comprueba que la app se abre desde su dirección (no como archivo suelto) y vuelve a intentarlo.</p><button class="boton" onclick="location.reload()">Reintentar</button></div>`;
    return;
  }
  D.preguntas.forEach((q) => { Q[q.id] = aplicarHoy(q); (PT[q.tema] = PT[q.tema] || []).push(q.id); });
  D.temas.forEach((t) => (T[t.id] = t));
  D.convocatorias.forEach((c) => (CONV[c.id] = c));
  pintar();
  focoTic();
  sincronizarAhora();
  Promise.all([cargarTemario(), cargarVigia()]).then(() => { avisarCambiosAlAbrir(); if (avisosVigia().length && ['inicio', 'tema'].includes(ruta().vista) && !$('#hoja-cambios')) { pintar.mantenerScroll = true; pintar(); } }).catch(() => {});
  cargarTemario().then(() => { if (['inicio', 'tema', 'temas', 'plan', 'preparador'].includes(ruta().vista)) { pintar.mantenerScroll = true; pintar(); } });
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
arrancar();
