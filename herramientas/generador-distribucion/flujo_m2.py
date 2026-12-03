"""Diagrama de flujo de proceso – Módulo 1 (Meanguera), adaptado del flujo integrado del usuario
a los equipos de la convocatoria SEI-18/2026-MINDEL. Genera SVG y PNG (rsvg-convert)."""
import base64, subprocess, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "flujo_m2"
BG, CARD, CARD_BR, CIRC = "#FFFFFF", "#F7F1EA", "#DCC8B4", "#EDE0D0"
DK, BR, TAN, OR, BL, MT = "#3B2A20", "#8B5A36", "#C9A27E", "#D4782A", "#5B9BD5", "#E9CF7A"
FONT = "DejaVu Sans"

def png(name):
    return "data:image/png;base64," + base64.b64encode(open(f"icons/{name}.png", "rb").read()).decode()

# ---- íconos propios (dibujados en un lienzo de 120x120 centrado en 60,60) ----
def ic_fundido():
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<path d="M28 44 h64 v30 a10 10 0 0 1 -10 10 h-44 a10 10 0 0 1 -10 -10 z" fill="{DK}"/>
<path d="M33 50 h54 v22 a6 6 0 0 1 -6 6 h-42 a6 6 0 0 1 -6 -6 z" fill="{BR}"/>
<path d="M33 52 q9 6 18 0 t18 0 t18 0 v4 h-54z" fill="#6B3E22"/>
<rect x="20" y="44" width="10" height="5" rx="2" fill="{DK}"/><rect x="90" y="44" width="10" height="5" rx="2" fill="{DK}"/>
<path d="M44 98 q-6 -8 0 -14 q2 6 6 6 q-2 -6 4 -10 q4 8 0 18z" fill="{OR}"/>
<path d="M64 98 q-6 -8 0 -14 q2 6 6 6 q-2 -6 4 -10 q4 8 0 18z" fill="{OR}"/>
<rect x="34" y="99" width="52" height="4" rx="2" fill="{DK}"/>'''

def ic_prensado():
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<rect x="26" y="20" width="68" height="8" rx="2" fill="{DK}"/>
<rect x="56" y="28" width="8" height="16" fill="{DK}"/>
<rect x="38" y="44" width="44" height="8" rx="2" fill="#7D756E"/>
<rect x="40" y="54" width="40" height="18" rx="3" fill="{BR}"/>
<rect x="30" y="72" width="60" height="6" rx="2" fill="{DK}"/>
<rect x="30" y="20" width="6" height="58" fill="{DK}"/><rect x="84" y="20" width="6" height="58" fill="{DK}"/>
<path d="M60 82 q-6 9 0 13 q6 -4 0 -13z" fill="{MT}"/>
<rect x="46" y="96" width="28" height="8" rx="3" fill="{MT}" stroke="#B8962E" stroke-width="1.5"/>'''

def ic_moldeo_manteca():
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<path d="M52 22 h16 l-5 9 h-6z" fill="{BR}"/><rect x="58" y="31" width="4" height="16" fill="#B8962E"/>
<rect x="26" y="50" width="68" height="44" rx="6" fill="{DK}"/>
''' + "".join(f'<rect x="{31 + 16 * i}" y="{55 + 19 * j}" width="13" height="15" rx="2" fill="{MT}"/>' for i in range(4) for j in range(2))

def ic_enfriamiento():
    flake = "".join(f'<line x1="60" y1="34" x2="{60 + 24 * __import__("math").cos(__import__("math").radians(a))}" y2="{34 + 24 * __import__("math").sin(__import__("math").radians(a))}" stroke="{BL}" stroke-width="4" stroke-linecap="round"/>' for a in range(0, 360, 60))
    flake = flake.replace('y1="34"', 'y1="36"').replace("34 +", "36 +")
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>{flake}
<rect x="30" y="68" width="60" height="32" rx="5" fill="{DK}"/>
''' + "".join(f'<rect x="{35 + 13 * i}" y="{73 + 13 * j}" width="10" height="10" rx="2" fill="{BR}"/>' for i in range(4) for j in range(2))

