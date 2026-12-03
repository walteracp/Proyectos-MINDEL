"""Planos del Módulo 2 (cuarto de exhibición, edificio MINDEL): distribución y tomacorrientes/circuitos.
Geometría según el plano del usuario (Plano_Modulo2_Showroom.pdf). Uso: python3 plano_m2.py dist|elec salida.png"""
import sys, math
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, Arc, FancyBboxPatch
from matplotlib.lines import Line2D

MODE = sys.argv[1]; OUT = sys.argv[2]
W, H, TG, TC = 1.40, 2.50, 0.10, 0.15
GLASS, CONC, TABLE, EQC = "#BFE3F5", "#2B2B2B", "#E9E9E9", "#F4EDE4"
C110, C220, CDED = "#FFFFFF", "#E67E22", "#C0392B"
plt.rcParams["font.family"] = "DejaVu Sans"
fig = plt.figure(figsize=(16.5, 11.0), dpi=200)
ax = fig.add_axes([0.03, 0.08, 0.50, 0.80]); ax.set_xlim(-0.75, 2.25); ax.set_ylim(3.75, -0.85); ax.set_aspect("equal"); ax.axis("off")
faint = MODE == "elec"
A = 0.45 if faint else 1.0

# ---- muros
ax.add_patch(Rectangle((-TG, -TG), W + TG, TG, facecolor=GLASS, edgecolor="#2E86C1", lw=1.2, zorder=3))          # Pared 1 vidrio
ax.add_patch(Rectangle((-TG, 0), TG, H, facecolor=GLASS, edgecolor="#2E86C1", lw=1.2, zorder=3))                  # Pared 4 vidrio
for x in (0.47,): ax.add_line(Line2D([x, x], [-TG, 0], color="#8E2B1E", lw=3, zorder=4))
for y in (0.83, 1.67): ax.add_line(Line2D([-TG, 0], [y, y], color="#8E2B1E", lw=3, zorder=4))
ax.add_patch(Rectangle((W, -TG), TC, H + TG + TC, facecolor=CONC, zorder=3))                                      # Pared 2 concreto
ax.add_patch(Rectangle((0.90, H), W - 0.90, TC, facecolor=CONC, zorder=3))                                        # Pared 3 concreto (tramo)
ax.add_patch(Rectangle((-TG, H), TG, TC, facecolor=CONC, zorder=3))
# puerta P1 (abre hacia afuera)
ax.add_line(Line2D([0, 0], [H, H + 0.90], color="#8E2B1E", lw=2.4, zorder=5))
ax.add_patch(Arc((0, H), 1.80, 1.80, theta1=0, theta2=90, color="#8E2B1E", lw=1, ls="--", zorder=5))
ax.text(0.45, H + 0.38, "P1", fontsize=12, fontweight="bold", ha="center", color="#8E2B1E")
ax.text(0.45, H + 0.55, "0.90 × 2.10 · abre hacia afuera", fontsize=7, ha="center", color="#8E2B1E")
for t, x, y, r in [("PARED 1 – VIDRIO", W / 2, -0.30, 0), ("PARED 2 – CONCRETO", W + 0.38, H / 2, 270), ("PARED 3 – CONCRETO", 1.15, H + 0.42, 0), ("PARED 4 – VIDRIO", -0.32, H / 2, 90)]:
    ax.text(x, y, t, fontsize=8.5, fontweight="bold", ha="center", va="center", rotation=r, color="#333")

# ---- mobiliario y equipos (x, y, w, d)
MESA1, LAV, MESA2 = (0, 0, 0.90, 0.50), (0.90, 0, 0.50, 0.50), (0.90, 0.50, 0.50, 2.00)
EQ = [("1", "Grageadora", "circle", (0.45, 0.25, 0.17)), ("4", "Melanger", "box", (0.97, 0.57, 0.36, 0.36)),
      ("2", "Derretidora", "box", (0.97, 0.98, 0.36, 0.45)), ("8", "Liofilizadora", "box", (0.95, 1.48, 0.44, 0.47)),
      ("7", "Cámara", "box", (0.95, 2.00, 0.44, 0.46))]
