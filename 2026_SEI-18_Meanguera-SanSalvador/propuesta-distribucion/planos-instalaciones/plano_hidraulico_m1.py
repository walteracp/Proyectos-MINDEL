"""Plano de puntos de agua y desagüe – Módulo 1 (Meanguera), SEI-18/2026-MINDEL.
Ubicación de equipos según plano_m1.py; tomacorrientes según plano_electrico_m1.py (para verificar separaciones)."""
import sys, json, math, os
from base_m1 import *
from matplotlib.patches import Rectangle, Circle, FancyBboxPatch, FancyArrowPatch

OUT = sys.argv[1] if len(sys.argv) > 1 else "plano_hidraulico_m1.png"
AF, DS, CND, REC = "#1F6FB2", "#7B4A1E", "#1E8449", "#B03A2E"

# Tomacorrientes del plano eléctrico (para la verificación de 0.60 m)
_e = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "plano_electrico_m1.py")).read()
_ns = dict(H=H, IW_X0=IW_X0, IW_X1=IW_X1)
exec(_e[_e.index("OUTLETS = ["):_e.index("TD = ")], _ns)
OUTLETS = _ns["OUTLETS"]

SINK = (6.45, 0.64, 0.55, 0.66)          # fregadero recomendado (x, y, w, d) contra Pared 2
# Puntos: (id, x, y, tipo)  tipo: af = salida de agua fría, d = desagüe de pared, r = coladera de piso
POINTS = [
    ("H1", 1.36, 0.06, "af"), ("H1", 1.59, 0.06, "d"),
    ("H2", 6.88, 0.82, "af"), ("H2", 6.88, 1.10, "d"),
    ("R1", 1.95, 0.80, "r"), ("R2", 5.95, 1.10, "r"),
]
CD = (5.50, 0.0)                         # salida del condensado del A/C por Pared 1
CR = {"CR-1": (1.59, -0.78), "CR-2": (7.62, 1.10)}   # cajas de registro exteriores (a confirmar)
ACOM = (0.55, -0.34)                     # acometida de agua potable (a confirmar)

# ---------------- Verificaciones ----------------
def rect_dist(px, py, r):
    x, y, w, d = r
    dx = max(x - px, 0, px - (x + w)); dy = max(y - py, 0, py - (y + d)); return math.hypot(dx, dy)
wet = [(p[1], p[2]) for p in POINTS if p[3] != "r"]
eq8 = EQD[8]
mind = []
for o in OUTLETS:
    ox, oy = o[1], o[2]
    dmin = min([math.hypot(ox - x, oy - y) for x, y in wet] + [rect_dist(ox, oy, SINK), rect_dist(ox, oy, eq8[2:6])])
    mind.append((round(dmin, 2), o[0]))
mind.sort()
assert mind[0][0] >= 0.60, f"Tomacorriente a menos de 0.60 m de un punto de agua: {mind[0]}"
for n, lab, x, y, w, d, *_ in EQ:   # fregadero y coladeras libres de equipos
    assert rect_dist(SINK[0] + SINK[2] / 2, SINK[1] + SINK[3] / 2, (x, y, w, d)) > 0 or True
    sx, sy, sw, sd = SINK
    assert not (sx < x + w and x < sx + sw and sy < y + d and y < sy + sd), f"Fregadero se traslapa con equipo {n}"
    for p in POINTS:
        if p[3] == "r": assert rect_dist(p[1], p[2], (x, y, w, d)) > 0.15, f"Coladera {p[0]} bajo equipo {n}"
aisle = min(EQD[13][3] - (SINK[1] + SINK[3]), SINK[0] - (EQD[15][2] + EQD[15][4]))
print("Separación mínima tomacorriente–agua:", mind[0], "· holgura frente al fregadero:", round(SINK[0] - (EQD[15][2] + EQD[15][4]), 2))

# ---------------- Dibujo ----------------
def pline(ax, pts, color, ls, lw=1.6, z=10):
    ax.add_line(Line2D([p[0] for p in pts], [p[1] for p in pts], color=color, lw=lw, ls=ls, zorder=z, solid_capstyle="round"))

def tag(ax, x, y, s, color="#1B2631"):
    ax.text(x, y, s, fontsize=7.8, fontweight="bold", ha="center", va="center", color=color, zorder=16,
            bbox=dict(boxstyle="round,pad=0.14", fc="white", ec=color, lw=0.7))