def ic_tamizado():
    mesh = "".join(f'<line x1="{30 + 8 * i}" y1="36" x2="{30 + 8 * i}" y2="48" stroke="{TAN}" stroke-width="1.5"/>' for i in range(8))
    dots = "".join(f'<circle cx="{c[0]}" cy="{c[1]}" r="2.6" fill="{BR}"/>' for c in [(48, 62), (58, 66), (68, 61), (53, 74), (63, 78), (72, 71), (58, 88), (49, 84)])
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<ellipse cx="60" cy="36" rx="36" ry="10" fill="none" stroke="{DK}" stroke-width="6"/>
<path d="M24 36 v10 a36 10 0 0 0 72 0 v-10" fill="none" stroke="{DK}" stroke-width="6"/>{mesh}{dots}
<path d="M40 96 q20 -10 40 0 z" fill="{BR}"/><rect x="36" y="96" width="48" height="5" rx="2" fill="{DK}"/>'''

def ic_dosificado():
    stream = "".join(f'<circle cx="{60 + (i % 2) * 3 - 1.5}" cy="{50 + 5 * i}" r="2" fill="{TAN}"/>' for i in range(5))
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<path d="M32 20 h56 l-18 26 h-20z" fill="{DK}"/><rect x="54" y="44" width="12" height="6" fill="{DK}"/>{stream}
<path d="M42 76 h36 l4 26 h-44z" fill="{BR}"/><rect x="42" y="74" width="36" height="5" fill="#6B3E22"/>
<rect x="30" y="102" width="60" height="5" rx="2" fill="{DK}"/>'''

def ic_envasado():
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<path d="M38 34 h44 l4 64 h-52z" fill="{BR}"/>
<rect x="36" y="30" width="48" height="10" rx="2" fill="{DK}"/>
<line x1="40" y1="35" x2="80" y2="35" stroke="{OR}" stroke-width="2" stroke-dasharray="4 3"/>
<path d="M30 20 q4 -6 0 -10 M46 20 q4 -6 0 -10 M62 20 q4 -6 0 -10" stroke="{OR}" stroke-width="2.5" fill="none" transform="translate(12 0)"/>
<rect x="48" y="54" width="24" height="18" rx="3" fill="{CIRC}"/>'''

def ic_etiquetado():
    bars = "".join(f'<rect x="{50 + 3 * i}" y="74" width="{1 + (i % 3 == 0)}" height="12" fill="{DK}"/>' for i in range(8))
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<path d="M34 28 h52 l4 70 h-60z" fill="{BR}"/>
<rect x="42" y="46" width="36" height="44" rx="4" fill="#FFFFFF" stroke="{DK}" stroke-width="2"/>
<rect x="48" y="52" width="24" height="4" fill="{OR}"/><rect x="48" y="60" width="18" height="3" fill="{TAN}"/><rect x="48" y="66" width="22" height="3" fill="{TAN}"/>{bars}'''

def ic_despacho():
    return f'''<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<rect x="22" y="26" width="5" height="74" fill="{DK}"/><rect x="73" y="26" width="5" height="74" fill="{DK}"/>
<rect x="22" y="50" width="56" height="5" fill="{DK}"/><rect x="22" y="76" width="56" height="5" fill="{DK}"/><rect x="22" y="96" width="56" height="5" fill="{DK}"/>
<rect x="30" y="34" width="18" height="16" fill="{BR}"/><rect x="51" y="38" width="18" height="12" fill="{TAN}"/>
<rect x="30" y="60" width="16" height="16" fill="{TAN}"/><rect x="49" y="62" width="20" height="14" fill="{BR}"/>
<rect x="30" y="84" width="38" height="12" fill="{BR}"/>
<path d="M84 64 h20" stroke="{BL}" stroke-width="5" stroke-linecap="round"/><path d="M98 56 l10 8 l-10 8z" fill="{BL}"/>'''

CUSTOM = dict(fundido=ic_fundido, prensado=ic_prensado, moldeo_manteca=ic_moldeo_manteca, enfriamiento=ic_enfriamiento,
              tamizado=ic_tamizado, dosificado=ic_dosificado, envasado=ic_envasado, etiquetado=ic_etiquetado, despacho=ic_despacho)

