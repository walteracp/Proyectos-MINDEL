"""Plano de tomacorrientes y circuitos – Módulo 1 (Meanguera), SEI-18/2026-MINDEL.
Ubicación de equipos según plano_m1.py; requerimientos según la Propuesta Técnica (sección 2.3)."""
import sys, json
from base_m1 import *
from matplotlib.patches import Rectangle, Circle, FancyBboxPatch

OUT = sys.argv[1] if len(sys.argv) > 1 else "plano_electrico_m1.png"
# (circuito, x, y, muro, tipo, dedicado, altura_m, equipos)
# muro: L=Pared 4, T=Pared 1, B=Pared 3, R=Pared 2, IA=muro interior lado Zona A, IB=muro interior lado Zona B, F=piso
OUTLETS = [
    ("C1", 2.30, H, "B", "110", True, 1.10, "5"), ("C2", 2.90, H, "B", "110", True, 1.10, "5"),
    ("C3", 1.05, H, "B", "110/220", True, 0.60, "4"), ("C4", 1.65, H, "B", "110/220", True, 0.60, "4"),
    ("C5", 0, 3.05, "L", "110", False, 1.10, "3"), ("C5", 0, 3.65, "L", "110", False, 1.10, "3"),
    ("C6", IW_X0, 2.20, "IA", "110", False, 0.40, "7"), ("C6", IW_X0, 2.97, "IA", "110", False, 0.40, "6"),
    ("C7", IW_X0, 1.68, "IA", "110", False, 1.10, "1"),
    ("C8", IW_X1, 3.30, "IB", "110", True, 0.40, "10"),
    ("C9", 6.55, 0, "T", "220", True, 2.20, "19"),
    ("C10", 6.35, 2.00, "F", "220", False, 0.00, "13"),
    ("C11", 5.92, 0, "T", "220", False, 1.10, "15"),
    ("C12", 4.65, H, "B", "110", False, 1.10, "11"), ("C12", 5.00, H, "B", "110", False, 1.10, "11"), ("C12", 5.35, H, "B", "110", False, 1.10, "11"),
    ("C13", 3.90, H, "B", "110", False, 0.40, "9"), ("C13", 5.70, H, "B", "110", False, 0.40, "18"),
]
TD = (3.00, 0.0)  # tablero propuesto en Pared 1, junto al paso entre zonas
CIRCUITS = [  # circuito, equipos, voltaje, potencia, tipo, tomas
    ("C1", "Molino pulverizador 1 (5)", "110 V", "5,000 W*", "Dedicado", "1 · h 1.10 m"),
    ("C2", "Molino pulverizador 2 (5)", "110 V", "5,000 W*", "Dedicado", "1 · h 1.10 m"),
    ("C3", "Prensa de aceite 1 (4)", "110 o 220 V", "1,150–3,000 W", "Dedicado", "1 · h 0.60 m"),
    ("C4", "Prensa de aceite 2 (4)", "110 o 220 V", "1,150–3,000 W", "Dedicado", "1 · h 0.60 m"),
    ("C5", "Derretidoras (3)", "110 V", "2 × 500 W", "Compartido", "2 · h 1.10 m"),
    ("C6", "Mezcladora (7) y zaranda (6)", "110 V", "Según placa + 180 W", "Compartido", "2 · h 0.40 m"),
    ("C7", "Báscula (1), uso general", "110 V", "Bajo consumo", "General", "1 · h 1.10 m"),
    ("C8", "Cámara 764 L (10)", "110 V", "Según placa", "Dedicado", "1 · h 0.40 m"),
    ("C9", "A/C 36,000 BTU (19)", "220 V", "Según placa", "Dedicado", "Desconectador · h 2.20 m"),
    ("C10", "Melanger (13)", "220 V", "0.5 HP", "Individual", "1 · caja de piso"),
    ("C11", "Atemperadora SAGA5 (15)", "220 V", "1,000 W (230 V)", "Individual", "1 · h 1.10 m"),
    ("C12", "Mesa de empaque (11)", "110 V", "1,000 W + etiq.", "Compartido", "3 · h 1.10 m"),
    ("C13", "Dosificadora (9), báscula (18)", "110 V", "200 W + bajo cons.", "Compartido", "2 · h 0.40 m"),
]
C110, C220, CDED = "#FFFFFF", "#E67E22", "#C0392B"

