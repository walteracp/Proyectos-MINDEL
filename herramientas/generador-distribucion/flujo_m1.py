"""Diagrama de flujo de proceso – Módulo 1 (Meanguera), adaptado del flujo integrado del usuario
a los equipos de la convocatoria SEI-18/2026-MINDEL. Genera SVG y PNG (rsvg-convert)."""
import base64, subprocess, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "flujo_m1"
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

# ---- Pasos: (n, título, ícono, equipo, fila, columna) ----
STEPS = [
    (1, "RECEPCIÓN", "recepcion", "Puerta P1 · Báscula (R4)", 0, 0),
    (2, "ALMACENAMIENTO", "almacenamiento", "Estante de materia prima (R2)", 0, 1),
    (3, "SELECCIÓN", "seleccion", "Inspección del lote · Báscula (R4)", 0, 2),
    (4, "FUNDIDO", "fundido", "Derretidoras (R7)", 0, 3),
    (5, "REFINADO", "refinado", "Molino refinador (R16)", 1, 0),
    (6, "MEZCLADO", "mezclado", "Molino refinador (R16)", 1, 1),
    (7, "TEMPLADO", "templado", "Atemperadora (R21)", 1, 2),
    (8, "MOLDEO", "moldeo", "Mesa de granito (R3) · Moldes", 1, 3),
    (9, "ENFRIAMIENTO", "enfriamiento", "Clavijeros (R1) · Cámara (R5)", 1, 4),
    (10, "PRENSADO", "prensado", "Prensas de aceite (R18)", 2, 0),
    (11, "TEMPLADO DE MANTECA", "templado", "Atemperadora (R21)", 2, 1),
    (12, "MOLDEO DE MANTECA", "moldeo_manteca", "Mesa de granito (R3) · Moldes", 2, 2),
    (13, "MOLIENDA", "molienda", "Molinos pulverizadores (R17)", 3, 0),
    (14, "TAMIZADO", "tamizado", "Zaranda vibratoria (R19)", 3, 1),
    (15, "MEZCLADO", "mezclado", "Mezcladora de polvos (R14)", 3, 2),
    (16, "DOSIFICADO", "dosificado", "Dosificadora (R8)", 3, 3),
    (17, "ENVASADO Y SELLADO", "envasado", "Envasadora (R9) · Selladora (R20)", 1, 5),
    (18, "ETIQUETADO", "etiquetado", "Etiquetadora térmica (R11)", 2, 5),
    (19, "ALMACENAMIENTO Y DESPACHO", "despacho", "Estante PT (R2) · Puerta P3", 3, 5),
]
LANES = [("TRONCO\nCOMÚN", "Licor de cacao", "#8B5A36"), ("LÍNEA A", "Chocolate", "#6B3E22"),
         ("LÍNEA B", "Manteca de cacao", "#B8962E"), ("LÍNEA C", "Cocoa en polvo", "#A9774F")]

LX, LW = 30, 165          # columna de etiquetas de línea
X0, CW, GAP = 230, 236, 58  # tarjetas
Y0, CH, RG = 190, 236, 64
WID = X0 + 6 * CW + 5 * GAP + 40
HEI = Y0 + 4 * CH + 3 * RG + 250
def cx(c): return X0 + c * (CW + GAP)
def cy(r): return Y0 + r * (CH + RG)

svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WID}" height="{HEI}" viewBox="0 0 {WID} {HEI}" font-family="{FONT}">',
       f'<rect width="100%" height="100%" fill="{BG}"/>',
       '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#3B2A20"/></marker></defs>',
       f'<text x="{WID / 2}" y="70" text-anchor="middle" font-size="40" font-weight="bold" fill="{DK}" letter-spacing="1">FLUJO DE PROCESO – MÓDULO 1 (MEANGUERA)</text>',
       f'<text x="{WID / 2}" y="112" text-anchor="middle" font-size="23" fill="#8B5A36">Del licor de cacao a chocolate, manteca de cacao y cocoa en polvo · Equipos de la convocatoria SEI-18/2026-MINDEL</text>']
# carriles
for r, (t1, t2, col) in enumerate(LANES):
    y = cy(r)
    svg.append(f'<rect x="{LX}" y="{y}" width="{LW}" height="{CH}" rx="14" fill="{col}"/>')
    tl = t1.split("\n")
    for k, tt in enumerate(tl):
        svg.append(f'<text x="{LX + LW / 2}" y="{y + CH / 2 - 8 - 24 * (len(tl) - 1 - k)}" text-anchor="middle" font-size="19" font-weight="bold" fill="#FFFFFF">{tt}</text>')
    svg.append(f'<text x="{LX + LW / 2}" y="{y + CH / 2 + 20}" text-anchor="middle" font-size="16" fill="#FFFFFF">{t2}</text>')
# etiqueta de la columna final
svg.append(f'<text x="{cx(5) + CW / 2}" y="{cy(1) - 18}" text-anchor="middle" font-size="15" font-weight="bold" fill="{DK}">EMPAQUE Y DESPACHO</text>')

def arrow(points, dash=False):
    d = "M" + " L".join(f"{x} {y}" for x, y in points)
    svg.append(f'<path d="{d}" fill="none" stroke="#3B2A20" stroke-width="3.2" {"stroke-dasharray=\"8 6\"" if dash else ""} marker-end="url(#ar)"/>')