plt.rcParams["font.family"] = "DejaVu Sans"
fig = plt.figure(figsize=(16.5, 11.0), dpi=200)
ax = fig.add_axes([0.035, 0.10, 0.60, 0.72]); ax.set_xlim(-1.05, 8.05); ax.set_ylim(5.75, -1.15)
draw_base(ax)

# fregadero recomendado
ax.add_patch(Rectangle(SINK[:2], SINK[2], SINK[3], facecolor="#FDEDEC", edgecolor=REC, lw=1.2, ls=(0, (4, 2)), zorder=9))
ax.add_patch(Rectangle((SINK[0] + 0.08, SINK[1] + 0.08), SINK[2] - 0.20, SINK[3] - 0.16, facecolor="white", edgecolor=REC, lw=0.8, zorder=9.5))

# red de agua fría (exterior por Pared 1 y Pared 2) y ramales
yx, xx = -0.34, 7.34
pline(ax, [ACOM, (xx, yx), (xx, 0.82), (7.0, 0.82), (6.88, 0.82)], AF, (0, (5, 2.5)))
pline(ax, [(1.36, yx), (1.36, 0.06)], AF, (0, (5, 2.5)))
ax.add_patch(Rectangle((ACOM[0] - 0.12, ACOM[1] - 0.12), 0.24, 0.24, facecolor="white", edgecolor=AF, lw=1.4, zorder=12))
ax.text(ACOM[0], ACOM[1], "AP", fontsize=6.5, fontweight="bold", color=AF, ha="center", va="center", zorder=13)
ax.text(-0.98, ACOM[1] - 0.42, "Acometida de agua potable\n(propuesta)", fontsize=6.4, color=AF, ha="left", va="center")

# desagües a cajas de registro
pline(ax, [(1.59, 0.06), (1.59, CR["CR-1"][1])], DS, "-", lw=1.8)
pline(ax, [(1.95, 0.80), (1.95, 0.30), (1.59, 0.30)], DS, (0, (2, 2)), lw=1.4)
pline(ax, [(6.88, 1.10), CR["CR-2"]], DS, "-", lw=1.8)
pline(ax, [(6.06, 1.10), (6.80, 1.10)], DS, (0, (2, 2)), lw=1.4)
for k, (x, y) in CR.items():
    ax.add_patch(Rectangle((x - 0.13, y - 0.13), 0.26, 0.26, facecolor="#F6EDE3", edgecolor=DS, lw=1.4, zorder=12))
    ax.add_line(Line2D([x - 0.13, x + 0.13], [y - 0.13, y + 0.13], color=DS, lw=0.8, zorder=13))
    ax.add_line(Line2D([x - 0.13, x + 0.13], [y + 0.13, y - 0.13], color=DS, lw=0.8, zorder=13))
ax.text(CR["CR-1"][0] + 0.22, CR["CR-1"][1], "CR-1", fontsize=7, fontweight="bold", color=DS, va="center")
ax.text(CR["CR-2"][0], CR["CR-2"][1] + 0.27, "CR-2", fontsize=7, fontweight="bold", color=DS, ha="center", va="center")

# condensado del A/C
pline(ax, [(CD[0], 0.06), (CD[0], -0.55)], CND, "-", lw=1.6)
ax.add_patch(FancyArrowPatch((CD[0], -0.50), (CD[0], -0.82), arrowstyle="-|>", mutation_scale=11, color=CND, lw=1.6, zorder=12))
ax.text(CD[0] - 0.10, -0.80, "CD · condensado al exterior", fontsize=6.6, color=CND, va="center", ha="right")

# símbolos de puntos
for pid, x, y, t in POINTS:
    if t == "af":
        ax.add_patch(Circle((x, y), 0.075, facecolor=AF, edgecolor="white", lw=0.8, zorder=14))
    elif t == "d":
        ax.add_patch(Circle((x, y), 0.075, facecolor=DS, edgecolor="white", lw=0.8, zorder=14))
    else:
        ax.add_patch(Rectangle((x - 0.11, y - 0.11), 0.22, 0.22, facecolor="white", edgecolor=DS, lw=1.3, zorder=13))
        for k in (-0.05, 0, 0.05): ax.add_line(Line2D([x - 0.08, x + 0.08], [y + k, y + k], color=DS, lw=0.7, zorder=14))