def outlet(ax, c, x, y, wall, typ, ded, h, eq):
    off = {"L": (0.13, 0), "R": (-0.13, 0), "T": (0, 0.13), "B": (0, -0.13), "IA": (-0.13, 0), "IB": (0.13, 0), "F": (0, 0)}[wall]
    cx, cy = x + off[0], y + off[1]
    if wall == "F":
        ax.add_patch(Rectangle((cx - 0.12, cy - 0.12), 0.24, 0.24, facecolor="#FDEBD0", edgecolor="#333", lw=1.0, zorder=12))
    if ded: ax.add_patch(Circle((cx, cy), 0.115, facecolor="none", edgecolor=CDED, lw=2.0, zorder=12))
    fc = C220 if "220" in typ else C110
    ax.add_patch(Circle((cx, cy), 0.085, facecolor=fc, edgecolor="#222", lw=1.0, zorder=13))
    if typ == "110":
        for dx in (-0.025, 0.025): ax.add_line(Line2D([cx + dx, cx + dx], [cy - 0.035, cy + 0.035], color="#222", lw=1.1, zorder=14))
    elif typ == "110/220":
        ax.add_patch(Circle((cx, cy), 0.085, facecolor="#F8C471", edgecolor="#222", lw=1.0, zorder=13))
    lab_off = {"L": (0.30, 0), "R": (-0.30, 0), "T": (0, 0.28), "B": (0, -0.28), "IA": (-0.32, 0), "IB": (0.32, 0), "F": (0, 0.30)}[wall]
    ax.text(cx + lab_off[0], cy + lab_off[1], c, fontsize=7.6, fontweight="bold", ha="center", va="center", color="#1B2631", zorder=14,
            bbox=dict(boxstyle="round,pad=0.12", fc="white", ec="#888", lw=0.5))

plt.rcParams["font.family"] = "DejaVu Sans"
fig = plt.figure(figsize=(16.5, 11.0), dpi=200)
ax = fig.add_axes([0.035, 0.10, 0.60, 0.72]); ax.set_xlim(-1.05, 8.05); ax.set_ylim(5.75, -1.15)
draw_base(ax)
for o in OUTLETS: outlet(ax, *o)
# tablero
ax.add_patch(Rectangle((TD[0] - 0.22, TD[1]), 0.44, 0.16, facecolor="#1B2631", edgecolor="#1B2631", zorder=13))
ax.text(TD[0], TD[1] + 0.33, "TD", fontsize=9, fontweight="bold", ha="center", va="center", color="#1B2631", zorder=14)
ax.text(TD[0], TD[1] + 0.52, "tablero propuesto", fontsize=6.5, ha="center", va="center", color="#1B2631", zorder=14)
# acometida eléctrica propuesta y unidad exterior del A/C
ax.add_line(Line2D([TD[0], TD[0]], [-0.45, 0.0], color="#1B2631", lw=1.6, zorder=12))
ax.add_patch(Rectangle((TD[0] - 0.12, -0.57), 0.24, 0.24, facecolor="white", edgecolor="#1B2631", lw=1.4, zorder=13))
ax.text(TD[0], -0.45, "AE", fontsize=6.5, fontweight="bold", color="#1B2631", ha="center", va="center", zorder=14)
ax.text(TD[0] + 0.20, -0.45, "Acometida eléctrica (propuesta)", fontsize=6.6, color="#1B2631", va="center")
draw_uc(ax)
dims(ax); scale_bar(ax)

fig.text(0.035, 0.955, "PLANO DE TOMACORRIENTES Y CIRCUITOS – MÓDULO 1", fontsize=17, fontweight="bold", va="top")
fig.text(0.035, 0.905, "MEANGUERA, MORAZÁN NORTE · PROCESO SEI-18/2026-MINDEL · Requerimientos de energía según las fichas técnicas ofertadas", fontsize=10.5)
fig.text(0.035, 0.882, "Puntos requeridos para la adecuación del inmueble (a cargo del MINDEL) · Interior 7.00 × 4.00 m · Cotas en metros", fontsize=9.5)

# Cuadro de circuitos
lx = 0.655; y = 0.955
fig.text(lx, y, "CUADRO DE CIRCUITOS", fontsize=10.5, fontweight="bold", va="top")
cols = [(0, "Circ."), (0.035, "Equipos (N° del plano)"), (0.165, "Voltaje"), (0.212, "Potencia"), (0.29, "Tipo")]
y -= 0.032
for dx, t in cols: fig.text(lx + dx, y, t, fontsize=7.6, fontweight="bold")
fig.add_artist(Line2D([lx, lx + 0.335], [y - 0.006, y - 0.006], color="#333", lw=0.8, transform=fig.transFigure))
for c, eq, v, p, t, tomas in CIRCUITS:
    y -= 0.027
    eqs = eq if len(eq) <= 30 else eq[:29] + "…"
    fig.text(lx, y, c, fontsize=7.5, fontweight="bold")
    fig.text(lx + 0.035, y, eqs, fontsize=7.0)
    fig.text(lx + 0.035, y - 0.0115, tomas, fontsize=6.2, color="#555")
    fig.text(lx + 0.165, y, v, fontsize=7.0)
    fig.text(lx + 0.212, y, p, fontsize=6.8, bbox=dict(boxstyle="square,pad=0.15", fc="#FFF200", ec="none") if "5,000" in p else None)
    fig.text(lx + 0.29, y, t, fontsize=7.0, color=CDED if t == "Dedicado" else "#333")
fig.text(lx, y - 0.03, "Mesa 11: selladora (600 W), envasadora al vacío (400 W) y etiquetadora térmica.\n* Potencia declarada por el proveedor; verificar en placa (a 110 V equivaldría a ~45 A).\nPrensas: 1,150 W nominal, 3,000 W máximo.", fontsize=6.6, color="#444", va="top")

