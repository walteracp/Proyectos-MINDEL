// "02DIC26 MINDEL Propuesta de Distribucion" – complemento de la Propuesta SEI-18/2026-MINDEL (NUYAAK)
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, Header, Footer,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType, PageNumber, PageOrientation,
  LevelFormat, VerticalAlign, TabStopType, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom,
  HorizontalPositionAlign, VerticalPositionAlign, TextWrappingType, CommentRangeStart, CommentRangeEnd, CommentReference, PageBreak,
} = require("docx");

const IMG = path.join(__dirname, "img");
const SZ = JSON.parse(fs.readFileSync(path.join(IMG, "sizes.json")));
const STATS = JSON.parse(fs.readFileSync(path.join(__dirname, "plano_distribucion_m1_stats.json")));
const PROC = "SEI-18/2026-MINDEL";
const TITULO = "SUMINISTRO E INSTALACIÓN DE MÓDULO POSTCOSECHA Y DE TRANSFORMACIÓN DE CHOCOLATE Y UN SUMINISTRO E INSTALACIÓN DE MÓDULO TRANSFORMACIÓN DE CHOCOLATE PARA DESARROLLO Y PROMOCIÓN INSTITUCIONAL";
const FONT = "Calibri", BLUE = "2F5597", LIGHT = "DCE6F2", GREY = "F2F2F2", CHOC = "6B3E22", ZA = "F3E6D3", ZB = "EFE3EE";
const PW = 12240, PH = 15840, M = 1200, CW = PW - 2 * M, CWL = PH - 2 * M;
const f2 = (v) => v.toFixed(2);

// ---------- helpers ----------
function runs(text, base = {}) {
  const out = []; const re = /(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g; let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), ...base, bold: true }));
    else out.push(new TextRun({ text: "[" + t.slice(2, -2) + "]", ...base, bold: true, highlight: "yellow" }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o.run || {}), alignment: o.align ?? AlignmentType.JUSTIFIED, spacing: { after: o.after ?? 120, before: o.before ?? 0, line: 276 }, keepNext: o.keepNext, indent: o.indent });
const B = (t, lvl = 0) => new Paragraph({ children: runs(t), numbering: { reference: "bul", level: lvl }, spacing: { after: 50, line: 264 } });
const N = (t, ref) => new Paragraph({ children: runs(t), numbering: { reference: ref, level: 0 }, spacing: { after: 60, line: 264 } });
const H1 = (t, pb = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)], pageBreakBefore: pb });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const sp = (a = 120) => new Paragraph({ children: [], spacing: { after: a } });
const bd = { style: BorderStyle.SINGLE, size: 4, color: "A6A6A6" };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
function cell(c, w, o = {}) {
  const kids = (Array.isArray(c) ? c : [c]).map((x) => typeof x === "string" ? new Paragraph({ children: runs(x, { size: o.size ?? 19, bold: o.bold, color: o.color }), alignment: o.align ?? AlignmentType.LEFT, spacing: { after: 30, line: 245 } }) : x);
  return new TableCell({ children: kids, width: { size: w, type: WidthType.DXA }, borders, columnSpan: o.span,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: o.v ?? VerticalAlign.CENTER });
}
function table(widths, rows, o = {}) {
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({ tableHeader: o.header && i === 0, cantSplit: true, children: r.map((c, j) => {
      if (c instanceof TableCell) return c;
      const isO = c && typeof c === "object" && !Array.isArray(c) && c.c !== undefined; const co = isO ? c.o || {} : {};
      const w = co.span ? widths.slice(j, j + co.span).reduce((a, b) => a + b, 0) : widths[j];
      return cell(isO ? c.c : c, w, { ...(o.header && i === 0 ? { fill: o.hfill ?? BLUE, bold: true, color: "FFFFFF", size: 19 } : {}), size: o.size, ...co });
    }) })) });
}
const imgBuf = (k) => fs.readFileSync(path.join(IMG, k + (k === "logo_header" || k === "watermark" ? ".png" : ".jpg")));
function pic(k, maxW, maxH) {
  const [w, h] = SZ[k]; const s = Math.min(maxW / w, maxH / h);
  return new ImageRun({ type: k === "logo_header" || k === "watermark" ? "png" : "jpg", data: imgBuf(k), transformation: { width: Math.round(w * s), height: Math.round(h * s) }, altText: { title: k, description: k, name: k } });
}
const FIGS = [];
function fig(k, num, desc, maxW, maxH) {
  FIGS.push([num, desc]);
  return [
    new Paragraph({ children: [pic(k, maxW, maxH)], alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 80, after: 60 } }),
    new Paragraph({ children: [new TextRun({ text: `Figura ${num}. `, bold: true, size: 19 }), new TextRun({ text: desc, italics: true, size: 19 })], alignment: AlignmentType.CENTER, spacing: { after: 160 } }),
  ];
}
// comentarios (puntos por confirmar)
const COMMENTS = []; let cid = 0;
const SCOPE_ID = cid++;
COMMENTS.push({ id: SCOPE_ID, author: "Claude (revisión NUYAAK)", initials: "CL", date: new Date("2026-12-02T09:00:00Z"), children: [new Paragraph({ children: [new TextRun("Confirmar el alcance con el MINDEL: las Especificaciones Técnicas piden al proveedor la verificación y acomodación del requerimiento de energía según cada equipo, y la propuesta técnica (sección 5 y precios) lo incluye. Este párrafo deja al MINDEL la adecuación del inmueble (acometidas, circuitos, red de agua) y a NUYAAK la verificación, acomodación e instalación de los equipos. Ajustar si el MINDEL indica otra división.")] })] });
function pend(text, comment) { // párrafo con texto pendiente resaltado + comentario de Word
  const id = cid++;
  COMMENTS.push({ id, author: "Claude (revisión NUYAAK)", initials: "CL", date: new Date("2026-12-02T09:00:00Z"), children: [new Paragraph({ children: [new TextRun(comment)] })] });
  return new Paragraph({ children: [new CommentRangeStart(id), new TextRun({ text: text, bold: true, highlight: "yellow" }), new CommentRangeEnd(id), new TextRun({ children: [new CommentReference(id)] })], spacing: { after: 120, line: 276 }, alignment: AlignmentType.JUSTIFIED });
}
function pendRun(text, comment) { // segmento resaltado con comentario dentro de una celda o párrafo
  const id = cid++;
  COMMENTS.push({ id, author: "Claude (revisión NUYAAK)", initials: "CL", date: new Date("2026-12-02T09:00:00Z"), children: [new Paragraph({ children: [new TextRun(comment)] })] });
  return [new CommentRangeStart(id), new TextRun({ text, bold: true, highlight: "yellow", size: 19 }), new CommentRangeEnd(id), new TextRun({ children: [new CommentReference(id)], size: 19 })];
}
const pcell = (text, comment, w) => cell(new Paragraph({ children: pendRun(text, comment), spacing: { after: 30 } }), w);