for (x, y, w, d), lab in [(MESA1, "MESA 1"), (MESA2, "MESA 2")]:
    ax.add_patch(Rectangle((x, y), w, d, facecolor=TABLE, edgecolor="#777", lw=1, hatch="....", alpha=A, zorder=6))
ax.text(0.12, 0.44, "MESA 1", fontsize=7.5, fontweight="bold", alpha=A, zorder=9)
ax.text(1.15, 2.485 - 0.0, "", fontsize=1)
ax.add_patch(Rectangle(LAV[:2], LAV[2], LAV[3], facecolor="#D6EAF8", edgecolor="#2E86C1", lw=1, alpha=A, zorder=6))
ax.add_patch(FancyBboxPatch((1.00, 0.10), 0.30, 0.28, boxstyle="round,pad=0.01,rounding_size=0.05", facecolor="white", edgecolor="#2E86C1", lw=1, alpha=A, zorder=7))
ax.text(1.15, 0.46, "Lavadero", fontsize=6.5, ha="center", color="#1F618D", alpha=A, zorder=8)
for n, lab, kind, g in EQ:
    if kind == "circle":
        ax.add_patch(Circle(g[:2], g[2], facecolor=EQC, edgecolor="#5D4037", lw=1.2, alpha=A, zorder=8)); tx, ty = g[0], g[1]
    else:
        ax.add_patch(Rectangle(g[:2], g[2], g[3], facecolor=EQC, edgecolor="#5D4037", lw=1.2, alpha=A, zorder=8)); tx, ty = g[0] + g[2] / 2, g[1] + g[3] / 2
    ax.text(tx, ty - 0.03, n, fontsize=11, fontweight="bold", ha="center", va="center", color="#3E2723", alpha=A, zorder=9)
    ax.text(tx, ty + 0.09, lab, fontsize=5.6, ha="center", va="center", color="#3E2723", alpha=A, zorder=9)
# gabinetes colgados (proyección) y equipos guardados bajo la Mesa 2
ax.add_patch(Rectangle((W - 0.30, 0), 0.30, H, facecolor="none", edgecolor="#8D6E63", lw=1, ls=(0, (4, 3)), zorder=10))
if not faint:
    ax.text(W - 0.04, 1.25, "Gabinetes colgados (h 2.10–2.50)", fontsize=6, rotation=270, ha="center", va="center", color="#6D4C41", zorder=11)
    ax.text(0.45, 1.55, "SHOWROOM\n3.5 m²", fontsize=10, fontweight="bold", ha="center", va="center", color="#AA8F7A")
    ax.annotate("", (0, 1.95), (0.90, 1.95), arrowprops=dict(arrowstyle="<->", lw=0.9)); ax.text(0.45, 1.90, "pasillo 0.90", fontsize=7.5, ha="center")
    ax.add_patch(Rectangle((0.92, 2.36), 0.07, 0.12, facecolor="none", edgecolor="#5D4037", ls=":", zorder=9))
    ax.text(0.86, 2.30, "Bajo la Mesa 2:\n3, 5 y 6", fontsize=6.3, ha="right", va="center", color="#5D4037", zorder=11)
    ax.annotate("", (0, 0.68), (0.90, 0.68), arrowprops=dict(arrowstyle="-", lw=0));

# cotas
def dim_h(x1, x2, y, t):
    ax.annotate("", (x1, y), (x2, y), arrowprops=dict(arrowstyle="<->", lw=0.8)); ax.text((x1 + x2) / 2, y - 0.05, t, fontsize=8, ha="center")
def dim_v(y1, y2, x, t):
    ax.annotate("", (x, y1), (x, y2), arrowprops=dict(arrowstyle="<->", lw=0.8)); ax.text(x - 0.05, (y1 + y2) / 2, t, fontsize=8, ha="center", va="center", rotation=90)