def icon(name, cx, cy, size=112):
    if name in CUSTOM:
        s = size / 120
        return f'<g transform="translate({cx - size / 2} {cy - size / 2}) scale({s})">{CUSTOM[name]()}</g>'
    return f'<image x="{cx - size / 2}" y="{cy - size / 2}" width="{size}" height="{size}" href="{png(name)}"/>'


def ic_liofilizado():
    flake = "".join(f'<line x1="78" y1="34" x2="{78 + 15 * __import__("math").cos(__import__("math").radians(a))}" y2="{34 + 15 * __import__("math").sin(__import__("math").radians(a))}" stroke="{BL}" stroke-width="3.5" stroke-linecap="round"/>' for a in range(0, 360, 60))
    return f"""<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<rect x="24" y="52" width="72" height="50" rx="6" fill="{DK}"/><rect x="30" y="58" width="44" height="38" rx="4" fill="#5A4A40"/>
<circle cx="86" cy="66" r="4" fill="{OR}"/><circle cx="86" cy="80" r="4" fill="{TAN}"/>
<circle cx="42" cy="77" r="9" fill="#E5534B"/><circle cx="42" cy="77" r="5" fill="#F7B5B0"/><circle cx="60" cy="79" r="8" fill="{MT}"/><circle cx="60" cy="79" r="4" fill="#FFF3C4"/>{flake}"""

def ic_grageado():
    dots = "".join(f'<circle cx="{c[0]}" cy="{c[1]}" r="5" fill="{BR}"/>' for c in [(52, 64), (64, 70), (56, 78), (70, 60), (46, 74)])
    return f"""<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<g transform="rotate(-25 60 64)"><ellipse cx="60" cy="64" rx="34" ry="28" fill="#9AA0A6"/><ellipse cx="60" cy="64" rx="26" ry="20" fill="#5A4A40"/></g>{dots}
<rect x="54" y="88" width="12" height="10" fill="{DK}"/><rect x="36" y="98" width="48" height="6" rx="2" fill="{DK}"/>"""

def ic_bebidas():
    return f"""<circle cx="60" cy="60" r="58" fill="{CIRC}"/>
<path d="M30 44 h44 v30 a18 18 0 0 1 -18 18 h-8 a18 18 0 0 1 -18 -18z" fill="{BR}"/>
<path d="M74 52 h8 a10 10 0 0 1 0 20 h-8" fill="none" stroke="{BR}" stroke-width="6"/>
<ellipse cx="52" cy="46" rx="20" ry="4" fill="#6B3E22"/><rect x="24" y="94" width="64" height="6" rx="3" fill="{DK}"/>
<path d="M42 34 q4 -6 0 -12 M52 34 q4 -6 0 -12 M62 34 q4 -6 0 -12" stroke="{OR}" stroke-width="2.5" fill="none"/>"""

CUSTOM.update(liofilizado=ic_liofilizado, grageado=ic_grageado, bebidas=ic_bebidas)
STEPS = [
    (1, "ALMACENAMIENTO|EN FRÍO", "enfriamiento", "Cámara de frío (R7) · Mesa 2"),
    (2, "DERRETIDO Y|REFINADO", "refinado", "Derretidora (R2) · Melanger (R4)"),
    (3, "LIOFILIZADO", "liofilizado", "Liofilizadora (R8) · Mesa 2"),
    (4, "GRAGEADO", "grageado", "Grageadora (R1) · Mesa 1"),
    (5, "SELLADO Y|ETIQUETADO", "envasado", "Selladora (R3) · Etiquetadora (R5)"),
    (6, "EXHIBICIÓN Y|BEBIDAS", "bebidas", "Vitrina (R7) · Bebidas (R6)"),
]
LABELS = ["chocolate y licor", "chocolate refinado", "frutas liofilizadas", "productos grageados", "producto empacado"]
X0, CW, GAP, Y0, CH = 40, 236, 62, 170, 236
WID = X0 * 2 + 6 * CW + 5 * GAP; HEI = Y0 + CH + 250
def cx(c): return X0 + c * (CW + GAP)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WID}" height="{HEI}" viewBox="0 0 {WID} {HEI}" font-family="{FONT}">',
       f'<rect width="100%" height="100%" fill="{BG}"/>',
       '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#3B2A20"/></marker></defs>',
       f'<text x="{WID / 2}" y="66" text-anchor="middle" font-size="40" font-weight="bold" fill="{DK}" letter-spacing="1">FLUJO DE PROCESO – MÓDULO 2 (EDIFICIO MINDEL)</text>',
       f'<text x="{WID / 2}" y="108" text-anchor="middle" font-size="23" fill="#8B5A36">Cuarto de exhibición de chocolate: formación práctica, producción demostrativa y promoción · Equipos de la convocatoria SEI-18/2026-MINDEL</text>']