function header(cw) {
  return new Header({ children: [new Paragraph({
    children: [
      new ImageRun({ type: "png", data: imgBuf("watermark"), transformation: { width: 400, height: Math.round(400 * SZ.watermark[1] / SZ.watermark[0]) },
        floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, align: HorizontalPositionAlign.CENTER }, verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, align: VerticalPositionAlign.CENTER }, behindDocument: true, wrap: { type: TextWrappingType.NONE } },
        altText: { title: "Marca de agua", description: "NUYAAK", name: "wm" } }),
      pic("logo_header", 125, 40),
      new TextRun({ text: "\tPropuesta de Distribución · " + PROC, size: 17, color: "595959" }),
    ], tabStops: [{ type: TabStopType.RIGHT, position: cw }], border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLUE, space: 4 } } })] });
}
function footer(cw) {
  return new Footer({ children: [new Paragraph({ children: [
    new TextRun({ text: "PROPUESTA DE DISTRIBUCIÓN – NUYAAK, S.A.S. DE C.V. · Complemento de la Propuesta Técnica y Económica " + PROC, size: 15, color: "595959" }),
    new TextRun({ children: ["\t", PageNumber.CURRENT], size: 17, color: "595959" }),
  ], tabStops: [{ type: TabStopType.RIGHT, position: cw }], border: { top: { style: BorderStyle.SINGLE, size: 4, color: "A6A6A6", space: 4 } } })] });
}

