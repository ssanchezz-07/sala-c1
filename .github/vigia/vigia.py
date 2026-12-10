"""Vigía del BOE: cada mañana mira si ha cambiado algún artículo de las leyes del temario y lo deja en data/vigia.json.

Lo lanza la GitHub Action .github/workflows/vigia-boe.yml (todos los días, 7:00 hora de Madrid). Solo usa datos
públicos: data/leyes.json (las 62 normas del Código con la fecha de cada artículo) y la API de datos abiertos del BOE.
No toca el temario ni las respuestas: avisa. La app cruza el aviso con tus temas y preguntas al abrirse.

Qué mira, norma a norma:
1. /texto/indice: la fecha de actualización de cada artículo. Si es posterior a la de leyes.json, baja ese artículo
   (/texto/bloque/<id>) y compara el texto. Si el texto es el mismo (reproceso técnico del BOE), no avisa.
2. /analisis: las normas posteriores que la modifican, derogan o convalidan. Las nuevas desde la última pasada se
   avisan aunque el BOE aún no haya consolidado el texto (suele tardar unos días).
OJO: la «fecha_actualizacion» de /metadatos cambia por reprocesos sin cambio de texto; por eso no se usa.

Los avisos duran hasta que en el PC se vuelve a pasar tools/leyes.py (leyes.json nuevo = nueva base).

    python .github/vigia/vigia.py                 → actualiza data/vigia.json (y abre un issue si hay novedades)
    python .github/vigia/vigia.py --sin-issue     → sin issue
"""
from __future__ import annotations

import datetime
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

try:
    from defusedxml import ElementTree as ET   # XML de fuera: sin entidades externas
except ImportError:   # pragma: no cover
    from xml.etree import ElementTree as ET

RAIZ = Path(__file__).resolve().parents[2]
LEYES = RAIZ / "data" / "leyes.json"
SALIDA = RAIZ / "data" / "vigia.json"
API = "https://www.boe.es/datosabiertos/api/legislacion-consolidada"
PAUSA = float(os.environ.get("VIGIA_PAUSA", "0.6"))
# Relaciones de «referencias posteriores» que cambian algo de la norma (no las que solo la citan o desarrollan).
RELEVANTE = re.compile(r"MODIFICA|DEROGA|A[ÑN]ADE|CONVALIDA|SUSPENDE|ANULA|DECLARA|SIN EFECTO|PRORROGA|INTERPRETA|CORRECCI", re.I)

pedir_impl = None   # las pruebas lo sustituyen por un lector de ficheros


def pedir(url: str, accept: str):
    if pedir_impl:
        return pedir_impl(url, accept)
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": "sala-estudio-c1-vigia"})
    for espera in (0, 5, 20, 60):
        time.sleep(espera or PAUSA)
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read()
        except urllib.error.HTTPError as ex:
            if ex.code == 404:
                return None
            if espera == 60:
                raise
        except (urllib.error.URLError, TimeoutError):
            if espera == 60:
                raise
    return None


def limpio(s: str) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", (s or "").replace("\xa0", " "))).strip()


def comparable(ps) -> str:
    return re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFKD", " ".join(ps)).encode("ascii", "ignore").decode().lower()).strip()


def fechas_indice(boe: str) -> dict[str, str] | None:
    datos = pedir(f"{API}/id/{boe}/texto/indice", "application/json")
    if not datos:
        return None
    d = json.loads(datos).get("data") or []
    bl = d[0].get("bloque", []) if d and isinstance(d[0], dict) and "bloque" in d[0] else d
    return {b["id"]: b.get("fecha_actualizacion", "") for b in bl if isinstance(b, dict) and b.get("id")}


def parrafos_version(v) -> list[str]:
    """Párrafos de una versión, sin el encabezado del artículo ni las notas de modificación (igual que tools/leyes.py)."""
    ps, cab = [], False
    for el in v:
        if el.tag == "blockquote":
            continue
        if el.tag == "table":
            for tr in el.iter("tr"):
                celdas = [limpio("".join(td.itertext())) for td in tr if td.tag in ("td", "th")]
                if any(celdas):
                    ps.append(" | ".join(celdas))
            continue
        txt = limpio("".join(el.itertext()))
        if not txt or (el.get("class") or "").startswith("nota_pie"):
            continue
        if not cab and not ps and el.get("class") == "articulo":
            cab = True
            continue
        ps.append(txt)
    return ps


