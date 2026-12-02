"""Plano de distribución – Módulo 1 (Meanguera), SEI-18/2026-MINDEL.
Coordenadas en metros: x desde la cara interior de la Pared 4 (izquierda) hacia la Pared 2;
y desde la cara interior de la Pared 1 (arriba) hacia la Pared 3. Interior 7.00 x 4.00 m.
Geometría del inmueble tomada del plano del usuario (Plano_Modulo_Postcosecha_Chocolate.pdf)."""
import json, math, sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Arc, FancyBboxPatch, Circle, Polygon
from matplotlib.lines import Line2D

OUT = sys.argv[1] if len(sys.argv) > 1 else "plano_distribucion_m1.png"
W, H, T = 7.00, 4.00, 0.20           # interior y espesor de muro
IW_X0, IW_X1, IW_Y0 = 3.45, 3.55, 1.50  # muro interior (2.50 m desde Pared 3)

# ---------------- Equipos (n, etiqueta, x0, y0, ancho, fondo, zona, movil, renglones) ----------------
EQ = [
    (1, "Báscula de plataforma 200 kg", 1.00, 1.58, 0.45, 0.55, "A", True, "R4"),
    (2, "Estante 5 niveles – materia prima", 0.00, 1.52, 0.40, 1.20, "A", False, "R2"),
    (3, "Mesa estándar con 2 derretidoras", 0.00, 2.76, 0.685, 1.22, "A", False, "R13 · R7"),
    (4, "Mesa baja con 2 prensas de aceite", 0.73, 3.315, 1.22, 0.685, "A", False, "R12 · R18"),
    (5, "Mesa estándar con 2 molinos pulverizadores", 1.99, 3.315, 1.22, 0.685, "A", False, "R13 · R17"),
    (6, "Zaranda vibratoria", 2.95, 2.72, 0.50, 0.50, "A", False, "R19"),
    (7, "Mezcladora de polvos", 2.85, 1.78, 0.60, 0.85, "A", False, "R14"),
    (8, "Estación de lavado de manos (pedal)", 1.25, 0.00, 0.45, 0.40, "A", False, "R10"),
    (9, "Dosificadora automática", 3.60, 3.52, 0.60, 0.48, "B", False, "R8"),
    (10, "Cámara de refrigeración 764 L", 3.55, 1.55, 0.76, 1.95, "B", False, "R5"),
    (11, "Mesa estándar de empaque (selladora, envasadora al vacío, etiquetadora)", 4.36, 3.315, 1.22, 0.685, "B", False, "R13 · R20 · R9 · R11"),
    (12, "Estante 5 niveles – producto terminado", 6.60, 1.35, 0.40, 1.20, "B", False, "R2"),
    (13, "Mesa baja con molino refinador (melanger)", 5.36, 1.55, 1.22, 0.685, "B", False, "R12 · R16"),
    (14, "Mesa de granito", 4.35, 0.00, 1.22, 0.685, "B", False, "R3"),
    (15, "Atemperadora de manteca", 5.62, 0.00, 0.60, 0.60, "B", False, "R21"),
    (16, "Clavijero 20 bandejas", 6.28, 0.00, 0.72, 0.52, "B", False, "R1"),
    (17, "Clavijero 20 bandejas", 4.70, 2.35, 0.52, 0.72, "B", True, "R1"),
    (18, "Báscula de plataforma 200 kg", 5.55, 2.45, 0.45, 0.55, "B", True, "R4"),
]
AC = (5.40, -0.06, 1.00, 0.18)  # aire acondicionado (R6) en Pared 1, montaje alto