// =====================================================================
const S1 = [];
// ---------- Portada / encabezado ----------
S1.push(
  new Paragraph({ children: [new TextRun({ text: "PROPUESTA DE DISTRIBUCIÓN DE ESPACIOS", bold: true, size: 36, color: BLUE })], alignment: AlignmentType.CENTER, spacing: { before: 200, after: 60 } }),
  new Paragraph({ children: [new TextRun({ text: "Y FLUJO DE PROCESO DE LOS MÓDULOS", bold: true, size: 30, color: BLUE })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
  P(`Complemento de la Propuesta Técnica y Económica de **NUYAAK, S.A.S. DE C.V.** para la Subasta Inversa **No. ${PROC}**:`, { align: AlignmentType.CENTER }),
  P(`“${TITULO}”`, { align: AlignmentType.CENTER, run: { bold: true, color: CHOC } }),
  P("San Salvador, 2 de diciembre de 2026", { align: AlignmentType.CENTER, after: 240 }),
  table([3000, 6840], [
    ["Contenido", "Alcance"],
    ["Módulo 1 – Meanguera, Morazán Norte", "Distribución completa: características del inmueble, flujo de proceso adaptado, plano de distribución, flujograma operativo, espacios, pasillos e instalaciones requeridas."],
    ["Módulo 2 – Edificio MINDEL, San Salvador", "Cuarto de exhibición (showroom) de 3.5 m²: espacio asignado, vistas 3D y plano con cotas, ubicación de los equipos, cadena de operación y adecuaciones a cargo del MINDEL."],
  ], { header: true }),
);

// ---------- 1. Introducción ----------
S1.push(
  H1("1. INTRODUCCIÓN Y OBJETIVO", false),
  P("Este documento complementa la Propuesta Técnica y Económica de NUYAAK y describe **cómo se ubicarán los equipos ofertados dentro de cada módulo** y **cómo circulará el producto** desde la recepción de la materia prima hasta el despacho. Su objetivo es demostrar que los equipos de la convocatoria caben, operan de forma segura y siguen un flujo ordenado dentro de los espacios disponibles."),
  P("La distribución del Módulo 1 se elaboró con base en: (a) las Especificaciones Técnicas de la convocatoria; (b) el plano del inmueble de Meanguera (Figura 1) y su modelo en 3D (Figura 2); (c) el flujo de proceso integrado de cacao a chocolate de las mancomunidades (Figura 3), adaptado a los equipos del módulo (Figura 4); y (d) las dimensiones aproximadas de los equipos ofertados."),
  H2("1.1 Criterios de distribución"),
  B("**Flujo unidireccional:** la materia prima entra por la puerta P1 y el producto terminado sale por la puerta P3, sin cruzar el área de materia prima."),
  B("**Separación de operaciones:** el muro interior divide la nave en una **Zona A** (recepción, fundido, prensado y cocoa en polvo, operaciones que generan polvo) y una **Zona B** (chocolate y manteca, empaque, frío y despacho), lo que reduce la contaminación cruzada."),
  B("**Higiene en el acceso del personal:** la estación de lavado de manos se ubica junto a la entrada principal P2."),
  B("**Equipos en el perímetro y centro libre:** las mesas y equipos se apoyan en los muros, dejando un área central de trabajo y pasillos de 0.83 a 1.30 m entre equipos fijos; el paso entre zonas, junto al extremo del muro interior, tiene 1.50 m."),
  B("**Puertas despejadas:** ningún equipo fijo ocupa el barrido de las puertas P1, P2 y P3."),
  B("**Ergonomía:** mesas estándar de 0.90 m para trabajo de pie; las mesas bajas de 0.30 m sirven de base a las prensas de aceite y al molino refinador, de modo que la tolva o el tambor queden a una altura de carga cómoda."),
  B("**Ventanas altas:** las ventanas (antepecho de 2.10 a 2.25 m) dejan libres los muros por debajo para estantes, mesas y equipos."),
  B("**Energía:** los equipos de mayor consumo quedan cerca de los muros para facilitar circuitos dedicados."),
);

// ---------- 2. Módulo 1 ----------
S1.push(
  H1("2. MÓDULO 1: MEANGUERA, MORAZÁN NORTE"),
  H2("2.1 Características del inmueble"),
  P("El Módulo 1 se instalará en una nave de una sola planta con un **área de procesamiento interior de 7.00 × 4.00 m (28.00 m²)**, dimensiones exteriores de 7.40 × 4.40 m, muros de 0.20 m, altura de 3.00 m al alero y 3.40 m a la cumbrera, y cubierta de lámina a dos aguas (Figura 1). Un muro interior de 3.00 m de alto y 2.50 m de largo, que parte de la Pared 3, divide parcialmente la nave (Figura 2)."),
  table([1100, 1300, 2300, 5140], [
    ["Id", "Muro", "Medida (ancho × alto, m)", "Uso / antepecho"],
    ["P1", "Pared 4", "1.20 × 2.10", "Ingreso de materia prima (Zona A)"],
    ["P2", "Pared 1", "1.20 × 2.10", "Entrada principal del personal / emergencia (Zona A)"],
    ["P3", "Pared 2", "1.20 × 2.10", "Salida de productos (Zona B)"],
    ["V1", "Pared 4", "1.85 × 0.80", "Ventana alta, antepecho 2.10 m"],
    ["V2", "Pared 2", "1.75 × 0.75", "Ventana alta, antepecho 2.20 m"],
    ["V3 / V4", "Pared 3", "1.50 / 1.65 × 0.60", "Ventanas altas, antepecho 2.25 m"],
    ["V5 / V6", "Pared 1", "1.65 / 1.50 × 0.60", "Ventanas altas, antepecho 2.25 m"],
  ], { header: true }),
  P("Fuente: plano del inmueble (Figura 1). Todas las medidas son estimadas y se confirmarán en obra.", { run: { size: 18, italics: true }, before: 60 }),
  ...fig("plano_inmueble", 1, "Plano del inmueble del Módulo 1 (Meanguera): paredes desplegadas, puertas P1–P3, ventanas V1–V6, muro interior, melanger y cotas en metros. Medidas estimadas, a confirmar en obra.", 640, 540),
  ...fig("vista3d", 2, "Vista superior en 3D del inmueble del Módulo 1 con corte horizontal a 1.30 m: distribución interior, puertas y muro interior.", 520, 300),
  H2("2.2 Áreas del módulo"),
  P("La división del muro interior genera dos zonas de igual superficie, comunicadas por un paso de 1.50 m junto a la Pared 1. Las superficies ocupadas corresponden a las huellas aproximadas de los equipos y mesas del plano de distribución (Figura 5)."),
  table([3000, 1700, 1700, 1720, 1720], [
    ["Concepto", "Zona A", "Zona B", "Total módulo", "Observación"],
    ["Superficie interior (m²)", f2(STATS.area_A), f2(STATS.area_B), "28.00", "Incluye muro interior y paso"],
    ["Ocupada por equipos y mesas (m²)", f2(STATS.ocup_A), f2(STATS.ocup_B), f2(STATS.ocup_A + STATS.ocup_B), `${Math.round(100 * (STATS.ocup_A + STATS.ocup_B) / 28)}% del interior`],
    ["Libre para trabajo y circulación (m²)", f2(STATS.libre_A), f2(STATS.libre_B), f2(STATS.libre_A + STATS.libre_B), "Pasillos de 0.83 a 1.30 m"],
  ], { header: true }),
);

// ---------- 2.3 Flujo ----------
const MAP = [
  ["1", "Recepción", "Aplica", "Paso 1: recepción del licor de cacao por P1, pesaje y registro."],
  ["2", "Almacenamiento", "Aplica", "Paso 2: estante de materia prima en la Zona A."],
  ["3", "Selección", "Adaptado", "Paso 3: inspección del lote de licor de cacao (no selección de grano)."],
  ["4", "Tueste", "No aplica", "El módulo no incluye tostador; la materia prima llega como licor de cacao."],
  ["5", "Enfriamiento", "Adaptado", "Paso 9: enfriamiento del chocolate moldeado (no del grano tostado)."],
  ["6", "Triturado", "Adaptado", "Paso 13: la trituración y molienda se aplican a la torta de cacao."],
  ["7", "Descascarillado", "No aplica", "El módulo no incluye descascarilladora."],
  ["8", "Separación", "Adaptado", "Paso 10: separación de manteca y torta de cacao por prensado."],
  ["9", "NIBs de cacao", "No aplica", "No se producen nibs en el módulo; se parte del licor de cacao."],
  ["10", "Molienda", "Aplica", "Pasos 5 y 13: refinado del licor en el melanger y molienda de la torta."],
  ["11", "Refinado", "Aplica", "Paso 5: molino refinador de 15 a 18 micras."],
  ["12", "Mezclado", "Aplica", "Pasos 6 y 15: mezcla del chocolate y formulación de la cocoa."],
  ["13", "Templado", "Aplica", "Pasos 7 y 11: atemperadora de chocolate y de manteca."],
  ["14", "Moldeo", "Aplica", "Pasos 8 y 12: moldeo sobre mesa de granito con moldes de policarbonato."],
];
const mapColor = { "Aplica": "E2EFDA", "Adaptado": "FFF2CC", "No aplica": "F2F2F2" };
S1.push(
  H2("2.3 Flujo de proceso adaptado al Módulo 1"),
  P("El punto de partida es el **flujo de proceso integrado para las mancomunidades** (Figura 3), que describe el procesamiento completo de cacao a chocolate en 14 etapas. Los equipos de la convocatoria para el Módulo 1 no incluyen tostador, trituradora de grano ni descascarilladora, y sí incluyen prensas, molinos pulverizadores, zaranda, mezcladora y dosificadora. Por ello, el flujo se adaptó así:"),
  ...fig("flujo_integrado", 3, "Flujo de proceso integrado para las mancomunidades: procesamiento de cacao a chocolate en 14 etapas (referencia).", 600, 380),
  table([700, 1900, 1400, 5840], [
    ["N°", "Etapa del flujo integrado", "En el Módulo 1", "Correspondencia en el flujo adaptado (Figura 4)"],
    ...MAP.map(([n, e, s, d]) => [{ c: n, o: { align: AlignmentType.CENTER } }, e, { c: `**${s}**`, o: { fill: mapColor[s], align: AlignmentType.CENTER } }, d]),
  ], { header: true, size: 18 }),
  P("Se añadieron las etapas propias de los equipos del módulo: **fundido** (4), **prensado** (10), **templado y moldeo de manteca** (11 y 12), **tamizado** (14), **dosificado** (16), **envasado y sellado** (17), **etiquetado** (18) y **almacenamiento y despacho** (19). El resultado es un tronco común y tres líneas de producto (Figura 4):", { before: 120 }),
  B("**Tronco común (pasos 1–4):** recepción, almacenamiento, selección y fundido del licor de cacao."),
  B("**Línea A – Chocolate (pasos 5–9):** refinado, mezclado, templado, moldeo y enfriamiento."),
  B("**Línea B – Manteca de cacao (pasos 10–12):** prensado, templado y moldeo de manteca."),
  B("**Línea C – Cocoa en polvo (pasos 13–16):** molienda de la torta, tamizado, mezclado (Tradicional, Mocca y Chai) y dosificado."),
  B("**Empaque y despacho (pasos 17–19):** envasado y sellado, etiquetado, almacenamiento y despacho por P3, comunes a las tres líneas."),
);

// ---------- Sección horizontal: flujo adaptado ----------
const S2 = [...fig("flujo_m1", 4, "Flujo de proceso del Módulo 1 adaptado a los equipos de la convocatoria SEI-18/2026-MINDEL: tronco común y líneas de chocolate, manteca de cacao y cocoa en polvo.", 900, 610)];
// ---------- Sección horizontal: plano de distribución ----------
const S3 = [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("2.4 Plano de distribución propuesto")] }),
  ...fig("plano_distribucion_m1", 5, "Plano de distribución propuesto del Módulo 1 (Meanguera): Zona A y Zona B, equipos numerados con su renglón, puertas, ventanas y cotas en metros.", 900, 590)];