dim_h(0, W, -0.62, "1.40 (interior)"); dim_h(0, 0.90, -0.45, "0.90"); dim_h(0.90, W, -0.45, "0.50")
dim_v(0, H, -0.58, "2.50 (interior)"); dim_v(0, 0.50, W + 0.62, "0.50"); dim_v(0.50, H, W + 0.62, "2.00")
# escala
ax.add_patch(Rectangle((-0.6, 3.55), 0.5, 0.05, color="black")); ax.add_patch(Rectangle((-0.1, 3.55), 0.5, 0.05, facecolor="white", edgecolor="black"))
for v, x in [("0", -0.6), ("0.5", -0.1), ("1 m", 0.4)]: ax.text(x, 3.70, v, fontsize=7, ha="center")

TITLE = {"dist": "PLANO DE DISTRIBUCIÓN – MÓDULO 2 (CUARTO DE EXHIBICIÓN)", "elec": "PLANO DE TOMACORRIENTES Y CIRCUITOS – MÓDULO 2"}[MODE]
fig.text(0.03, 0.955, TITLE, fontsize=17, fontweight="bold", va="top")
fig.text(0.03, 0.912, "EDIFICIO MINDEL, SAN SALVADOR (SEGUNDO NIVEL) · PROCESO SEI-18/2026-MINDEL", fontsize=10.5)
fig.text(0.03, 0.890, ("Equipos numerados por renglón del Módulo 2 · Interior 1.40 × 2.50 m (3.5 m²) · Cotas en metros" if MODE == "dist"
                       else "Puntos requeridos para la adecuación del inmueble (a cargo del MINDEL) · Interior 1.40 × 2.50 m · Cotas en metros"), fontsize=9.5)
lx = 0.57

if MODE == "dist":
    y = 0.955
    fig.text(lx, y, "EQUIPOS Y MOBILIARIO", fontsize=11, fontweight="bold", va="top"); y -= 0.035
    cols = [(0, "N°"), (0.03, "Equipo (renglón)"), (0.21, "Ubicación"), (0.33, "Huella (m)")]
    for dx, t in cols: fig.text(lx + dx, y, t, fontsize=8.2, fontweight="bold")
    fig.add_artist(Line2D([lx, lx + 0.41], [y - 0.006, y - 0.006], color="#333", lw=0.8, transform=fig.transFigure)); y -= 0.028
    ROWS = [("1", "Grageadora (R1)", "Mesa 1, Pared 1", "Ø 0.30"), ("4", "Refinadora (melanger) ABI 10 (R4)", "Mesa 2", "≈ 0.36 × 0.36"),
            ("2", "Derretidora 10–12 kg (R2)", "Mesa 2", "0.47 × 0.36"), ("8", "Liofilizadora (R8)", "Mesa 2", "0.44 × 0.55 × 0.68"),
            ("7", "Cámara de frío / vitrina 7 pies³ (R7)", "Mesa 2, junto a P1", "≈ 0.45 × 0.46"),
            ("3", "Selladora continua (R3)", "Bajo la Mesa 2*", "Sobremesa"), ("5", "Etiquetadora térmica (R5)", "Bajo la Mesa 2*", "Sobremesa"),
            ("6", "Máquina de chocolate caliente (R6)", "Bajo la Mesa 2*", "Sobremesa"),
            ("—", "Mesa 1 (acero inox., granito)", "Pared 1", "0.90 × 0.50 · h 0.90"), ("—", "Mesa 2 (acero inox., granito)", "Pared 2", "2.00 × 0.50 · h 0.90"),
            ("—", "Lavadero, grifo cuello de ganso", "Esquina 1–2", "0.50 × 0.50"), ("—", "Gabinetes de madera sin puertas", "Pared 2, al techo", "2.50 × 0.30 · h 2.10–2.50")]
    for r in ROWS:
        for (dx, _), t in zip(cols, r): fig.text(lx + dx, y, t, fontsize=7.6)
        y -= 0.026
    fig.text(lx, y - 0.005, "* Se guardan en la parte inferior de la Mesa 2 y se colocan sobre las mesas cuando se usan.\n"
             "Mobiliario, paredes, drenaje, electricidad y climatización: a cargo del MINDEL. NUYAAK suministra e instala los 8 equipos.", fontsize=7.2, color="#444", va="top", linespacing=1.4)
    y -= 0.08
    fig.text(lx, y, "FLUJO EN EL CUARTO (Figura de flujo del Módulo 2)", fontsize=10, fontweight="bold", va="top"); y -= 0.03
    for t in ["1. Almacenamiento en frío (7) → 2. Derretido y refinado (2, 4) → 3. Liofilizado (8)", "→ 4. Grageado (1, Mesa 1, frente al vidrio) → 5. Sellado y etiquetado (3, 5)",
              "→ 6. Exhibición, degustación y bebidas (6, 7).", "El operador trabaja en el pasillo de 0.90 m; el público observa desde las Paredes 1 y 4."]:
        fig.text(lx, y, t, fontsize=8); y -= 0.025