for k, (n, title, ic, eq) in enumerate(STEPS):
    x, y = cx(k), Y0
    svg.append(f'<rect x="{x}" y="{y}" width="{CW}" height="{CH}" rx="14" fill="{CARD}" stroke="{CARD_BR}" stroke-width="2.5"/>')
    svg.append(f'<circle cx="{x + 26}" cy="{y + 26}" r="17" fill="{DK}"/><text x="{x + 26}" y="{y + 33}" text-anchor="middle" font-size="18" font-weight="bold" fill="#FFF">{n}</text>')
    svg.append(icon(ic, x + CW / 2, y + 82))
    w = title.split(" "); lines = title.split("|") if "|" in title else [title] if len(title) <= 16 else [" ".join(w[:(len(w) + 1) // 2]), " ".join(w[(len(w) + 1) // 2:])]
    for i, ln in enumerate(lines):
        svg.append(f'<text x="{x + CW / 2}" y="{y + 162 + 22 * i}" text-anchor="middle" font-size="19" font-weight="bold" fill="{DK}">{ln}</text>')
    svg.append(f'<text x="{x + CW / 2}" y="{y + CH - 16}" text-anchor="middle" font-size="12.5" fill="#6B5A4E">{eq}</text>')
    if k < 5:
        x1, x2, ym = x + CW + 4, x + CW + GAP - 4, y + CH / 2
        svg.append(f'<path d="M{x1} {ym} L{x2} {ym}" stroke="#3B2A20" stroke-width="3.2" marker-end="url(#ar)"/>')
for k, lab in enumerate(LABELS):
    xm = cx(k) + CW + GAP / 2
    svg.append(f'<text x="{xm}" y="{Y0 + CH + 30}" text-anchor="middle" font-size="14" font-style="italic" fill="#6B5A4E">{lab}</text>')
yz = Y0 + CH + 60
svg.append(f'<rect x="{X0}" y="{yz}" width="{WID - 2 * X0}" height="160" rx="14" fill="#FFFFFF" stroke="{CARD_BR}" stroke-width="2"/>')
svg.append(f'<text x="{X0 + 24}" y="{yz + 40}" font-size="20" font-weight="bold" fill="{DK}">UBICACIÓN EN EL CUARTO DE EXHIBICIÓN (ver plano de distribución del Módulo 2)</text>')
for i, t in enumerate(["Mesa 2 (Pared 2): cámara de frío (7), derretidora (2), refinadora ABI 10 (4) y liofilizadora (8). Mesa 1 (Pared 1, frente al vidrio): grageadora (1).",
                       "Parte inferior de la Mesa 2: selladora (3), etiquetadora (5) y máquina de chocolate caliente (6), que se colocan sobre las mesas cuando se usan.",
                       "El público observa todo el proceso a través de las paredes de vidrio (Paredes 1 y 4) sin ingresar al cuarto; el operador trabaja en el pasillo de 0.90 m."]):
    svg.append(f'<text x="{X0 + 24}" y="{yz + 76 + 30 * i}" font-size="16.5" fill="{DK}">{t}</text>')
svg.append("</svg>")
open(OUT + ".svg", "w").write("\n".join(svg))
subprocess.run(["rsvg-convert", "-w", str(int(WID * 1.4)), "-o", OUT + ".png", OUT + ".svg"], check=True)
print("OK", OUT)