// ---------- 2.5 en adelante (vertical) ----------
const EQ = [
  ["1", "Báscula de plataforma 200 kg (móvil)", "R4", "A", "Junto a P1, recepción y pesaje", "0.45 × 0.55"],
  ["2", "Estante de 5 niveles – materia prima", "R2", "A", "Pared 4, bajo la ventana V1", "0.40 × 1.20"],
  ["3", "Mesa estándar con 2 derretidoras", "R13 · R7", "A", "Pared 4, esquina con Pared 3", "0.685 × 1.22"],
  ["4", "Mesa baja con 2 prensas de aceite", "R12 · R18", "A", "Pared 3", "1.22 × 0.685"],
  ["5", "Mesa estándar con 2 molinos pulverizadores", "R13 · R17", "A", "Pared 3, junto al muro interior", "1.22 × 0.685"],
  ["6", "Zaranda vibratoria", "R19", "A", "Muro interior (lado Zona A)", "0.50 × 0.50"],
  ["7", "Mezcladora de polvos", "R14", "A", "Muro interior (lado Zona A)", "0.60 × 0.85"],
  ["8", "Estación de lavado de manos con pedal", "R10", "A", "Pared 1, junto a P2", "0.45 × 0.40"],
  ["9", "Dosificadora automática", "R8", "B", "Pared 3, junto al muro interior", "0.60 × 0.48"],
  ["10", "Cámara de refrigeración 764 L", "R5", "B", "Muro interior (lado Zona B)", "0.76 × 1.95"],
  ["11", "Mesa de empaque: selladora, envasadora al vacío y etiquetadora", "R13 · R20 · R9 · R11", "B", "Pared 3", "1.22 × 0.685"],
  ["12", "Estante de 5 niveles – producto terminado", "R2", "B", "Pared 2, junto a P3", "0.40 × 1.20"],
  ["13", "Mesa baja con molino refinador (melanger)", "R12 · R16", "B", "Centro de la Zona B, cerca de la posición del plano", "1.22 × 0.685"],
  ["14", "Mesa de granito", "R3", "B", "Pared 1, bajo la ventana V6", "1.22 × 0.685"],
  ["15", "Atemperadora de manteca", "R21", "B", "Pared 1, junto a la mesa de granito", "0.60 × 0.60"],
  ["16", "Clavijero 20 bandejas", "R1", "B", "Esquina Pared 1 y Pared 2", "0.72 × 0.52"],
  ["17", "Clavijero 20 bandejas (móvil)", "R1", "B", "Junto a la cámara, según la etapa", "0.52 × 0.72"],
  ["18", "Báscula de plataforma 200 kg (móvil)", "R4", "B", "Área de empaque", "0.45 × 0.55"],
  ["19", "Aire acondicionado 36,000 BTU (montaje alto)", "R6", "B", "Pared 1, sobre la atemperadora", "—"],
];
const S4 = [
  H2("2.5 Leyenda y ubicación de equipos"),
  P("Cada número corresponde a la Figura 5. Las huellas son aproximadas, según las fichas técnicas ofertadas, y se confirmarán con los equipos físicos. Los micrómetros (R15) y termómetros (R22) se usan sobre las mesas; los moldes y utensilios (R21) se guardan en estantes y clavijeros."),
  table([500, 3400, 1500, 600, 2540, 1300], [
    ["N°", "Equipo", "Renglón", "Zona", "Ubicación", "Huella (m)"],
    ...EQ.map((r) => [{ c: `**${r[0]}**`, o: { align: AlignmentType.CENTER } }, r[1], r[2], { c: r[3], o: { align: AlignmentType.CENTER, fill: r[3] === "A" ? ZA : ZB } }, r[4], { c: r[5], o: { align: AlignmentType.CENTER } }]),
  ], { header: true, size: 18 }),
  H2("2.6 Cadena de operación por zona"),
  H3("Zona A: recepción, fundido, prensado y cocoa en polvo"),
  N("**Recepción y pesaje (P1, equipo 1):** ingreso del licor de cacao, verificación del lote y registro de peso.", "ca"),
  N("**Almacenamiento de materia prima (equipo 2):** estiba en estante, separada del piso, con rotación PEPS.", "ca"),
  N("**Selección e inspección (equipo 3):** revisión visual y olfativa del lote sobre la mesa de trabajo.", "ca"),
  N("**Fundido (equipo 3):** derretido del licor en las dos derretidoras (hasta 12 kg por lote cada una).", "ca"),
  N("**Prensado (equipo 4):** separación de manteca y torta de cacao en las dos prensas de aceite.", "ca"),
  N("**Molienda y tamizado (equipos 5 y 6):** pulverizado de la torta (50–300 mesh) y tamizado en malla de 60 mesh.", "ca"),
  N("**Mezclado (equipo 7):** formulación de las variantes Tradicional, Mocca y Chai (lotes de 3 a 20 kg). La cocoa pasa a la Zona B por el paso entre zonas.", "ca"),
  H3("Zona B: chocolate y manteca, empaque, frío y despacho"),
  N("**Refinado y mezclado (equipo 13):** refinado del licor con sus ingredientes hasta 15–18 micras en el melanger.", "cb"),
  N("**Templado (equipo 15):** templado del chocolate y de la manteca en la atemperadora.", "cb"),
  N("**Moldeo (equipo 14):** vertido en moldes de policarbonato sobre la mesa de granito, con la mesa vibratoria de la atemperadora para eliminar burbujas.", "cb"),
  N("**Enfriamiento (equipos 16, 17 y 10):** bandejas en clavijeros y cámara de refrigeración en modo enfriador.", "cb"),
  N("**Dosificado (equipo 9):** llenado de la cocoa por peso (10–999 g).", "cb"),
  N("**Envasado, sellado y etiquetado (equipo 11):** envasado al vacío de la manteca, sellado continuo de bolsas y etiquetado con lote y fecha; verificación de peso (equipo 18).", "cb"),
  N("**Almacenamiento y despacho (equipo 12, P3):** estante de producto terminado junto a la salida; despacho sin cruzar la Zona A.", "cb"),
];