DOORS = {  # hinge, radius, start_deg, end_deg (en coords del gráfico con y invertida se maneja aparte)
    "P1": dict(opening=((0, 0.24), (0, 1.44)), hinge=(0, 0.24), leaf_end=(1.20, 0.24)),
    "P2": dict(opening=((1.75, 0), (2.95, 0)), hinge=(1.75, 0), leaf_end=(1.75, 1.20)),
    "P3": dict(opening=((7.0, 2.60), (7.0, 3.80)), hinge=(7.0, 3.80), leaf_end=(5.80, 3.80)),
}
WINDOWS = [  # (pared, a, b) interior coords along wall
    ("top", 1.75, 3.40, "V5"), ("top", 3.60, 5.10, "V6"),
    ("bottom", 1.90, 3.40, "V3"), ("bottom", 3.60, 5.25, "V4"),
    ("left", 2.05, 3.90, "V1"), ("right", 2.05, 3.80, "V2"),
]

# ---------------- Verificaciones geométricas ----------------
def rect(e): return (e[2], e[3], e[2] + e[4], e[3] + e[5])
def overlap(a, b, tol=0.0):
    return a[0] < b[2] - tol and b[0] < a[2] - tol and a[1] < b[3] - tol and b[1] < a[3] - tol
problems = []
for e in EQ:
    r = rect(e)
    if r[0] < -1e-9 or r[1] < -1e-9 or r[2] > W + 1e-9 or r[3] > H + 1e-9: problems.append(f"{e[0]} fuera del interior")
    if overlap(r, (IW_X0, IW_Y0, IW_X1, H)): problems.append(f"{e[0]} choca con muro interior")
    if e[6] == "A" and r[2] > IW_X0 + 1e-9: problems.append(f"{e[0]} invade zona B")
    if e[6] == "B" and r[0] < IW_X1 - 1e-9: problems.append(f"{e[0]} invade zona A")
for i, a in enumerate(EQ):
    for b in EQ[i + 1:]:
        if overlap(rect(a), rect(b)): problems.append(f"traslape {a[0]}-{b[0]}")
# barrido de puertas (cuarto de círculo r=1.20)
def in_swing(px, py, d):
    hx, hy = DOORS[d]["hinge"]; ex, ey = DOORS[d]["leaf_end"]
    if math.hypot(px - hx, py - hy) > 1.20: return False
    # cuadrante hacia el interior
    if d == "P1": return px >= 0 and py >= 0.24
    if d == "P2": return px >= 1.75 and py >= 0
    if d == "P3": return px <= 7.0 and py <= 3.80
for e in EQ:
    x0, y0, x1, y1 = rect(e)
    for d in DOORS:
        pts = [(x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * j / 10) for i in range(11) for j in range(11)]
        if any(in_swing(px, py, d) for px, py in pts): problems.append(f"{e[0]} en barrido de {d}")
# paso entre zonas libre (x 3.45-4.30, y 0-1.50)
for e in EQ:
    if overlap(rect(e), (IW_X0 - 0.5, 0, 4.30, IW_Y0)) and e[0] not in (8,): problems.append(f"{e[0]} obstruye el paso entre zonas")
area_A = IW_X0 * H; area_B = (W - IW_X1) * H
occ = {"A": 0.0, "B": 0.0}
for e in EQ:
    occ[e[6]] += e[4] * e[5]
stats = dict(area_total=W * H, area_A=round(area_A, 2), area_B=round(area_B, 2),
             ocup_A=round(occ["A"], 2), ocup_B=round(occ["B"], 2),
             libre_A=round(area_A - occ["A"], 2), libre_B=round(area_B - occ["B"], 2), problemas=problems)