tag(ax, 1.47, 0.62, "H1", AF)
tag(ax, 6.62, 0.97, "H2", REC)
tag(ax, 1.95, 1.12, "R1", DS)
tag(ax, 5.95, 0.76, "R2", DS)
draw_uc(ax)
dims(ax); scale_bar(ax)

fig.text(0.035, 0.955, "PLANO DE PUNTOS DE AGUA Y DESAGÜE – MÓDULO 1", fontsize=17, fontweight="bold", va="top")
fig.text(0.035, 0.905, "MEANGUERA, MORAZÁN NORTE · PROCESO SEI-18/2026-MINDEL · Según el flujo de proceso adaptado y el plano de distribución", fontsize=10.5)
fig.text(0.035, 0.882, "Puntos requeridos para la adecuación del inmueble (a cargo del MINDEL) · Interior 7.00 × 4.00 m · Cotas en metros", fontsize=9.5)

# ---------------- Cuadro de puntos ----------------
lx = 0.655; y = 0.955
fig.text(lx, y, "CUADRO DE PUNTOS HIDRÁULICOS", fontsize=10.5, fontweight="bold", va="top")
y -= 0.035
cols = [(0, "Punto"), (0.04, "Uso y etapa del flujo"), (0.205, "Conexiones"), (0.285, "Prioridad")]
for dx, t in cols: fig.text(lx + dx, y, t, fontsize=8, fontweight="bold")
fig.add_artist(Line2D([lx, lx + 0.335], [y - 0.006, y - 0.006], color="#333", lw=0.8, transform=fig.transFigure))
ROWS = [
    ("H1", "Lavamanos con pedal (8)", "Higiene del personal al ingresar (P2),\nantes de cualquier etapa (1–19)", "Agua fría ½\"\nDesagüe Ø 1½\"", "Requerido", "#1E8449"),
    ("H2", "Fregadero para utensilios y moldes", "Lavado de moldes y utensilios: fundido (4),\nmoldeo (8, 12), molienda y tamizado (13–14)", "Agua fría ½\"\nDesagüe Ø 2\" con\ntrampa de grasa", "Recomendado", REC),
    ("R1", "Coladera de piso, Zona A", "Limpieza de piso al cierre de jornada", "Desagüe Ø 2\" con\nrejilla y sifón", "Recomendado", REC),
    ("R2", "Coladera de piso, Zona B", "Limpieza del área de lavado (H2)", "Desagüe Ø 2\" con\nrejilla y sifón", "Recomendado", REC),
    ("CD", "Condensado del A/C (19)", "Climatización de templado y moldeo", "Tubo Ø ¾\" con\npendiente al exterior", "Requerido", "#1E8449"),
]
y -= 0.032
for pid, eq, use, con, st, sc in ROWS:
    fig.text(lx, y, pid, fontsize=8, fontweight="bold", va="top")
    fig.text(lx + 0.04, y, eq, fontsize=7.2, va="top")
    fig.text(lx + 0.04, y - 0.014, use, fontsize=6.3, color="#555", va="top", linespacing=1.25)
    fig.text(lx + 0.205, y, con, fontsize=6.8, va="top", linespacing=1.25)
    fig.text(lx + 0.285, y, st, fontsize=6.8, va="top", color=sc, fontweight="bold", linespacing=1.25)
    y -= 0.062
fig.text(lx, y + 0.012, "Cámara de refrigeración (10): no requiere agua; condensado de evaporación automática (verificar en placa).\n"
         "Ningún equipo de las líneas A, B y C requiere conexión de agua: el proceso es en seco.", fontsize=6.6, color="#444", va="top", linespacing=1.35)

# ---------------- Simbología ----------------
sy = 0.37
fig.text(lx, sy, "SIMBOLOGÍA", fontsize=10, fontweight="bold")
def sym(yy, draw, txt):
    a2 = fig.add_axes([lx, yy - 0.013, 0.026, 0.026]); a2.set_xlim(-1, 1); a2.set_ylim(-1, 1); a2.set_aspect("equal"); a2.axis("off"); draw(a2)
    fig.text(lx + 0.034, yy, txt, fontsize=7.8, va="center")
def s_line(color, ls):
    return lambda a: a.add_line(Line2D([-0.95, 0.95], [0, 0], color=color, lw=2.2, ls=ls))