// Flujograma operativo
const FG = [
  ["1", "Recepción", "A · 1", "Pesaje, revisión del empaque y registro del lote.", "Peso y lote registrados; empaque íntegro, sin humedad ni olores extraños."],
  ["2", "Almacenamiento", "A · 2", "Estiba de licor de cacao en estante.", "Sobre estante, no en el piso; rotación PEPS; lugar seco y fresco."],
  ["3", "Selección", "A · 3", "Inspección del lote antes de procesar.", "Lotes no conformes separados y registrados."],
  ["4", "Fundido", "A · 3", "Derretido del licor en las derretidoras.", "Calor moderado y uniforme, sin quemar; temperatura verificada con termómetro (R22)."],
  ["5", "Refinado", "B · 13", "Refinado del licor con ingredientes en el melanger.", "Partícula de 15 a 18 micras, verificada con micrómetro (R15)."],
  ["6", "Mezclado", "B · 13", "Incorporación de azúcar e ingredientes por formulación.", "Ingredientes pesados por lote; masa homogénea."],
  ["7", "Templado", "B · 15", "Templado del chocolate en la atemperadora.", "Curva de referencia para chocolate oscuro: 45–50 °C → 27–28 °C → 31–32 °C; prueba de templado (brillo y quiebre)."],
  ["8", "Moldeo", "B · 14", "Vertido en moldes sobre mesa de granito; vibrado.", "Moldes limpios y secos; sin burbujas; peso por pieza."],
  ["9", "Enfriamiento", "B · 16 · 17 · 10", "Enfriado en bandejas y cámara (modo enfriador).", "Desmolde sin marcas; evitar condensación antes de empacar."],
  ["10", "Prensado", "A · 4", "Separación de manteca y torta de cacao.", "Temperatura del controlador (100–300 °C) fijada en la puesta en marcha; rendimiento por lote registrado."],
  ["11", "Templado de manteca", "B · 15", "Filtrado y templado de la manteca.", "Manteca limpia, sin partículas; temperatura controlada."],
  ["12", "Moldeo de manteca", "B · 14", "Moldeo y solidificación de la manteca.", "Moldes limpios; solidificación en frío; barras uniformes."],
  ["13", "Molienda", "A · 5", "Pulverizado de la torta de cacao.", "Carga máxima de 3 kg por ciclo; pausas para evitar calentamiento."],
  ["14", "Tamizado", "A · 6", "Tamizado del polvo en zaranda.", "Malla de 60 mesh; el retenido se reprocesa."],
  ["15", "Mezclado (cocoa)", "A · 7", "Formulación Tradicional, Mocca y Chai.", "Ingredientes pesados; mezcla homogénea (lotes de 3 a 20 kg)."],
  ["16", "Dosificado", "B · 9", "Llenado de bolsas o botes por peso.", "Peso programado con precisión de ±2 g; verificación con báscula."],
  ["17", "Envasado y sellado", "B · 11", "Envasado al vacío y sellado continuo.", "Sello firme y uniforme; código de lote impreso."],
  ["18", "Etiquetado", "B · 11", "Impresión y colocación de etiquetas.", "Producto, lote, fecha y peso legibles."],
  ["19", "Almacenamiento y despacho", "B · 12 · P3", "Estiba de producto terminado y salida por P3.", "Rotación PEPS; ambiente climatizado; sin cruce con la Zona A."],
];
const laneOf = (n) => (+n <= 4 ? "D9C2A7" : +n <= 9 ? "C9A48A" : +n <= 12 ? "EAD9A0" : +n <= 16 ? "E3CBB3" : "CFE2D0");
S4.push(
  H2("2.7 Flujograma operativo y puntos de control"),
  P("La tabla resume, para cada paso del flujo de la Figura 4, la zona y el equipo (número de la Figura 5), las actividades y los puntos de control para la inocuidad y la calidad. Las temperaturas de templado son de referencia y se ajustarán durante la puesta en marcha según la formulación de cada producto."),
  table([600, 1650, 1250, 2900, 3440], [
    ["N°", "Etapa", "Zona · equipo", "Actividades", "Puntos de control"],
    ...FG.map((r) => [{ c: `**${r[0]}**`, o: { align: AlignmentType.CENTER, fill: laneOf(r[0]) } }, { c: `**${r[1]}**`, o: { fill: laneOf(r[0]) } }, { c: r[2], o: { align: AlignmentType.CENTER } }, r[3], r[4]]),
  ], { header: true, size: 17 }),
  P("Colores: tronco común (1–4), línea de chocolate (5–9), línea de manteca (10–12), línea de cocoa en polvo (13–16) y empaque y despacho (17–19).", { run: { size: 17, italics: true }, before: 60 }),
);

// Espacios por área
const AREAS = [
  ["Recepción y almacenamiento de materia prima", "A", "1, 2", "0.73", "Junto a P1; libre el barrido de la puerta."],
  ["Fundido y prensado", "A", "3, 4", "1.68", "Esquina Pared 4 – Pared 3; frente de trabajo de 1.30 m."],
  ["Línea de cocoa en polvo", "A", "5, 6, 7", "1.60", "Junto al muro interior; salida hacia el paso entre zonas."],
  ["Lavado de manos", "A", "8", "0.18", "Junto a P2, ingreso del personal."],
  ["Refinado, templado y moldeo", "B", "13, 14, 15, 16, 17", "2.78", "Pasillos de 0.86 a 1.03 m alrededor del melanger."],
  ["Refrigeración", "B", "10", "1.48", "Frente libre de 1.05 m para abrir la cámara."],
  ["Empaque (dosificado, sellado, etiquetado)", "B", "9, 11, 18", "1.38", "Junto a la Pared 3, cerca de la cámara y la salida."],
  ["Producto terminado y despacho", "B", "12", "0.48", "Junto a P3."],
];
S4.push(
  H2("2.8 Espacios por área y circulación"),
  table([3200, 700, 1700, 1300, 2940], [
    ["Área", "Zona", "Equipos (Figura 5)", "Huella (m²)", "Circulación"],
    ...AREAS.map((r) => [r[0], { c: r[1], o: { align: AlignmentType.CENTER, fill: r[1] === "A" ? ZA : ZB } }, { c: r[2], o: { align: AlignmentType.CENTER } }, { c: r[3], o: { align: AlignmentType.CENTER } }, r[4]]),
  ], { header: true, size: 18 }),
  P("**Pasillos medidos en el plano:** paso entre zonas de 1.50 m (entre el extremo del muro interior y la Pared 1); 1.30 m entre las mesas de fundido y de molienda; 1.05 m frente a la cámara de refrigeración; 1.08 m entre el melanger y la mesa de empaque; y de 0.83 a 1.03 m en el área de refinado, templado y moldeo.", { before: 120 }),
);