for n, title, ic, eq, r, c in STEPS:
    x, y = cx(c), cy(r)
    svg.append(f'<rect x="{x}" y="{y}" width="{CW}" height="{CH}" rx="14" fill="{CARD}" stroke="{CARD_BR}" stroke-width="2.5"/>')
    svg.append(f'<circle cx="{x + 26}" cy="{y + 26}" r="17" fill="{DK}"/><text x="{x + 26}" y="{y + 33}" text-anchor="middle" font-size="18" font-weight="bold" fill="#FFF">{n}</text>')
    svg.append(icon(ic, x + CW / 2, y + 82))
    words = title.split(" ")
    lines = [title] if len(title) <= 16 else [" ".join(words[:len(words) // 2 + (1 if len(words) % 2 else 0)]), " ".join(words[len(words) // 2 + (1 if len(words) % 2 else 0):])]
    for i, ln in enumerate(lines):
        svg.append(f'<text x="{x + CW / 2}" y="{y + 162 + 22 * i}" text-anchor="middle" font-size="19" font-weight="bold" fill="{DK}">{ln}</text>')
    svg.append(f'<text x="{x + CW / 2}" y="{y + CH - 16}" text-anchor="middle" font-size="13.5" fill="#6B5A4E">{eq}</text>')

mid = lambda r: cy(r) + CH / 2
# flechas dentro de cada fila
for r, cols in [(0, [0, 1, 2, 3]), (1, [0, 1, 2, 3, 4]), (2, [0, 1, 2]), (3, [0, 1, 2, 3])]:
    for a, b in zip(cols, cols[1:]):
        arrow([(cx(a) + CW + 6, mid(r)), (cx(b) - 6, mid(r))])
# tronco → línea A y prensado (bus a la izquierda)
bus_x = X0 - 20
yb = cy(0) + CH + RG / 2
arrow([(cx(3) + CW / 2, cy(0) + CH + 4), (cx(3) + CW / 2, yb), (bus_x, yb), (bus_x, mid(1)), (cx(0) - 6, mid(1))])
arrow([(bus_x, mid(1)), (bus_x, mid(2)), (cx(0) - 6, mid(2))])
# prensado → molienda (torta)
arrow([(cx(0) + CW / 2, cy(2) + CH + 4), (cx(0) + CW / 2, cy(3) - 6)])
svg.append(f'<text x="{cx(0) + CW / 2 + 12}" y="{cy(2) + CH + RG / 2 + 6}" font-size="15" font-style="italic" fill="#6B5A4E">torta de cacao</text>')
svg.append(f'<text x="{cx(0) + CW + 14}" y="{mid(2) - 12}" font-size="15" font-style="italic" fill="#6B5A4E">manteca</text>')
# convergencia a envasado
bx = cx(5) - GAP / 2
arrow([(cx(4) + CW + 6, mid(1)), (cx(5) - 6, mid(1))])
def line(points):
    d = "M" + " L".join(f"{x} {y}" for x, y in points)
    svg.append(f'<path d="{d}" fill="none" stroke="#3B2A20" stroke-width="3.2"/>')
line([(cx(2) + CW + 6, mid(2)), (bx, mid(2))])
line([(cx(3) + CW + 6, mid(3)), (bx, mid(3)), (bx, mid(2))])
svg.append(f'<circle cx="{bx}" cy="{mid(2)}" r="6" fill="#3B2A20"/>')
arrow([(bx, mid(2)), (bx, mid(1) + 50), (cx(5) - 6, mid(1) + 50)])
svg.append(f'<text x="{cx(3) + 6}" y="{mid(2) - 12}" font-size="15" font-style="italic" fill="#6B5A4E">barras de manteca</text>')
svg.append(f'<text x="{cx(3) + CW + 14}" y="{mid(3) - 12}" font-size="15" font-style="italic" fill="#6B5A4E">cocoa dosificada</text>')
# columna final vertical
arrow([(cx(5) + CW / 2, cy(1) + CH + 4), (cx(5) + CW / 2, cy(2) - 6)])
arrow([(cx(5) + CW / 2, cy(2) + CH + 4), (cx(5) + CW / 2, cy(3) - 6)])
# zona de cada etapa (franja inferior)
yz = cy(3) + CH + 50
svg.append(f'<rect x="{LX}" y="{yz}" width="{WID - 2 * LX}" height="160" rx="14" fill="#FFFFFF" stroke="{CARD_BR}" stroke-width="2"/>')
svg.append(f'<text x="{LX + 24}" y="{yz + 40}" font-size="20" font-weight="bold" fill="{DK}">RESUMEN DEL FLUJO EN EL INMUEBLE (ver plano de distribución)</text>')
summary = [
    "Zona A: 1 Recepción (P1) → 2 Almacenamiento → 3 Selección → 4 Fundido → 10 Prensado → 13 Molienda → 14 Tamizado → 15 Mezclado",
    "Zona B: 5 Refinado → 6 Mezclado → 7 Templado → 8 Moldeo → 9 Enfriamiento · 11–12 Manteca · 16 Dosificado → 17 Envasado y sellado → 18 Etiquetado → 19 Despacho (P3)",
    "Los pasos de tueste, enfriamiento del grano, triturado, descascarillado y separación del flujo integrado no forman parte de este módulo: el Módulo 1 parte del licor de cacao.",
]
for i, t in enumerate(summary):
    svg.append(f'<text x="{LX + 24}" y="{yz + 78 + 28 * i}" font-size="16.5" fill="#3B2A20">{t}</text>')
svg.append("</svg>")
open(OUT + ".svg", "w").write("\n".join(svg))
subprocess.run(["rsvg-convert", "-w", str(int(WID * 1.4)), "-o", OUT + ".png", OUT + ".svg"], check=True)
print("OK", OUT, WID, HEI)