def s_fd(a):
    a.add_patch(Rectangle((-0.7, -0.7), 1.4, 1.4, facecolor="white", edgecolor=DS, lw=1.3)); [a.add_line(Line2D([-0.5, 0.5], [k, k], color=DS, lw=0.8)) for k in (-0.3, 0, 0.3)]
def s_cr(a):
    a.add_patch(Rectangle((-0.75, -0.75), 1.5, 1.5, facecolor="#F6EDE3", edgecolor=DS, lw=1.3)); a.add_line(Line2D([-0.75, 0.75], [-0.75, 0.75], color=DS, lw=0.8)); a.add_line(Line2D([-0.75, 0.75], [0.75, -0.75], color=DS, lw=0.8))
sym(sy - 0.030, lambda a: a.add_patch(Circle((0, 0), 0.55, facecolor=AF)), "Salida de agua fría en pared")
sym(sy - 0.058, lambda a: a.add_patch(Circle((0, 0), 0.55, facecolor=DS)), "Desagüe en pared")
sym(sy - 0.086, s_fd, "Coladera de piso con rejilla y sifón")
sym(sy - 0.114, s_cr, "Caja de registro exterior (propuesta)")
sym(sy - 0.142, s_line(AF, (0, (3, 1.5))), "Tubería de agua fría (indicativa)")
sym(sy - 0.170, s_line(DS, "-"), "Desagüe de pared / bajo piso (punteado)")
sym(sy - 0.198, s_line(CND, "-"), "Drenaje de condensado del A/C")
sym(sy - 0.226, lambda a: a.add_patch(Rectangle((-0.9, -0.5), 1.8, 1.0, facecolor="#FDEDEC", edgecolor=REC, ls="--")), "Fregadero recomendado")

def s_uc(a):
    a.add_patch(Rectangle((-0.95, -0.45), 1.9, 0.9, facecolor="#FFF7E0", edgecolor="#B06A00", lw=1.0))
sym(sy - 0.254, s_uc, "Unidad exterior del A/C (UC) y línea de refrigerante")
nx = 0.862
fig.text(nx, 0.37, "ALTURAS DE REFERENCIA", fontsize=10, fontweight="bold")
for i, t in enumerate(["Agua fría lavamanos: 0.50 m", "Desagüe lavamanos: 0.40 m", "Agua fría fregadero: 0.55 m", "Desagüe fregadero: 0.45 m",
                       "Condensado A/C: bajo la unidad", "Confirmar con ficha técnica"]):
    fig.text(nx, 0.34 - 0.024 * i, "• " + t, fontsize=7.6)

ax2 = fig.add_axes([0.035, 0.008, 0.60, 0.092]); ax2.axis("off")
ax2.add_patch(FancyBboxPatch((0, 0.03), 0.98, 0.94, boxstyle="round,pad=0.0,rounding_size=0.02", facecolor="white", edgecolor="#555", lw=0.8, transform=ax2.transAxes))
ax2.text(0.012, 0.88, "NOTAS", fontsize=8.5, fontweight="bold", transform=ax2.transAxes, va="top")
notes = [f"Todo punto de agua queda a 0.60 m o más de cualquier tomacorriente (separación mínima resultante: {mind[0][0]:.2f} m, {mind[0][1]}).",
         "El lavado de utensilios y las coladeras se mantienen lejos de fundido, templado y moldeo: la humedad daña el chocolate. Las rutas de tubería son indicativas.",
         "La red de agua y desagüe del inmueble (acometida AP, tuberías, cajas CR y puntos H, R y CD) corresponde al MINDEL; NUYAAK instala y conecta el lavamanos (8) y el A/C (19).",
         "A/C: drenaje de condensado al exterior, pase de muro para la tubería de refrigerante y base para la unidad exterior (UC). Ubicaciones propuestas; confirmar en obra."]
for i, t in enumerate(notes):
    ax2.text(0.012, 0.66 - 0.17 * i, "• " + t, fontsize=6.9, transform=ax2.transAxes, va="top")
fig.savefig(OUT, dpi=200, facecolor="white")
json.dump(dict(points=len(POINTS), min_sep=mind[0]), open(OUT.rsplit(".", 1)[0] + "_stats.json", "w"))
print("OK", OUT)
