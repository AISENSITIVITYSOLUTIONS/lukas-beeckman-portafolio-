"""Genera las fotos web de /coleccion/ (WebP en dos anchos) desde public/artworks.

Uso: python3 scripts/fotos-coleccion.py   (requiere Pillow)
"""
import json
import re
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public/coleccion/obras"
# Recortes (izq, arriba, der, abajo) en fracciones: quitan barras y fondo de la foto.
RECORTES = {
    "motel": (0.022, 0, 0.95, 1),
    "sollozo": (0, 0.1, 1, 0.945),
    "fisheye": (0.068, 0, 0.94, 1),
    "camcorder": (0.085, 0, 0.955, 0.96),
}

datos = (RAIZ / "src/data/artworks.js").read_text(encoding="utf8")
obras = re.findall(r"id: '([^']+)'.*?imagen: path\('([^']+)'\)", datos, re.S)
medidas = {}
for id_, archivo in obras:
    im = ImageOps.exif_transpose(Image.open(RAIZ / "public/artworks" / archivo)).convert("RGB")
    if id_ in RECORTES:
        a, b, c, d = RECORTES[id_]
        im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
    medidas[id_] = im.size
    im.save(SALIDA / f"{id_}.webp", quality=84, method=6)
    im.resize((min(640, im.width), round(im.height * min(640, im.width) / im.width)), Image.LANCZOS).save(
        SALIDA / f"{id_}-640.webp", quality=80, method=6)
(RAIZ / "coleccion/medidas.json").write_text(json.dumps(medidas, indent=1) + "\n")
print(len(medidas), "obras")