# Simbología
sy = 0.37
fig.text(lx, sy, "SIMBOLOGÍA", fontsize=10, fontweight="bold")
def sym(yy, draw, txt):
    a2 = fig.add_axes([lx, yy - 0.013, 0.026, 0.026]); a2.set_xlim(-1, 1); a2.set_ylim(-1, 1); a2.set_aspect("equal"); a2.axis("off"); draw(a2)
    fig.text(lx + 0.034, yy, txt, fontsize=7.8, va="center")
def s110(a):
    a.add_patch(Circle((0, 0), 0.6, facecolor=C110, edgecolor="#222", lw=1)); [a.add_line(Line2D([d, d], [-0.25, 0.25], color="#222", lw=1.2)) for d in (-0.18, 0.18)]
sym(sy - 0.03, s110, "Tomacorriente doble 110 V con tierra")
sym(sy - 0.058, lambda a: a.add_patch(Circle((0, 0), 0.6, facecolor=C220, edgecolor="#222", lw=1)), "Tomacorriente 220 V con tierra")
sym(sy - 0.086, lambda a: a.add_patch(Circle((0, 0), 0.6, facecolor="#F8C471", edgecolor="#222", lw=1)), "Tomacorriente 110 o 220 V (prensas)")
sym(sy - 0.114, lambda a: (a.add_patch(Circle((0, 0), 0.85, facecolor="none", edgecolor=CDED, lw=2)), a.add_patch(Circle((0, 0), 0.55, facecolor=C110, edgecolor="#222"))), "Circuito dedicado (un solo equipo)")
sym(sy - 0.142, lambda a: (a.add_patch(Rectangle((-0.8, -0.8), 1.6, 1.6, facecolor="#FDEBD0", edgecolor="#333")), a.add_patch(Circle((0, 0), 0.45, facecolor=C220, edgecolor="#222"))), "Tomacorriente en caja de piso con tapa")
sym(sy - 0.170, lambda a: a.add_patch(Rectangle((-0.9, -0.35), 1.8, 0.7, color="#1B2631")), "Tablero de distribución (TD)")
sym(sy - 0.198, lambda a: a.add_patch(Rectangle((-0.9, -0.5), 1.8, 1.0, facecolor="#F1F1F1", edgecolor="#9A9A9A")), "Equipo (número del plano de distribución)")

def s_uc(a):
    a.add_patch(Rectangle((-0.95, -0.45), 1.9, 0.9, facecolor="#FFF7E0", edgecolor="#B06A00", lw=1.0))
sym(sy - 0.226, s_uc, "Unidad exterior del A/C (UC) y línea de refrigerante")
sym(sy - 0.254, lambda a: a.add_patch(Rectangle((-0.6, -0.6), 1.2, 1.2, facecolor="white", edgecolor="#1B2631", lw=1.3)), "Acometida eléctrica (AE), propuesta")
nx = 0.862
fig.text(nx, 0.37, "ALTURAS DE MONTAJE", fontsize=10, fontweight="bold")
for i, t in enumerate(["Sobre mesas de 0.90 m: 1.10 m", "Mesas bajas (prensas): 0.60 m", "Equipos de piso: 0.40 m", "A/C (desconectador): 2.20 m", "Melanger: caja de piso", "Tablero: 1.50 m"]):
    fig.text(nx, 0.34 - 0.024 * i, "• " + t, fontsize=7.6)

ax2 = fig.add_axes([0.035, 0.008, 0.60, 0.092]); ax2.axis("off")
ax2.add_patch(FancyBboxPatch((0, 0.03), 0.98, 0.94, boxstyle="round,pad=0.0,rounding_size=0.02", facecolor="white", edgecolor="#555", lw=0.8, transform=ax2.transAxes))
ax2.text(0.012, 0.88, "NOTAS", fontsize=8.5, fontweight="bold", transform=ax2.transAxes, va="top")
notes = ["Adecuación eléctrica del inmueble (acometida, tablero, circuitos y tomacorrientes) a cargo del MINDEL; NUYAAK verifica y acomoda el requerimiento de energía de cada equipo y lo conecta.",
         "Todos los tomacorrientes con polo a tierra; ninguno a menos de 0.60 m de un punto de agua. A/C: circuito 220 V dedicado con desconectador, pase de muro y base para la unidad exterior (UC).",
         "Calibre de conductores y protecciones definidos por el electricista según la potencia de placa de cada equipo (Especificaciones Técnicas: verificación y acomodación del requerimiento de energía).",
                  "Acometida (AE) y tablero (TD) propuestos. Molinos: verificar en placa la potencia de 5,000 W (resaltada) antes de dimensionar C1 y C2. Posiciones finales en obra con el Administrador de Contrato."]
for i, t in enumerate(notes):
    ax2.text(0.012, 0.66 - 0.17 * i, "• " + t, fontsize=6.9, transform=ax2.transAxes, va="top")
fig.savefig(OUT, dpi=200, facecolor="white")
json.dump(dict(outlets=len(OUTLETS), circuits=len(CIRCUITS)), open(OUT.rsplit(".", 1)[0] + "_stats.json", "w"))
print("OK", OUT, len(OUTLETS), "tomas", len(CIRCUITS), "circuitos")
