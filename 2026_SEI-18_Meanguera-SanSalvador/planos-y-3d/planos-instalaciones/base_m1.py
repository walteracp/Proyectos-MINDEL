"""Geometría común del Módulo 1 (tomada de plano_m1.py) y dibujo base para planos de instalaciones."""
import math, os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from matplotlib.lines import Line2D

_src = open(os.path.join(os.path.dirname(__file__), "plano_m1.py")).read()
_ns = {}
exec(_src[_src.index("W, H, T = "):_src.index("# ---------------- Verificaciones")], _ns)
W, H, T = _ns["W"], _ns["H"], _ns["T"]
IW_X0, IW_X1, IW_Y0 = _ns["IW_X0"], _ns["IW_X1"], _ns["IW_Y0"]
EQ, AC, DOORS, WINDOWS = _ns["EQ"], _ns["AC"], _ns["DOORS"], _ns["WINDOWS"]
EQD = {e[0]: e for e in EQ}
WALL, DC = "#2B2B2B", "#8E1B1B"

def draw_base(ax, faint=True):
    ax.set_aspect("equal"); ax.axis("off")
    ax.add_patch(Rectangle((0, 0), W, H, color="#FAFAFA", zorder=0))
    for x, y, w, h in [(-T, -T, W + 2 * T, T), (-T, H, W + 2 * T, T), (-T, 0, T, H), (W, 0, T, H)]:
        ax.add_patch(Rectangle((x, y), w, h, color=WALL, zorder=3))
    ax.add_patch(Rectangle((IW_X0, IW_Y0), IW_X1 - IW_X0, H - IW_Y0, facecolor="white", edgecolor=WALL, lw=1.2, zorder=3))
    for side, a, b, lab in WINDOWS:
        kw = dict(facecolor="#DCEFFB", edgecolor="#1F5E8C", lw=0.6, zorder=4)
        if side == "top": ax.add_patch(Rectangle((a, -T), b - a, T, **kw))
        if side == "bottom": ax.add_patch(Rectangle((a, H), b - a, T, **kw))
        if side == "left": ax.add_patch(Rectangle((-T, a), T, b - a, **kw))
        if side == "right": ax.add_patch(Rectangle((W, a), T, b - a, **kw))
    for d in DOORS:
        (ax0, ay0), (ax1, ay1) = DOORS[d]["opening"]
        if ax0 == ax1: ax.add_patch(Rectangle((-T if ax0 == 0 else W, ay0), T, ay1 - ay0, color="white", zorder=5))
        else: ax.add_patch(Rectangle((ax0, -T), ax1 - ax0, T, color="white", zorder=5))
        (hx, hy), (ex, ey) = DOORS[d]["hinge"], DOORS[d]["leaf_end"]
        ax.add_line(Line2D([hx, ex], [hy, ey], color=DC, lw=1.8, zorder=6))
        pts = []
        for k in range(31):
            t = math.radians(k * 3)
            if d == "P1": pts.append((hx + 1.2 * math.cos(t), hy + 1.2 * math.sin(t)))
            if d == "P2": pts.append((hx + 1.2 * math.sin(t), hy + 1.2 * math.cos(t)))
            if d == "P3": pts.append((hx - 1.2 * math.cos(t), hy - 1.2 * math.sin(t)))
        ax.add_line(Line2D([p[0] for p in pts], [p[1] for p in pts], color=DC, lw=0.7, ls=(0, (3, 2)), zorder=6))
    ax.text(-0.55, 0.84, "P1", fontsize=9, fontweight="bold", color=DC, ha="center", va="center")
    ax.text(2.35, -0.50, "P2", fontsize=9, fontweight="bold", color=DC, ha="center", va="center")
    ax.text(7.55, 3.20, "P3", fontsize=9, fontweight="bold", color=DC, ha="center", va="center")
    ec, fc, tc = ("#9A9A9A", "#F1F1F1", "#7A7A7A") if faint else ("#3B2A20", "white", "black")
    for n, lab, x, y, w, d, z, mob, ren in EQ:
        ax.add_patch(Rectangle((x, y), w, d, facecolor=fc, edgecolor=ec, lw=0.8, ls="--" if mob else "-", zorder=7))
        if n == 13:
            ax.add_patch(Circle((x + w / 2, y + d / 2), 0.25, facecolor="#E6E6E6", edgecolor=ec, lw=0.7, zorder=7.5))
        ax.text(x + (0.17 if n == 13 else w / 2), y + d / 2, str(n), fontsize=8.5, color=tc, ha="center", va="center", fontweight="bold", zorder=8)
    ax.add_patch(Rectangle((AC[0], AC[1]), AC[2], AC[3], facecolor="#FFF7E0", edgecolor="#B06A00", lw=0.8, ls="--", zorder=8))
    ax.text(AC[0] + AC[2] / 2, AC[1] + AC[3] / 2, "19", fontsize=7, color="#B06A00", ha="center", va="center", zorder=9, fontweight="bold")
    ax.text(1.72, 2.30, "ZONA A", fontsize=11, color="#C9B79F", fontweight="bold", ha="center", zorder=1.5)
    ax.text(4.55, 1.30, "ZONA B", fontsize=11, color="#C8B3C4", fontweight="bold", ha="center", zorder=1.5)

def scale_bar(ax, x0=-1.0, y=5.45):
    ax.text(x0, y - 0.08, "ESCALA GRÁFICA (m)", fontsize=7.5, fontweight="bold", va="bottom")
    for i in range(4):
        ax.add_patch(Rectangle((x0 + i * 0.5, y), 0.5, 0.08, facecolor="#222" if i % 2 == 0 else "white", edgecolor="#222", lw=0.6))
    for i in range(5):
        ax.text(x0 + i * 0.5, y + 0.13, "%g" % (i * 0.5), fontsize=6.8, ha="center", va="top")

def dims(ax):
    def hdim(x0, x1, y, txt):
        ax.annotate("", xy=(x0, y), xytext=(x1, y), arrowprops=dict(arrowstyle="<|-|>", lw=0.7, color="#333", mutation_scale=7))
        ax.text((x0 + x1) / 2, y - 0.06, txt, fontsize=7.5, ha="center", va="bottom", color="#333")
    hdim(0, W, -0.95, "7.00 (interior)")
    ax.annotate("", xy=(-0.95, 0), xytext=(-0.95, H), arrowprops=dict(arrowstyle="<|-|>", lw=0.7, color="#333", mutation_scale=7))
    ax.text(-1.02, H / 2, "4.00 (interior)", fontsize=7.5, ha="right", va="center", rotation=90, color="#333")

UC = (6.05, -0.80, 1.00, 0.35)   # unidad condensadora del A/C, exterior de Pared 1 (propuesta)
def draw_uc(ax):
    x, y, w, d = UC
    ax.add_patch(Rectangle((x, y), w, d, facecolor="#FFF7E0", edgecolor="#B06A00", lw=1.0, zorder=11))
    ax.text(x + w / 2, y + d / 2, "UC · A/C exterior", fontsize=6.4, color="#B06A00", fontweight="bold", ha="center", va="center", zorder=12)
    for dx in (0.20, 0.27):   # línea de refrigerante (pase de muro)
        ax.add_line(Line2D([x + dx, x + dx], [y + d, 0.06], color="#7D3C98", lw=1.0, ls=(0, (2, 1.5)), zorder=10))