json.dump(stats, open(OUT.rsplit(".", 1)[0] + "_stats.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(stats, ensure_ascii=False))

# ---------------- Dibujo ----------------
plt.rcParams["font.family"] = "DejaVu Sans"
fig = plt.figure(figsize=(16.5, 11.0), dpi=200)
ax = fig.add_axes([0.035, 0.12, 0.60, 0.70])
ax.set_xlim(-1.05, 8.05); ax.set_ylim(5.75, -1.15); ax.set_aspect("equal"); ax.axis("off")

ZA, ZB = "#F3E6D3", "#EFE3EE"
ax.add_patch(Rectangle((0, 0), IW_X0, H, color=ZA, zorder=0))
ax.add_patch(Rectangle((IW_X1, 0), W - IW_X1, H, color=ZB, zorder=0))
ax.add_patch(Rectangle((IW_X0, 0), IW_X1 - IW_X0, IW_Y0, color="#EDE7DF", zorder=0))
# muros exteriores
wall = "#2B2B2B"
ax.add_patch(Rectangle((-T, -T), W + 2 * T, T, color=wall, zorder=3))
ax.add_patch(Rectangle((-T, H), W + 2 * T, T, color=wall, zorder=3))
ax.add_patch(Rectangle((-T, 0), T, H, color=wall, zorder=3))
ax.add_patch(Rectangle((W, 0), T, H, color=wall, zorder=3))
# muro interior
ax.add_patch(Rectangle((IW_X0, IW_Y0), IW_X1 - IW_X0, H - IW_Y0, facecolor="white", edgecolor=wall, lw=1.2, zorder=3))
# ventanas (altas, con malla)
for side, a, b, lab in WINDOWS:
    if side == "top": ax.add_patch(Rectangle((a, -T), b - a, T, facecolor="#BFE1F6", edgecolor="#1F5E8C", lw=0.8, zorder=4)); ax.text((a + b) / 2, -T - 0.08, lab, ha="center", va="bottom", fontsize=7.5, color="#1F5E8C")
    if side == "bottom": ax.add_patch(Rectangle((a, H), b - a, T, facecolor="#BFE1F6", edgecolor="#1F5E8C", lw=0.8, zorder=4)); ax.text((a + b) / 2, H + T + 0.08, lab, ha="center", va="top", fontsize=7.5, color="#1F5E8C")
    if side == "left": ax.add_patch(Rectangle((-T, a), T, b - a, facecolor="#BFE1F6", edgecolor="#1F5E8C", lw=0.8, zorder=4)); ax.text(-T - 0.08, (a + b) / 2, lab, ha="right", va="center", fontsize=7.5, color="#1F5E8C")
    if side == "right": ax.add_patch(Rectangle((W, a), T, b - a, facecolor="#BFE1F6", edgecolor="#1F5E8C", lw=0.8, zorder=4)); ax.text(W + T + 0.08, (a + b) / 2, lab, ha="left", va="center", fontsize=7.5, color="#1F5E8C")
# puertas: hueco blanco + hoja + giro
dc = "#8E1B1B"
def door(d, lab, lab_xy):
    (ax0, ay0), (ax1, ay1) = DOORS[d]["opening"]
    if ax0 == ax1:
        xx = -T if ax0 == 0 else W
        ax.add_patch(Rectangle((xx, ay0), T, ay1 - ay0, color="white", zorder=5))
    else:
        ax.add_patch(Rectangle((ax0, -T), ax1 - ax0, T, color="white", zorder=5))
    (hx, hy), (ex, ey) = DOORS[d]["hinge"], DOORS[d]["leaf_end"]
    ax.add_line(Line2D([hx, ex], [hy, ey], color=dc, lw=2.4, zorder=6))
    th = {"P1": (0, 90), "P2": (0, 90), "P3": (180, 270)}[d]
    # en ejes con y invertida, el ángulo se refleja: usamos puntos explícitos
    pts = []
    for k in range(41):
        t = math.radians(k * 90 / 40)
        if d == "P1": pts.append((hx + 1.2 * math.cos(t), hy + 1.2 * math.sin(t)))
        if d == "P2": pts.append((hx + 1.2 * math.sin(t), hy + 1.2 * math.cos(t)))
        if d == "P3": pts.append((hx - 1.2 * math.cos(t), hy - 1.2 * math.sin(t)))
    ax.add_line(Line2D([p[0] for p in pts], [p[1] for p in pts], color=dc, lw=0.9, ls=(0, (3, 2)), zorder=6))
    ax.text(*lab_xy, lab, fontsize=9, fontweight="bold", color=dc, ha="center", va="center", zorder=7)
door("P1", "P1", (-0.62, 0.84)); door("P2", "P2", (2.35, -0.62)); door("P3", "P3", (7.62, 3.20))
ax.text(-0.62, 1.10, "Ingreso\nmateria prima", fontsize=6.5, ha="center", va="top", color=dc)
ax.text(2.35, -0.48, "Entrada principal / emergencia", fontsize=6.5, ha="center", va="top", color=dc)
ax.text(7.62, 3.46, "Salida de\nproductos", fontsize=6.5, ha="center", va="top", color=dc)

# equipos
for n, lab, x, y, w, d, z, mob, ren in EQ:
    ax.add_patch(Rectangle((x, y), w, d, facecolor="white" if not mob else "#FFFFFF", edgecolor="#3B2A20",
                           lw=1.0, ls="--" if mob else "-", zorder=8))
    if n == 13:  # melanger sobre la mesa baja (como en el plano del usuario)
        ax.add_patch(Circle((x + w / 2, y + d / 2), 0.27, facecolor="#E5E5E5", edgecolor="#3B2A20", lw=0.9, zorder=9))
        ax.add_patch(Circle((x + w / 2, y + d / 2), 0.04, color="#3B2A20", zorder=10))
        ax.text(x + 0.17, y + d / 2, str(n), fontsize=10, fontweight="bold", ha="center", va="center", zorder=11)
    else:
        ax.text(x + w / 2, y + d / 2, str(n), fontsize=10, fontweight="bold", ha="center", va="center", zorder=11)
# aire acondicionado
ax.add_patch(Rectangle((AC[0], AC[1]), AC[2], AC[3], facecolor="#FFF7E0", edgecolor="#B06A00", lw=1.0, ls="--", zorder=9))
ax.text(AC[0] + AC[2] / 2, AC[1] - 0.06, "19  A/C (alto)", fontsize=7.5, ha="center", va="bottom", color="#B06A00", fontweight="bold", zorder=10)

# zonas
ax.text(1.75, 2.42, "ZONA A", fontsize=13, fontweight="bold", color="#8B5A2B", ha="center", va="bottom", zorder=12)
ax.text(1.75, 2.48, "Recepción, fundido, prensado\ny cocoa en polvo\n13.80 m²", fontsize=7.6, color="#8B5A2B", ha="center", va="top", zorder=12)
ax.text(4.55, 1.42, "ZONA B", fontsize=13, fontweight="bold", color="#7A3B69", ha="center", va="bottom", zorder=12)
ax.text(4.55, 1.48, "Chocolate y manteca,\nempaque, frío\ny despacho · 13.80 m²", fontsize=7.6, color="#7A3B69", ha="center", va="top", zorder=12)
ax.text(3.98, 0.80, "PASO\nENTRE\nZONAS", fontsize=6.5, color="#6B6B6B", ha="center", va="center", fontweight="bold")

# cotas
def hdim(x0, x1, y, txt, off=0.0):
    ax.annotate("", xy=(x0, y), xytext=(x1, y), arrowprops=dict(arrowstyle="<|-|>", lw=0.7, color="#333", mutation_scale=7))
    ax.text((x0 + x1) / 2, y - 0.06 + off, txt, fontsize=7.5, ha="center", va="bottom", color="#333")
def vdim(y0, y1, x, txt):
    ax.annotate("", xy=(x, y0), xytext=(x, y1), arrowprops=dict(arrowstyle="<|-|>", lw=0.7, color="#333", mutation_scale=7))
    ax.text(x - 0.07, (y0 + y1) / 2, txt, fontsize=7.5, ha="right", va="center", rotation=90, color="#333")
hdim(0, W, -0.95, "7.00 (interior)")
hdim(0, IW_X0, 4.78, "3.45 · Zona A"); hdim(IW_X1, W, 4.78, "3.45 · Zona B")
hdim(-T, W + T, 5.22, "7.40 (exterior)")
vdim(0, H, -0.95, "4.00 (interior)")

# Títulos
fig.text(0.035, 0.955, "PLANO DE DISTRIBUCIÓN – MÓDULO POSTCOSECHA Y DE TRANSFORMACIÓN\nDE CHOCOLATE", fontsize=16, fontweight="bold", va="top", linespacing=1.1)
fig.text(0.035, 0.885, "MÓDULO 1 · MEANGUERA, MORAZÁN NORTE · PROCESO SEI-18/2026-MINDEL", fontsize=11.5)
fig.text(0.035, 0.862, "Interior 7.00 × 4.00 m (28.00 m²) · Exterior 7.40 × 4.40 m · Muro interior de 2.50 m desde la Pared 3 · Cotas en metros", fontsize=9.5)

# Leyenda de equipos (tabla)
lx = 0.655
fig.text(lx, 0.955, "LEYENDA DE EQUIPOS", fontsize=10.5, fontweight="bold")
rows = [(str(n), lab, ren, z) for n, lab, *_r, z, mob, ren in [(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]) for e in EQ]]
rows.append(("19", "Aire acondicionado 36,000 BTU (montaje alto)", "R6", "B"))
y = 0.935
fig.text(lx, y, "N°", fontsize=7.8, fontweight="bold"); fig.text(lx + 0.022, y, "Equipo", fontsize=7.8, fontweight="bold"); fig.text(lx + 0.235, y, "Renglón", fontsize=7.8, fontweight="bold"); fig.text(lx + 0.305, y, "Zona", fontsize=7.8, fontweight="bold")
fig.add_artist(Line2D([lx, lx + 0.335], [y - 0.006, y - 0.006], color="#333", lw=0.8, transform=fig.transFigure))
for n, lab, ren, z in rows:
    y -= 0.0205
    lab2 = lab if len(lab) <= 46 else lab[:44] + "…"
    fig.text(lx, y, n, fontsize=7.6, fontweight="bold"); fig.text(lx + 0.022, y, lab2, fontsize=7.4); fig.text(lx + 0.235, y, ren, fontsize=7.0); fig.text(lx + 0.31, y, z, fontsize=7.6)
fig.text(lx, y - 0.022, "Mesa 11: selladora continua (R20), envasadora al vacío (R9) y etiquetadora (R11). Micrómetros (R15) y\ntermómetros (R22) se usan sobre las mesas; utensilios y moldes (R21) se guardan en estantes y clavijeros.", fontsize=6.6, color="#444", va="top")

# Simbología
sy = 0.36
fig.text(lx, sy, "SIMBOLOGÍA", fontsize=10, fontweight="bold")
def sym(yy, draw, txt):
    a2 = fig.add_axes([lx, yy - 0.012, 0.03, 0.022]); a2.set_xlim(0, 1); a2.set_ylim(0, 1); a2.axis("off"); draw(a2)
    fig.text(lx + 0.038, yy, txt, fontsize=7.8, va="center")
sym(sy - 0.028, lambda a: a.add_patch(Rectangle((0.05, 0.2), 0.9, 0.6, facecolor="white", edgecolor="#3B2A20")), "Equipo / mesa fija")
sym(sy - 0.053, lambda a: a.add_patch(Rectangle((0.05, 0.2), 0.9, 0.6, facecolor="white", edgecolor="#3B2A20", ls="--")), "Equipo móvil")
sym(sy - 0.078, lambda a: a.add_patch(Rectangle((0.05, 0.3), 0.9, 0.4, color="#2B2B2B")), "Muro exterior 0.20 m")
sym(sy - 0.103, lambda a: a.add_patch(Rectangle((0.05, 0.3), 0.9, 0.4, facecolor="#BFE1F6", edgecolor="#1F5E8C")), "Ventana alta con malla")
sym(sy - 0.128, lambda a: (a.add_line(Line2D([0.1, 0.1], [0.1, 0.9], color=dc, lw=2)), a.add_line(Line2D([0.1 + 0.8 * math.sin(math.radians(t)) for t in range(0, 91, 5)], [0.1 + 0.8 * math.cos(math.radians(t)) for t in range(0, 91, 5)], color=dc, lw=0.8, ls="--"))), "Puerta metálica y giro")
sym(sy - 0.153, lambda a: (a.add_patch(Rectangle((0.05, 0.1), 0.42, 0.8, color=ZA)), a.add_patch(Rectangle((0.53, 0.1), 0.42, 0.8, color=ZB))), "Zona A / Zona B")
sym(sy - 0.178, lambda a: a.add_patch(Rectangle((0.05, 0.38), 0.9, 0.24, facecolor="white", edgecolor="#2B2B2B")), "Muro interior h = 3.00 m")
sym(sy - 0.203, lambda a: (a.add_patch(Circle((0.5, 0.5), 0.36, facecolor="#E5E5E5", edgecolor="#3B2A20")), a.add_patch(Circle((0.5, 0.5), 0.06, color="#3B2A20"))), "Melanger (molino refinador)")
sym(sy - 0.228, lambda a: a.add_patch(Rectangle((0.05, 0.25), 0.9, 0.5, facecolor="#FFF7E0", edgecolor="#B06A00", ls="--")), "Aire acondicionado (montaje alto)")

# Flujo y notas
bx = 0.835
fig.text(bx, 0.36, "FLUJO RECOMENDADO", fontsize=10, fontweight="bold")
flow = ["Materia prima:", "P1 → 1 → 2 → 3", "Manteca:", "3 → 4 → 15 → 14 → 10 → 11", "Cocoa en polvo:", "4 → 5 → 6 → 7 → 9 → 11", "Chocolate:", "3 → 13 → 15 → 14 → 16/17 → 10", "Despacho:", "11 → 18 → 12 → P3"]
yy = 0.338
for i, t in enumerate(flow):
    fig.text(bx, yy, t, fontsize=7.8, fontweight="bold" if i % 2 == 0 else "normal")
    yy -= 0.019 if i % 2 == 0 else 0.026

ax2 = fig.add_axes([0.035, 0.01, 0.60, 0.105]); ax2.axis("off")
ax2.add_patch(FancyBboxPatch((0, 0.05), 0.98, 0.9, boxstyle="round,pad=0.0,rounding_size=0.02", facecolor="white", edgecolor="#555", lw=0.8, transform=ax2.transAxes))
ax2.text(0.012, 0.83, "NOTAS GENERALES", fontsize=8.5, fontweight="bold", transform=ax2.transAxes, va="top")
notes = ["Geometría del inmueble según el plano del Módulo 1 (puertas P1–P3, ventanas V1–V6, muro interior). Medidas estimadas: confirmar en obra.",
         "Huellas de equipos aproximadas, según fichas técnicas ofertadas; la ubicación final se acordará con el Administrador de Contrato.",
         "Se mantienen libres el barrido de las puertas P1, P2 y P3 y el paso entre zonas junto al extremo del muro interior.",
         "Molinos pulverizadores, prensas, A/C, cámara de refrigeración y melanger con circuitos dedicados (ver Propuesta Técnica, sección 2.3)."]
for i, t in enumerate(notes):
    ax2.text(0.012, 0.66 - 0.155 * i, "• " + t, fontsize=7.2, transform=ax2.transAxes, va="top")
# escala gráfica (en coordenadas del plano: misma escala que el dibujo)
ax.text(-1.0, 5.38, "ESCALA GRÁFICA (m)", fontsize=7.5, fontweight="bold", va="bottom")
for i in range(4):
    ax.add_patch(Rectangle((-1.0 + i * 0.5, 5.45), 0.5, 0.08, facecolor="#222" if i % 2 == 0 else "white", edgecolor="#222", lw=0.6))
for i in range(5):
    ax.text(-1.0 + i * 0.5, 5.58, ("%g" % (i * 0.5)), fontsize=6.8, ha="center", va="top")
fig.savefig(OUT, dpi=200, facecolor="white")
print("OK", OUT)