// Instalaciones
S4.push(
  H2("2.9 Instalaciones requeridas por zona"),
  table([2000, 3920, 3920], [
    ["Instalación", "Zona A", "Zona B"],
    ["Eléctrica 110 V", "Derretidoras (2, 500 W c/u), mezcladora, báscula y zaranda (según placa); circuitos dedicados para los 2 molinos pulverizadores (4,000 W c/u) y las 2 prensas de aceite (1,500 W máx. c/u).", "Cámara de refrigeración 764 L (circuito dedicado), dosificadora (200 W), selladora (600 W), envasadora al vacío (400 W), etiquetadora y báscula."],
    ["Eléctrica 220 V", "—", "Circuitos dedicados para el molino refinador (0.5 HP), la atemperadora (230 V, 1 kW) y el aire acondicionado de 36,000 BTU."],
    ["Agua y drenaje", "Estación de lavado de manos con pedal junto a P2 (punto H1; la oferta incluye su instalación y conexión). Coladera de piso R1 recomendada.", "Drenaje de condensado del A/C al exterior (CD). Recomendados: fregadero para utensilios y moldes (H2) y coladera de piso (R2)."],
    ["Climatización", "Ventanas altas (el MINDEL instala ventanas tipo PVC y cielo falso para el A/C); el aire acondicionado de la Zona B llega por el paso entre zonas.", "Aire acondicionado de 36,000 BTU sobre la Pared 1: climatiza el área de procesamiento de 28 m², con prioridad en templado y moldeo (18 a 22 °C)."],
    ["Iluminación", "Ventanas altas V1, V3 y V5 más iluminación artificial existente.", "Ventanas altas V2, V4 y V6 más iluminación artificial existente."],
  ], { header: true, size: 18 }),
  H3("Puntos de energía, agua y desagüe requeridos en el inmueble"),
  new Paragraph({ children: [new CommentRangeStart(SCOPE_ID), ...runs("El Módulo 1 se instalará en un inmueble nuevo. La **adecuación del inmueble** (acometidas, tablero, circuitos, tomacorrientes, red de agua y desagües) **corresponde al MINDEL**; las Figuras 6 y 7 indican dónde deben quedar estos puntos según la ubicación de los equipos (Figura 5) y el flujo de proceso (Figura 4). NUYAAK verificará y acomodará el requerimiento de energía de cada equipo, e instalará y conectará los equipos ofertados, incluidos la estación de lavado de manos y el aire acondicionado."), new CommentRangeEnd(SCOPE_ID), new TextRun({ children: [new CommentReference(SCOPE_ID)] })], alignment: AlignmentType.JUSTIFIED, spacing: { before: 160, after: 120, line: 276 } }),
  B("**Energía (Figura 6):** 18 tomacorrientes en 13 circuitos. Circuitos dedicados para los 2 molinos pulverizadores (C1 y C2, 4,000 W c/u a 110 V, ~36 A por equipo), las 2 prensas de aceite (C3 y C4, 110 V), la cámara de refrigeración (C8), el aire acondicionado (C9, 220 V con desconectador), el molino refinador (C10, 220 V, en caja de piso para evitar cables sueltos) y la atemperadora (C11, 220 V). Alturas: 1.10 m sobre mesas, 0.60 m en las prensas y 0.40 m para equipos de piso."),
  B("**Aire acondicionado:** además del circuito C9, el MINDEL debe prever el pase de muro para la tubería de refrigerante, la base para la unidad exterior (UC) en la Pared 1 y el drenaje del condensado al exterior (CD)."),
  B("**Agua y desagüe (Figura 7):** el proceso de las líneas A, B y C es en seco; ningún equipo requiere conexión de agua. El agua se necesita para la higiene del personal (H1, lavamanos con pedal junto a P2) y, como recomendación, para el lavado de moldes y utensilios (H2, fregadero contra la Pared 2) y la limpieza de pisos (coladeras R1 y R2)."),
  B("**Separación y ubicaciones:** ningún punto de agua queda a menos de 0.60 m de un tomacorriente (mínimo: 0.64 m), y el lavado se mantiene lejos de fundido, templado y moldeo. Acometidas (AE, AP), tablero (TD) y cajas de registro (CR) son ubicaciones propuestas."),
);
const S4b = [new Paragraph({ children: [new TextRun({ text: "Planos de puntos requeridos para la adecuación del inmueble", bold: true, size: 22, color: BLUE })], keepNext: true, spacing: { after: 60 } }),
  ...fig("plano_electrico_m1", 6, "Plano de tomacorrientes y circuitos del Módulo 1: ubicación y altura de cada tomacorriente, circuitos dedicados, tablero y acometida propuestos, y requerimientos del aire acondicionado.", 900, 560),
  new Paragraph({ children: [new PageBreak()] }),
  ...fig("plano_hidraulico_m1", 7, "Plano de puntos de agua y desagüe del Módulo 1: lavamanos (requerido), fregadero y coladeras (recomendados), drenaje de condensado del A/C, acometida y cajas de registro propuestas.", 900, 560)];
const S4c = [
  H2("2.10 Recomendaciones de operación"),
  B("Producir **por campañas o lotes** (chocolate, manteca o cocoa), con limpieza entre líneas para evitar la contaminación cruzada por polvo de cacao."),
  B("Mantener cerrada la circulación de materia prima por P1 y de producto terminado por P3; el personal entra por P2 y se lava las manos al ingresar."),
  B("Mantener libres de objetos los barridos de puertas y el paso entre zonas."),
  B("Registrar temperaturas, pesos y lotes en cada punto de control del flujograma (sección 2.7)."),
  B("La ubicación final de cada equipo se confirmará con el Administrador de Contrato al inicio de la instalación."),
];