else:
    # tomacorrientes: (circuito, x, y, muro, tipo, dedicado, equipos)
    OUTL = [("C1", W, 1.80, "R", "110", True), ("C2", W, 1.10, "R", "110", False), ("C3", W, 2.25, "R", "110", False),
            ("C4", W, 1.45, "R", "110", False), ("C5", 0.25, 0.30, "F", "110", False)]
    for c, x, y, wall, typ, ded in OUTL:
        cx_, cy_ = (x - 0.10, y) if wall == "R" else (x, y)
        if wall == "F": ax.add_patch(Rectangle((cx_ - 0.07, cy_ - 0.07), 0.14, 0.14, facecolor="#FDEBD0", edgecolor="#333", lw=1, zorder=12))
        if ded: ax.add_patch(Circle((cx_, cy_), 0.068, facecolor="none", edgecolor=CDED, lw=2, zorder=12))
        ax.add_patch(Circle((cx_, cy_), 0.05, facecolor=C110, edgecolor="#222", lw=1, zorder=13))
        for dx in (-0.015, 0.015): ax.add_line(Line2D([cx_ + dx, cx_ + dx], [cy_ - 0.02, cy_ + 0.02], color="#222", lw=1, zorder=14))
        ox, oy = (-0.22, 0) if wall == "R" else (0.20, 0)
        ax.text(cx_ + ox, cy_ + oy, c, fontsize=8, fontweight="bold", ha="center", va="center", zorder=15, bbox=dict(boxstyle="round,pad=0.12", fc="white", ec="#888", lw=0.5))
    # tablero propuesto fuera del cuarto
    ax.add_patch(Rectangle((1.00, H + TC + 0.42), 0.30, 0.08, color="#1B2631", zorder=12))
    ax.text(1.15, H + TC + 0.66, "TD propuesto (fuera del cuarto;\nlo define el MINDEL)", fontsize=6.5, ha="center", va="center")
    # verificación 0.60 m al lavadero
    def rd(px, py, r):
        x, y, w, d = r; return math.hypot(max(x - px, 0, px - x - w), max(y - py, 0, py - y - d))
    md = min(rd(x - (0.10 if wall == "R" else 0), y, LAV) for _, x, y, wall, *_ in OUTL); assert md >= 0.595, md
    y = 0.955
    fig.text(lx, y, "CUADRO DE CIRCUITOS", fontsize=11, fontweight="bold", va="top"); y -= 0.035
    cols = [(0, "Circ."), (0.035, "Equipos (renglón)"), (0.20, "Voltaje"), (0.245, "Potencia"), (0.33, "Tipo / montaje")]
    for dx, t in cols: fig.text(lx + dx, y, t, fontsize=8.2, fontweight="bold")
    fig.add_artist(Line2D([lx, lx + 0.415], [y - 0.006, y - 0.006], color="#333", lw=0.8, transform=fig.transFigure)); y -= 0.03
    ROWS = [("C1", "Liofilizadora (R8)", "110 V", "Según placa", "Dedicado · Pared 2, h 1.10"),
            ("C2", "Melanger (R4) y derretidora (R2)", "110 V", "Placa + 500 W", "Doble · Pared 2, h 1.10"),
            ("C3", "Cámara de frío / vitrina (R7)", "110 V", "Según placa", "Simple · Pared 2, h 1.10"),
            ("C4", "Selladora (R3), etiquetadora (R5), chocolate caliente (R6)", "110 V", "600 W + placa", "Doble · Pared 2, h 1.10"),
            ("C5", "Grageadora (R1)", "110 V", "180 W", "Caja de piso, Mesa 1")]
    for r in ROWS:
        txt = r[1] if len(r[1]) < 34 else r[1][:r[1].rfind(",", 0, 34) + 1] + "\n" + r[1][r[1].rfind(",", 0, 34) + 2:]
        fig.text(lx, y, r[0], fontsize=8, fontweight="bold", va="top"); fig.text(lx + 0.035, y, txt, fontsize=7.4, va="top", linespacing=1.25)
        for (dx, _), t in zip(cols[2:], r[2:]): fig.text(lx + dx, y, t, fontsize=7.4, va="top", color=CDED if t.startswith("Dedicado") else "#222")
        y -= 0.045
    y -= 0.01
    fig.text(lx, y, "SIMBOLOGÍA", fontsize=10, fontweight="bold", va="top"); y -= 0.035
    def sym(yy, draw, txt):
        a2 = fig.add_axes([lx, yy - 0.012, 0.024, 0.024]); a2.set_xlim(-1, 1); a2.set_ylim(-1, 1); a2.set_aspect("equal"); a2.axis("off"); draw(a2)
        fig.text(lx + 0.032, yy, txt, fontsize=8, va="center")
    def s110(a):
        a.add_patch(Circle((0, 0), 0.6, facecolor=C110, edgecolor="#222")); [a.add_line(Line2D([d, d], [-0.25, 0.25], color="#222", lw=1.2)) for d in (-0.18, 0.18)]
    sym(y, s110, "Tomacorriente 110 V con tierra"); y -= 0.03
    sym(y, lambda a: (a.add_patch(Circle((0, 0), 0.85, facecolor="none", edgecolor=CDED, lw=2)), s110(a)), "Circuito dedicado 110 V"); y -= 0.03
    sym(y, lambda a: (a.add_patch(Rectangle((-0.8, -0.8), 1.6, 1.6, facecolor="#FDEBD0", edgecolor="#333")), s110(a)), "Tomacorriente en caja de piso con tapa"); y -= 0.03
    sym(y, lambda a: a.add_patch(Rectangle((-0.9, -0.35), 1.8, 0.7, color="#1B2631")), "Tablero de distribución (TD), propuesto"); y -= 0.03
    sym(y, lambda a: a.add_patch(Rectangle((-0.9, -0.5), 1.8, 1.0, facecolor=EQC, edgecolor="#5D4037")), "Equipo (número de renglón del Módulo 2)"); y -= 0.045
    fig.text(lx, y, "NOTAS", fontsize=10, fontweight="bold", va="top"); y -= 0.03
    for t in ["Adecuación eléctrica del cuarto (tablero, circuitos, cableado y tomacorrientes) a cargo del MINDEL;",
              "NUYAAK realiza la acomodación eléctrica sencilla: clavija de cada equipo al tomacorriente.",
              f"Tomacorrientes con polo a tierra; ninguno a menos de 0.60 m del lavadero (mínimo: {md:.2f} m).",
              "Paredes 1 y 4 son de vidrio: no admiten tomacorrientes; la grageadora usa caja de piso.",
              "C4: no usar a la vez la selladora y la máquina de chocolate caliente, o habilitar 20 A.",
              "Climatización del cuarto: punto eléctrico según el equipo que instale el MINDEL.",
              "Ubicaciones propuestas; se confirman en obra con el Administrador de Contrato."]:
        fig.text(lx, y, "• " + t, fontsize=7.6, va="top"); y -= 0.024
fig.savefig(OUT, dpi=200, facecolor="white"); print("OK", OUT)