def bloque_vigente(boe: str, b: str, hoy: str) -> dict | None:
    """Última versión del artículo: la que está en vigor hoy y, si la hay, la que entrará en vigor más adelante."""
    xml = pedir(f"{API}/id/{boe}/texto/bloque/{b}", "application/xml")
    if not xml:
        return None
    raiz = ET.fromstring(xml)
    bloque = next(raiz.iter("bloque"), None)
    vs = bloque.findall("version") if bloque is not None else []
    if not vs:
        return None
    fecha = lambda v: v.get("fecha_vigencia") or v.get("fecha_publicacion") or ""   # noqa: E731
    orden = sorted(range(len(vs)), key=lambda i: (fecha(vs[i]), vs[i].get("fecha_publicacion") or "", i))
    ultima = vs[orden[-1]]
    en_vigor = [i for i in orden if fecha(vs[i]) <= hoy]
    return {"p": parrafos_version(ultima), "vigor": fecha(ultima), "futuro": fecha(ultima) > hoy,
            "por": ultima.get("id_norma") or "", "antes_vigor": fecha(vs[en_vigor[-1]]) if en_vigor else ""}


def posteriores(boe: str) -> list[dict] | None:
    xml = pedir(f"{API}/id/{boe}/analisis", "application/xml")
    if not xml:
        return None
    out = []
    for p in ET.fromstring(xml).iter("posterior"):
        rel = p.find("relacion")
        out.append({"id": limpio(p.findtext("id_norma") or ""), "rel": limpio(rel.text if rel is not None else ""),
                    "texto": limpio(p.findtext("texto") or "")})
    return [x for x in out if x["id"]]


def revisar(leyes: dict, previo: dict, hoy: str) -> dict:
    base = leyes.get("generado", "")
    estado_prev = (previo.get("estado") or {}).get("posteriores") or {}
    # Las referencias nuevas se recuerdan hasta que leyes.json se vuelve a generar después de verlas.
    refs = [r for r in previo.get("referencias", []) if r.get("visto", "") >= base.replace("-", "")]
    ya = {(r["norma"], r["id"]) for r in refs}
    cambios, estado, errores = [], {}, []
    for n in leyes["normas"]:
        boe = n["id"]
        try:
            fechas = fechas_indice(boe)
        except Exception as ex:   # noqa: BLE001 — una norma que falla no para la revisión de las demás
            errores.append(f"{n['c']}: {ex}")
            continue
        if fechas is not None and not n.get("cod"):
            for a in n["a"]:
                if a.get("cod"):
                    continue
                f = fechas.get(a["b"])
                if f is None:
                    cambios.append({"id": f"{boe}#{a['b']}#baja", "norma": boe, "c": n["c"], "b": a["b"], "art": a["n"],
                                    "t": a.get("t", ""), "fecha": hoy, "tipo": "baja", "antes": a["p"], "ahora": [],
                                    "q": a.get("q", 0), "ids": a.get("ids", [])})
                    continue
                if f <= a.get("f", ""):
                    continue
                v = bloque_vigente(boe, a["b"], hoy)
                if not v or comparable(v["p"]) == comparable(a["p"]):
                    continue   # reproceso del BOE sin cambio de texto
                cambios.append({"id": f"{boe}#{a['b']}#{f}", "norma": boe, "c": n["c"], "b": a["b"], "art": a["n"],
                                "t": a.get("t", ""), "fecha": f, "vigor": v["vigor"], "futuro": v["futuro"], "por": v["por"],
                                "tipo": "cambio", "antes": a["p"], "ahora": v["p"], "q": a.get("q", 0), "ids": a.get("ids", [])})
        try:
            post = posteriores(boe)
        except Exception as ex:   # noqa: BLE001
            errores.append(f"{n['c']} (análisis): {ex}")
            post = None
        if post is None:
            if boe in estado_prev:
                estado[boe] = estado_prev[boe]
            continue
        ids = sorted({p["id"] for p in post})
        estado[boe] = ids
        if boe in estado_prev:   # la primera pasada solo aprende lo que ya hay
            for p in post:
                if p["id"] not in estado_prev[boe] and (boe, p["id"]) not in ya and RELEVANTE.search(p["rel"]):
                    refs.append({"norma": boe, "c": n["c"], "id": p["id"], "rel": p["rel"], "texto": p["texto"], "visto": hoy})
                    ya.add((boe, p["id"]))
    return {"generado": hoy, "base": base, "normas": len(leyes["normas"]), "cambios": cambios, "referencias": refs,
            "errores": errores, "estado": {"posteriores": estado}}