// ---------- 3. Módulo 2 (cuarto de exhibición) ----------
const M2EQ = [
  ["1", "Grageadora 2–5 kg", "R1 (M2)", "Sobremesa, tambor de 300 mm", "Mesa 1, Pared 1 (vidrio)"],
  ["2", "Derretidora 10–12 kg", "R2 (M2)", "Sobremesa, 0.47 × 0.36 m", "Mesa 2, Pared 2"],
  ["4", "Refinadora (melanger) ABI 10, rodillos de granito", "R4 (M2)", "Sobremesa", "Mesa 2, Pared 2"],
  ["7", "Cámara de frío 7 pies³ (vitrina)", "R7 (M2)", "Vitrina refrigerada", "Mesa 2, extremo junto a la puerta P1"],
  ["3", "Selladora continua de bandas", "R3 (M2)", "Sobremesa", "Parte inferior de la Mesa 2 (se guarda cuando no está en uso)"],
  ["5", "Etiquetadora térmica", "R5 (M2)", "Sobremesa", "Parte inferior de la Mesa 2 (se guarda cuando no está en uso)"],
  ["6", "Máquina de chocolate caliente 10 L", "R6 (M2)", "Sobremesa", "Parte inferior de la Mesa 2 (se guarda cuando no está en uso)"],
  ["8", "Liofilizadora 2.7–4.5 kg", "R8 (M2)", "0.44 × 0.55 × 0.68 m", "Mesa 2, Pared 2; circuito 110 V dedicado"],
];
const S5 = [
  H1("3. MÓDULO 2: EDIFICIO MINDEL, SAN SALVADOR"),
  P("El Módulo 2 es un **cuarto de exhibición (showroom) de chocolate** en el segundo nivel del edificio del MINDEL (10a. Avenida Sur y Calle México, Barrio San Jacinto, San Salvador Centro). Dos de sus paredes son de vidrio tipo mostrador, de modo que el público observa el proceso sin ingresar al espacio cerrado y climatizado (Figuras 8 a 14). Todas las medidas son estimadas y se confirmarán en terreno antes de la instalación."),
  H2("3.1 Espacio asignado"),
  table([3600, 6240], [
    ["Dato", "Información"],
    ["Ubicación dentro del edificio", "Segundo nivel del edificio del MINDEL."],
    ["Dimensiones", "Interior 1.40 × 2.50 m; exterior 1.65 × 2.75 m; altura estimada 2.50 m."],
    ["Área disponible", "3.5 m²."],
    ["Paredes", "Paredes 1 y 4: vidrio tipo mostrador (0.10 m) con marcos de acero rojo. Paredes 2 y 3: concreto (0.15 m)."],
    ["Puerta", "P1 de 0.90 × 2.10 m en la Pared 3; abre hacia afuera. Sin ventanas: la iluminación y la vista al público entran por las paredes de vidrio."],
    ["Tomacorrientes y tablero", "A cargo del MINDEL: tablero específico para el espacio y distribución de 110 V y 220 V, instalados antes de la llegada de los equipos. La liofilizadora requiere circuito 110 V dedicado."],
    ["Agua y drenaje", "Lavadero de 0.50 × 0.50 m con grifo cuello de ganso en la esquina de las Paredes 1 y 2. El suministro de agua fría y caliente y el drenaje corresponden al MINDEL."],
    [cell("Mobiliario", 3600), new TableCell({ children: [new Paragraph({ children: [...runs("Mesa 1 (Pared 1): 0.90 × 0.50 m. Mesa 2 (Pared 2): 2.00 × 0.50 m. Ambas de acero inoxidable con cubierta de granito, altura 0.90 m. Gabinetes de madera sin puertas en la Pared 2: 2.50 × 0.30 m, de 2.10 a 2.50 m de altura, pegados al techo, en 2 niveles de 0.20 m con 6 módulos. ", { size: 18 }), ...runs("El mobiliario lo aporta el MINDEL.", { size: 18 })], spacing: { after: 30 } })], width: { size: 6240, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 100, right: 100 } })],
    ["Adecuaciones a cargo del MINDEL", "Paredes, mobiliario (mesas, lavadero y gabinetes), drenaje, distribución eléctrica y climatización con aire acondicionado. NUYAAK suministra e instala únicamente los equipos indicados en la convocatoria oficial."],
    ["Atención al público", "A través de las paredes de vidrio (Paredes 1 y 4); el público no ingresa al cuarto. Pasillo interior de 0.90 m frente a las mesas para el operador."],
  ], { header: true }),
  H2("3.2 Vistas y plano del cuarto de exhibición"),
  ...fig("m2_fig1_planta3d", 8, "Vista superior en 3D del Módulo 2 con corte horizontal a 1.30 m: mesas de acero inoxidable con cubierta de granito, lavadero, equipos y puerta P1.", 560, 400),
  ...fig("m2_fig2_corte_suroeste", 9, "Corte en 3D sin techo del Módulo 2, vista desde las Paredes 4 (vidrio) y 3 (puerta P1): pasillo de 0.90 m, Mesa 2 con equipos y gabinetes de madera.", 560, 400),
  ...fig("m2_fig3_corte_noroeste", 10, "Corte en 3D sin techo del Módulo 2, vista desde las Paredes 1 y 4 (vidrio tipo mostrador), como la ve el público: Mesa 1 con grageadora, lavadero en la esquina, Mesa 2 con equipos y gabinetes.", 560, 400),
  ...fig("m2_fig4_vista_interior", 11, "Vista interior del Módulo 2 desde la puerta P1 hacia la Pared 1: pasillo de 0.90 m, Mesa 1 con grageadora, Mesa 2 con melanger, derretidora, liofilizadora y cámara de frío, gabinetes de madera sin puertas y paredes de vidrio.", 560, 400),
  ...fig("m2_fig5_exterior", 12, "Vista exterior del Módulo 2: paredes de vidrio tipo mostrador con marcos de acero rojo, paredes de concreto y puerta P1 de acero rojo. Persona de referencia (1.60 m) junto a la puerta P1 de la Pared 3.", 560, 400),
  ...fig("m2_fig6_vista_aerea", 13, "Vista aérea minimalista en planta del Módulo 2 (sin techo): paredes de vidrio con marco rojo, paredes de concreto, puerta P1 que abre hacia afuera, mesas, lavadero y equipos. Cotas en metros.", 560, 400),
  ...fig("m2_plano", 14, "Plano del Módulo 2 – Showroom de chocolate (edificio MINDEL, San Salvador): paredes desplegadas (abatidas) desde la base, puerta P1, mesas, lavadero, equipos y gabinetes, con cotas en metros. Todas las medidas son estimadas y se confirmarán en terreno antes de la instalación.", 520, 690),
  H2("3.3 Flujo de proceso, distribución y tomacorrientes"),
  P("El flujo del Módulo 2 sigue seis etapas, de la cámara de frío a la exhibición y las bebidas (Figura 15). El plano de distribución ubica cada equipo por su número de renglón (Figura 16), y el plano de tomacorrientes indica los 5 circuitos de 110 V que el MINDEL debe habilitar, con circuito dedicado para la liofilizadora y una caja de piso para la grageadora, porque las Paredes 1 y 4 son de vidrio (Figura 17)."),
  ...fig("flujo_m2", 15, "Flujo de proceso del Módulo 2 (edificio MINDEL) con los equipos de la convocatoria SEI-18/2026-MINDEL: del almacenamiento en frío a la exhibición, degustación y bebidas.", 640, 260),
  ...fig("plano_distribucion_m2", 16, "Plano de distribución propuesto del Módulo 2 (cuarto de exhibición, edificio MINDEL): equipos numerados por renglón, mesas, lavadero, gabinetes, puerta P1 y cotas en metros.", 640, 430),
  ...fig("plano_electrico_m2", 17, "Plano de tomacorrientes y circuitos del Módulo 2 (cuarto de exhibición, edificio MINDEL): ubicación y altura de cada tomacorriente, circuito dedicado de la liofilizadora, caja de piso de la grageadora y tablero propuesto.", 640, 430),
  H2("3.4 Equipos del Módulo 2 y su ubicación"),
  table([500, 3300, 1100, 2400, 2540], [
    ["N°", "Equipo", "Renglón", "Formato / huella", "Ubicación (Figuras 14 y 16)"],
    ...M2EQ.map((r) => [{ c: r[0], o: { align: AlignmentType.CENTER } }, r[1], { c: r[2], o: { align: AlignmentType.CENTER } }, r[3], r[4]]),
  ], { header: true, size: 18 }),
  P("La selladora (3), la etiquetadora (5) y la máquina de chocolate caliente (6) se guardan en la parte inferior de la Mesa 2 y se sacan para usarlas; por eso no aparecen en las figuras."),
  H2("3.5 Cadena de operación"),
  N("**Almacenamiento en frío (7):** recepción de chocolate, licor e insumos y conservación en la cámara de frío, en el extremo de la Mesa 2 junto a la puerta P1.", "m2"),
  N("**Derretido y refinado (2, 4):** fundido del chocolate y refinado en lotes de 3 a 4.5 kg con rodillos de granito, en la Mesa 2.", "m2"),
  N("**Liofilizado (8):** deshidratación de frutas locales para inclusiones, snacks y recubrimientos, en la Mesa 2.", "m2"),
  N("**Grageado (1):** recubrimiento de nibs, frutos secos o frutas liofilizadas con chocolate, en la Mesa 1, frente al vidrio de la Pared 1.", "m2"),
  N("**Sellado y etiquetado (3, 5):** empaque de los productos con lote y fecha.", "m2"),
  N("**Exhibición, degustación y bebidas (6, 7):** vitrina refrigerada y chocolate caliente para eventos y promoción institucional.", "m2"),
  H2("3.6 Observaciones del espacio"),
  B("El cuarto de 3.5 m² funciona como línea de demostración para un operador: los equipos quedan en el perímetro, sobre las dos mesas, y el pasillo de 0.90 m queda libre frente a ellas."),
  B("La Mesa 2 (2.00 m) concentra melanger, derretidora, liofilizadora y cámara de frío, y guarda en su parte inferior la selladora, la etiquetadora y la máquina de chocolate caliente; su ocupación se confirmará con las medidas finales de cada equipo al instalar."),
  B("**Altura libre sobre la Mesa 2:** los gabinetes van pegados al techo, de 2.10 a 2.50 m, así que sobre la Mesa 2 (0.90 m) quedan 1.20 m libres; la liofilizadora (0.68 m), el equipo más alto, llega a 1.58 m sin interferencia."),
  B("La puerta P1 abre hacia afuera, lo que evita que su giro ocupe el pasillo interior."),
];

