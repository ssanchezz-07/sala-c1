/* Sala de Estudio C1 · nube.js — todo se hace en el aparato con WebCrypto; ni GitHub ni Supabase ven nada legible.
   1) Contenido cifrado (versión publicada en GitHub Pages): data/*.enc = iv (12 bytes) + AES-256-GCM(gzip(JSON)).
      La clave del contenido viaja envuelta con la contraseña de Pablo en data/llave.json (PBKDF2-SHA256).
   2) Progreso sincronizado (PC ⇄ móvil): se cifra con una clave derivada de la misma contraseña y se guarda en
      Supabase (tabla sync, funciones leer_resumen y guardar_si_version), en una fila cuyo nombre también sale de ella. */
const NUBE = (() => {
  const SERVIDOR = 'https://scymqnqxivijudkzajkj.supabase.co';
  const PUBLICA = 'sb_publishable_QWuDZy-chNZvtspmeOMXLg_1ARFAikx'; // clave pública del proyecto (las tablas solo se tocan por funciones)
  const SAL_SYNC = 'sala-estudio-c1/sincronizacion/v1';
  const VUELTAS_SYNC = 310000;
  const K = { cont: 'c1.clave.contenido', sync: 'c1.clave.sync', id: 'c1.sync.id', ver: 'c1.sync.version', huella: 'c1.sync.huella', cuando: 'c1.sync.cuando' };
  const te = new TextEncoder();
  const td = new TextDecoder();

  const aB64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');

  async function derivar(contrasena, sal, vueltas) {
    const base = await crypto.subtle.importKey('raw', te.encode(contrasena), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: typeof sal === 'string' ? te.encode(sal) : sal, iterations: vueltas }, base, 256));
  }
  const clave = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function cifrar(raw, datos) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await clave(raw), datos));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
  }
  async function descifrar(raw, datos) {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: datos.slice(0, 12) }, await clave(raw), datos.slice(12)));
  }
  const comprimir = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  const descomprimir = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

  // ------------------------------------------------------------- contenido cifrado
  // versión publicada (GitHub Pages); «c1.probar.publicada» = 1 solo sirve para probarla en local
  const publicada = () => /\.github\.io$/.test(location.hostname) || localStorage.getItem('c1.probar.publicada') === '1';
  const tieneClave = () => !!localStorage.getItem(K.cont);

  // La llave (la clave del contenido envuelta con la contraseña) está en data/llave.json; si la contraseña se creó
  // en el móvil con el código de alta y aún no se ha publicado, está en Supabase (no es secreta: sin contraseña no abre nada).
  async function idLlave() {
    const base = 'sala-estudio-c1/llave/' + (localStorage.getItem('c1.probar.publicada') === '1' && !/\.github\.io$/.test(location.hostname) ? 'prueba' : 'v1');
    return 'salac1-' + hex(await crypto.subtle.digest('SHA-256', te.encode(base))).slice(0, 56);
  }
  async function leerLlave() {
    const r = await fetch('data/llave.json', { cache: 'no-store' }).catch(() => null);
    if (r && r.status === 200) return r.json();   // 204 en el PC: aún no hay contraseña
    try {
      const filas = await rpc('leer_resumen', { p_id: await idLlave(), p_version: 0 });
      return filas && filas.length ? JSON.parse(filas[0].datos) : null;
    } catch (_) { return null; }
  }
  async function leerAlta() {
    const r = await fetch('data/alta.json', { cache: 'no-store' }).catch(() => null);
    return r && r.status === 200 ? r.json() : null;
  }
  const normalizar = (codigo) => codigo.toUpperCase().replace(/[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g, '');
  // Primera vez desde el móvil: el código de alta abre la clave del contenido y la contraseña nueva la vuelve a cerrar.
  async function darDeAlta(codigo, contrasena) {
    const alta = await leerAlta();
    if (!alta) return 'sin-alta';
    let raw;
    try {
      raw = await descifrar(await derivar(normalizar(codigo), deB64(alta.sal), alta.vueltas), Uint8Array.from([...deB64(alta.iv), ...deB64(alta.k)]));
    } catch (_) { return 'mal-codigo'; }
    const llave = await envolver(raw, contrasena);
    const id = await idLlave();
    let v = await rpc('guardar_si_version', { p_id: id, p_datos: JSON.stringify(llave), p_version: 0 });
    if (v === -1) {   // ya había una llave (otro intento): se sustituye, porque quien tiene el código de alta puede
      const filas = await rpc('leer_resumen', { p_id: id, p_version: 0 });
      v = await rpc('guardar_si_version', { p_id: id, p_datos: JSON.stringify(llave), p_version: filas[0].version });
    }
    if (!(v > 0)) throw new Error('No se pudo guardar la llave en la nube');
    localStorage.setItem(K.cont, aB64(raw));
    await prepararSync(contrasena);
    return 'ok';
  }
  async function envolver(raw, contrasena) {
    const sal = crypto.getRandomValues(new Uint8Array(16));
    const vueltas = 310000;
    const env = await cifrar(await derivar(contrasena, sal, vueltas), raw);
    return { v: 1, sal: aB64(sal), vueltas, iv: aB64(env.slice(0, 12)), k: aB64(env.slice(12)) };
  }
  // Comprueba la contraseña con la llave: si abre, recuerda en este aparato la clave del contenido y la de sincronizar.
  async function desbloquear(contrasena) {
    const llave = await leerLlave();
    if (!llave) return (await leerAlta()) ? 'alta' : 'sin-llave';
    try {
      const kek = await derivar(contrasena, deB64(llave.sal), llave.vueltas);
      const raw = await descifrar(kek, Uint8Array.from([...deB64(llave.iv), ...deB64(llave.k)]));
      localStorage.setItem(K.cont, aB64(raw));
    } catch (_) { return 'mal'; }
    await prepararSync(contrasena);
    return 'ok';
  }
  async function leerDatos(nombre) {
    const r = await fetch(`data/${nombre}.enc`);
    if (!r.ok) throw new Error(r.status);
    return JSON.parse(td.decode(await descomprimir(await descifrar(deB64(localStorage.getItem(K.cont)), new Uint8Array(await r.arrayBuffer())))));
  }
  // En el PC: envuelve la clave del contenido (que da el servidor local) con una contraseña nueva y guarda la llave.
  async function crearLlave(contrasena) {
    const r = await fetch('privado/clave', { headers: { 'X-Sala': '1' } });
    if (!r.ok) throw new Error('Solo se puede hacer desde la app del PC');
    const raw = deB64((await r.json()).k);
    const llave = await envolver(raw, contrasena);
    const w = await fetch('privado/llave', { method: 'POST', headers: { 'X-Sala': '1', 'Content-Type': 'application/json' }, body: JSON.stringify(llave) });
    if (!w.ok) throw new Error('No se pudo guardar la llave');
    localStorage.setItem(K.cont, aB64(raw));
    await prepararSync(contrasena);
  }

  // ------------------------------------------------------------- progreso sincronizado
  async function prepararSync(contrasena) {
    const raw = await derivar(contrasena, SAL_SYNC, VUELTAS_SYNC);
    const id = 'salac1-' + hex(await crypto.subtle.digest('SHA-256', raw)).slice(0, 56);   // 63 caracteres (la tabla admite 32-64)
    if (localStorage.getItem(K.id) !== id) { localStorage.removeItem(K.ver); localStorage.removeItem(K.huella); }
    localStorage.setItem(K.sync, aB64(raw));
    localStorage.setItem(K.id, id);
  }
  const syncActiva = () => !!(localStorage.getItem(K.sync) && localStorage.getItem(K.id));
  function olvidar() { Object.values(K).forEach((k) => localStorage.removeItem(k)); }
  const ultimaVez = () => +localStorage.getItem(K.cuando) || 0;

  async function rpc(fn, cuerpo) {
    const r = await fetch(`${SERVIDOR}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: PUBLICA, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    if (!r.ok) throw new Error(`${fn}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.json();
  }
  async function bajar() {
    const filas = await rpc('leer_resumen', { p_id: localStorage.getItem(K.id), p_version: 0 });
    if (!filas || !filas.length) return null;
    const raw = deB64(localStorage.getItem(K.sync));
    return { version: filas[0].version, estado: JSON.parse(td.decode(await descomprimir(await descifrar(raw, deB64(filas[0].datos))))) };
  }
  async function subir(estado, version) {
    const raw = deB64(localStorage.getItem(K.sync));
    const datos = aB64(await cifrar(raw, await comprimir(te.encode(JSON.stringify(estado)))));
    return rpc('guardar_si_version', { p_id: localStorage.getItem(K.id), p_datos: datos, p_version: version });
  }
  // Baja lo de la nube, lo combina con lo de este aparato (fusionar) y sube el resultado si ha cambiado.
  // Si otro aparato guardó entre medias (-1), vuelve a empezar (como mucho tres veces).
  let enCurso = null;
  function sincronizar(obtenerEstado, fusionar) {
    if (!syncActiva() || !navigator.onLine) return Promise.resolve('apagada');
    if (enCurso) return enCurso;
    enCurso = (async () => {
      try {
        for (let intento = 0; intento < 3; intento++) {
          const nube = await bajar();
          let cambiado = false;
          if (nube) {
            const antes = JSON.stringify(obtenerEstado());
            fusionar(nube.estado);
            cambiado = JSON.stringify(obtenerEstado()) !== antes;
          }
          const huella = hex(await crypto.subtle.digest('SHA-256', te.encode(JSON.stringify(obtenerEstado()))));
          if (nube && huella === localStorage.getItem(K.huella) && nube.version === +localStorage.getItem(K.ver)) {
            localStorage.setItem(K.cuando, Date.now()); return cambiado ? 'bajado' : 'igual';
          }
          const v = await subir(obtenerEstado(), nube ? nube.version : 0);
          if (v > 0) {
            localStorage.setItem(K.ver, v); localStorage.setItem(K.huella, huella); localStorage.setItem(K.cuando, Date.now());
            return cambiado ? 'bajado' : 'subido';
          }
          if (v === -2) throw new Error('rechazado');
        }
        throw new Error('conflicto');
      } finally { enCurso = null; }
    })();
    return enCurso;
  }

  return { publicada, tieneClave, desbloquear, leerDatos, crearLlave, leerLlave, leerAlta, darDeAlta, syncActiva, prepararSync, sincronizar, olvidar, ultimaVez };
})();