def fecha_es(f: str) -> str:
    return f"{int(f[6:8])}-{int(f[4:6])}-{f[:4]}" if f and len(f) >= 8 else f


def abrir_issue(nuevos: list[dict], refs: list[dict]) -> None:
    token, repo = os.environ.get("GITHUB_TOKEN"), os.environ.get("GITHUB_REPOSITORY")
    if not token or not repo:
        print("Sin GITHUB_TOKEN: no se abre issue.")
        return
    lineas = ["El vigía del BOE ha encontrado novedades en las leyes del temario. La app ya las muestra en Inicio.", ""]
    for c in nuevos:
        q = f" · {c['q']} preguntas de examen lo citan" if c.get("q") else ""
        if c["tipo"] == "baja":
            lineas.append(f"- **{c['c']} · {c['art']}** ya no aparece en el texto consolidado{q}.")
        else:
            vig = f" (en vigor el {fecha_es(c['vigor'])})" if c.get("vigor") else ""
            lineas.append(f"- **{c['c']} · {c['art']}** cambió el {fecha_es(c['fecha'])}{vig}{q}. "
                          f"[BOE](https://www.boe.es/buscar/act.php?id={c['norma']}#{c['b']})")
    for r in refs:
        lineas.append(f"- **{r['c']}**: {r['rel'].lower()} {r['texto']} ([{r['id']}](https://www.boe.es/buscar/doc.php?id={r['id']}))")
    lineas += ["", "Qué hacer: revisar el tema y, si cambia algo de examen, corregirlo con un lote AU. "
               "Después, `python -I tools/leyes.py --renovar` y publicar: los avisos se apagan solos."]
    cuerpo = json.dumps({"title": f"Vigía BOE: {len(nuevos) + len(refs)} novedades en las leyes del temario",
                         "body": "\n".join(lineas)}).encode()
    req = urllib.request.Request(f"https://api.github.com/repos/{repo}/issues", data=cuerpo, method="POST",
                                 headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("Issue abierto:", json.loads(r.read()).get("html_url"))
    except urllib.error.HTTPError as ex:
        print("No se pudo abrir el issue:", ex.code, ex.read()[:200])


def main(argv=None) -> int:
    argv = argv if argv is not None else sys.argv[1:]
    hoy = os.environ.get("VIGIA_HOY") or datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1))).strftime("%Y%m%d")
    leyes = json.loads(LEYES.read_text(encoding="utf-8"))
    previo = json.loads(SALIDA.read_text(encoding="utf-8")) if SALIDA.exists() else {}
    nuevo = revisar(leyes, previo, hoy)
    antes = {c["id"] for c in previo.get("cambios", [])}
    nuevos = [c for c in nuevo["cambios"] if c["id"] not in antes]
    refs_antes = {(r["norma"], r["id"]) for r in previo.get("referencias", [])}
    refs_nuevas = [r for r in nuevo["referencias"] if (r["norma"], r["id"]) not in refs_antes]
    if previo and len(nuevo["errores"]) > len(leyes["normas"]) // 2:
        print("Demasiados errores con la API del BOE; se conserva la revisión anterior.\n" + "\n".join(nuevo["errores"][:10]))
        return 1
    SALIDA.write_text(json.dumps(nuevo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{nuevo['normas']} normas revisadas · {len(nuevo['cambios'])} artículos cambiados ({len(nuevos)} nuevos) · "
          f"{len(nuevo['referencias'])} referencias ({len(refs_nuevas)} nuevas) · {len(nuevo['errores'])} errores")
    if (nuevos or refs_nuevas) and "--sin-issue" not in argv:
        abrir_issue(nuevos, refs_nuevas)
    return 0


if __name__ == "__main__":
    sys.exit(main())