// ---------- 4. Conclusión ----------
S5.push(
  H1("4. CONCLUSIONES", false),
  B(`Los 22 renglones del Módulo 1 caben en el inmueble de Meanguera con un **${Math.round(100 * (STATS.ocup_A + STATS.ocup_B) / 28)}% de ocupación** del área interior, pasillos de 0.83 a 1.30 m y un paso entre zonas de 1.50 m.`),
  B("El flujo integrado de cacao a chocolate se adaptó a los equipos de la convocatoria: tronco común, tres líneas de producto (chocolate, manteca y cocoa en polvo) y empaque y despacho comunes, con entrada por P1 y salida por P3."),
  B("La separación en Zona A y Zona B aprovecha el muro interior para aislar las operaciones con polvo de las de chocolate y manteca."),
  B("El Módulo 2 se organiza como cuarto de exhibición de 3.5 m² con paredes de vidrio tipo mostrador (Figuras 8 a 17): la Mesa 1 con la grageadora frente al público, la Mesa 2 con los equipos de proceso y un pasillo interior de 0.90 m."),
);

// =====================================================================
const doc = new Document({
  creator: "NUYAAK, S.A.S. de C.V.", title: "02DIC26 MINDEL Propuesta de Distribucion", description: "Propuesta de distribución – " + PROC,
  comments: { children: COMMENTS },
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 28, bold: true, color: BLUE }, paragraph: { spacing: { before: 120, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, color: BLUE }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 22, bold: true, color: "404040" }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    ...["ca", "cb", "m2"].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] })),
  ] },
  sections: [
    { properties: { page: { size: { width: PW, height: PH }, margin: { top: 1300, bottom: 1150, left: M, right: M, header: 500, footer: 500 } } }, headers: { default: header(CW) }, footers: { default: footer(CW) }, children: S1 },
    { properties: { page: { size: { width: PW, height: PH, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1100, bottom: 1000, left: M, right: M, header: 450, footer: 450 } } }, headers: { default: header(CWL) }, footers: { default: footer(CWL) }, children: S2 },
    { properties: { page: { size: { width: PW, height: PH, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1100, bottom: 1000, left: M, right: M, header: 450, footer: 450 } } }, headers: { default: header(CWL) }, footers: { default: footer(CWL) }, children: S3 },
    { properties: { page: { size: { width: PW, height: PH }, margin: { top: 1300, bottom: 1150, left: M, right: M, header: 500, footer: 500 } } }, headers: { default: header(CW) }, footers: { default: footer(CW) }, children: S4 },
    { properties: { page: { size: { width: PW, height: PH, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1100, bottom: 1000, left: M, right: M, header: 450, footer: 450 } } }, headers: { default: header(CWL) }, footers: { default: footer(CWL) }, children: S4b },
    { properties: { page: { size: { width: PW, height: PH }, margin: { top: 1300, bottom: 1150, left: M, right: M, header: 500, footer: 500 } } }, headers: { default: header(CW) }, footers: { default: footer(CW) }, children: [...S4c, ...S5] },
  ],
});
Packer.toBuffer(doc).then((b) => { const out = process.argv[2]; fs.writeFileSync(out, b); console.log("OK", out, "figs", FIGS.length, "comments", COMMENTS.length); });
