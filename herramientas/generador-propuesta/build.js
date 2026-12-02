const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, Header, Footer,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType, PageNumber, PageBreak,
  TableOfContents, LevelFormat, VerticalAlign, TabStopType, HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom, HorizontalPositionAlign, VerticalPositionAlign, TextWrappingType, CommentRangeStart, CommentRangeEnd, CommentReference, PositionalTab, PositionalTabAlignment, PositionalTabRelativeTo, PositionalTabLeader,
} = require("docx");
const { M1, M2 } = require("./items");

const A = process.env.ASSETS || path.join(__dirname, "assets");
const SIZES = JSON.parse(fs.readFileSync(path.join(A, "sizes.json")));
const img = (k) => fs.readFileSync(path.join(A, k + (k.startsWith("logo") || k === "watermark" ? ".png" : ".jpg")));

// ---------- Constantes del proceso ----------
const PROC = "SEI-18/2026-MINDEL";
const TITULO = "SUMINISTRO E INSTALACIÓN DE MÓDULO POSTCOSECHA Y DE TRANSFORMACIÓN DE CHOCOLATE Y UN SUMINISTRO E INSTALACIÓN DE MÓDULO TRANSFORMACIÓN DE CHOCOLATE PARA DESARROLLO Y PROMOCIÓN INSTITUCIONAL";
const FECHA = "San Salvador, 2 de diciembre de 2026";
const EMPRESA = "NUYAAK, SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE";
const EMP_CORTA = "NUYAAK, S.A.S. DE C.V.";
const REP = "Rosa Lilian Deras Salguero";
const NIT = "0623-200325-107-1";
const NRC = "359902-2";
const MATRICULA = "2025121773";
const DIRECCION = "29 Avenida Norte #1130, Colonia Buenos Aires, San Salvador Centro, San Salvador";
const CONTACTO = "Percy Ac Pangan";
const TEL = "+503 7021 7204";
const TEL2 = "+502 4595 1083";
const EMAIL = "nuyaak@bepsisa.com";
const PLAZO = "SESENTA (60) DÍAS HÁBILES";
const M1_LUGAR = "Carretera Longitudinal del Norte, Meanguera, Morazán Norte";
const M2_LUGAR = "10a. Avenida Sur y Calle México, Barrio San Jacinto (frente a la ex Casa Presidencial), Distrito de San Salvador, Municipio de San Salvador Centro";

// ---------- Estilo ----------
const FONT = "Calibri";
const BLUE = "2F5597";
const LIGHT = "DCE6F2";
const GREY = "F2F2F2";
const PAGE_W = 12240, MARGIN = 1200, CW = PAGE_W - 2 * MARGIN; // 9840

const money = (v) => "US$ " + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sum = (arr) => arr.reduce((s, x) => s + x.qty * x.unit, 0);
const TOT1 = sum(M1), TOT2 = sum(M2), TOTAL = TOT1 + TOT2;
const ANTICIPO = Math.round(TOTAL * 0.30 * 100) / 100;

// Texto con **negritas** y [[marcadores a completar]] resaltados
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g;
  let last = 0, m;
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
const P = (text, o = {}) => new Paragraph({
  children: runs(text, o.run || {}), alignment: o.align ?? AlignmentType.JUSTIFIED,
  spacing: { after: o.after ?? 120, before: o.before ?? 0, line: o.line ?? 276 }, indent: o.indent,
  keepNext: o.keepNext, pageBreakBefore: o.pageBreakBefore,
});
const B = (text, level = 0) => new Paragraph({ children: runs(text), numbering: { reference: "bul", level }, spacing: { after: 60, line: 264 }, alignment: AlignmentType.LEFT });
const N = (text, ref = "num") => new Paragraph({ children: runs(text), numbering: { reference: ref, level: 0 }, spacing: { after: 80, line: 264 }, alignment: AlignmentType.JUSTIFIED });
const TOC = [];
const H1 = (t, pb = true) => { TOC.push([0, t]); return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)], pageBreakBefore: pb }); };
const H2 = (t) => { TOC.push([1, t]); return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] }); };
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const pb = () => new Paragraph({ children: [new PageBreak()] });
const spacer = (after = 120) => new Paragraph({ children: [], spacing: { after } });

const border = { style: BorderStyle.SINGLE, size: 4, color: "A6A6A6" };
const borders = { top: border, bottom: border, left: border, right: border };
const noB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noB, bottom: noB, left: noB, right: noB };

function cell(content, w, o = {}) {
  const children = (Array.isArray(content) ? content : [content]).map((c) =>
    typeof c === "string" ? new Paragraph({ children: runs(c, { size: o.size ?? 20, bold: o.bold, color: o.color }), alignment: o.align ?? AlignmentType.LEFT, spacing: { after: 40, line: 252 } }) : c);
  return new TableCell({
    children, width: { size: w, type: WidthType.DXA }, borders: o.borders ?? borders,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 70, bottom: 70, left: 110, right: 110 }, verticalAlign: o.v ?? VerticalAlign.CENTER,
    columnSpan: o.span, rowSpan: o.rowSpan,
  });
}
function table(widths, rows, o = {}) {
  // rows: array of arrays of {c, o} or strings; first row header if o.header
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: o.header && i === 0, cantSplit: o.cantSplit ?? true,
      children: r.map((c, j) => {
        const isObj = c && typeof c === "object" && !Array.isArray(c) && c.c !== undefined;
        const content = isObj ? c.c : c;
        const co = isObj ? c.o || {} : {};
        const hdr = o.header && i === 0;
        const w = co.span ? widths.slice(j, j + co.span).reduce((a, b) => a + b, 0) : widths[j];
        return cell(content, w, { ...(hdr ? { fill: BLUE, bold: true, color: "FFFFFF", size: 19 } : {}), ...co });
      }),
    })),
  });
}
const pic = (k, maxW, maxH) => {
  const [w, h] = SIZES[k];
  const s = Math.min(maxW / w, maxH / h);
  return new ImageRun({ type: k.startsWith("logo") || k === "watermark" ? "png" : "jpg", data: img(k), transformation: { width: Math.round(w * s), height: Math.round(h * s) }, altText: { title: k, description: "Imagen de referencia", name: k } });
};

// Figura con leyenda escrita en texto debajo (para poder referenciarla en el documento)
const FIGS = [];
function fig(key, num, desc, maxW = 500, maxH = 330) {
  FIGS.push([num, desc]);
  return [
    new Paragraph({ children: [pic(key, maxW, maxH)], alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 } }),
    new Paragraph({ children: [new TextRun({ text: `Figura ${num}. `, bold: true, size: 19 }), new TextRun({ text: desc, size: 19, italics: true })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
  ];
}

function firma(extra = []) {
  return [
    spacer(500),
    new Paragraph({ children: [new TextRun("_____________________________________")], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun({ text: REP, bold: true })], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun("Representante Legal")], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun(EMPRESA)], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    ...extra,
  ];
}
const formTitle = (t) => (TOC.push([1, t]), new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)], pageBreakBefore: true, alignment: AlignmentType.CENTER }));

// ---------- Encabezado / pie ----------
const header = new Header({
  children: [
    new Paragraph({
      children: [
        new ImageRun({ type: "png", data: img("watermark"), transformation: { width: 430, height: Math.round(430 * SIZES.watermark[1] / SIZES.watermark[0]) },
          floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, align: HorizontalPositionAlign.CENTER }, verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, align: VerticalPositionAlign.CENTER }, behindDocument: true, wrap: { type: TextWrappingType.NONE } },
          altText: { title: "Marca de agua", description: "Marca de agua NUYAAK", name: "watermark" } }),
        pic("logo_header", 125, 40),
        new TextRun({ text: "\tPropuesta Técnica y Económica · " + PROC, size: 17, color: "595959" }),
      ],
      tabStops: [{ type: TabStopType.RIGHT, position: CW }],
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLUE, space: 4 } },
    }),
  ],
});
const footer = new Footer({
  children: [
    new Paragraph({
      children: [
        new TextRun({ text: "PROPUESTA TÉCNICA Y ECONÓMICA DE NUYAAK, S.A.S. DE C.V. · Subasta Inversa No. " + PROC, size: 15, color: "595959" }),
        new TextRun({ children: ["\t", PageNumber.CURRENT], size: 17, color: "595959" }),
      ],
      tabStops: [{ type: TabStopType.RIGHT, position: CW }],
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: "A6A6A6", space: 4 } },
    }),
  ],
});

// =====================================================================
const C = [];

// ---------- Presentación formal ----------
C.push(
  new Paragraph({ children: [new TextRun({ text: "PRESENTACIÓN FORMAL", bold: true, size: 28, color: BLUE })], alignment: AlignmentType.CENTER, spacing: { after: 240 } }),
  P(FECHA, { align: AlignmentType.RIGHT, after: 240 }),
  P("Señores", { after: 0 }), P("**MINISTERIO DE DESARROLLO LOCAL (MINDEL)**", { after: 0 }), P("Departamento de Compras Públicas", { after: 0 }), P("Presente.", { after: 200 }),
  P("Estimados señores:"),
  P(`Por medio de la presente, **${EMPRESA}**, legalmente constituida e inscrita en el Registro de Comercio de El Salvador, presenta formalmente su Propuesta Técnica y Económica para el proceso de **Subasta Inversa por Montos No. ${PROC}**, denominado:`),
  P(`“${TITULO}”`, { align: AlignmentType.CENTER, run: { bold: true, color: BLUE } }),
  P(`que comprende el **Módulo 1** en Meanguera, Morazán Norte, y el **Módulo 2** en el edificio del MINDEL, Barrio San Jacinto, San Salvador Centro.`),
  P("Confirmamos que hemos revisado integralmente la Invitación, el Documento de Solicitud de Propuestas, las Especificaciones Técnicas, los formularios y las políticas Antisoborno y de Regalos y Beneficios del MINDEL, y que aceptamos en su totalidad las condiciones, especificaciones técnicas y requerimientos establecidos. Nuestra propuesta incluye:"),
  B(`Suministro de **${M1.reduce((s, x) => s + x.qty, 0) + M2.reduce((s, x) => s + x.qty, 0)} equipos** en 30 renglones (22 del Módulo 1 y 8 del Módulo 2), con mobiliario, utensilios, insumos y accesorios.`),
  B("Instalación completa, verificación y acomodación del requerimiento de energía de cada equipo, y rótulo de identificación por módulo."),
  B("Puesta en marcha y prueba de todos los equipos por un especialista en chocolatería."),
  B("Capacitación teórico-práctica de dos (2) jornadas por módulo, con manuales de uso."),
  B(`Cronograma de ejecución de **${PLAZO.toLowerCase()}** a partir de la Orden de Inicio.`),
  B("Garantía mínima de un (1) año en todos los equipos y soporte técnico posterior a la adquisición."),
  P("Reiteramos nuestro compromiso de cumplir con los plazos, la calidad y el alcance definidos, y quedamos a disposición para cualquier aclaración o ampliación de información que sea requerida.", { before: 120 }),
  P("Atentamente,"),
  ...firma([
    new Paragraph({ children: [new TextRun({ text: `NIT: ${NIT} · NRC: ${NRC} · Matrícula de Empresa No. ${MATRICULA}`, size: 18 })], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun({ text: DIRECCION, size: 18 })], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun({ text: `Contacto: ${CONTACTO} | ${TEL} | ${TEL2} | ${EMAIL}`, size: 18 })], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
  ]),
);

// ---------- Tabla de contenido ----------
C.push(
  new Paragraph({ children: [new TextRun({ text: "Tabla de contenido", bold: true, size: 28, color: BLUE })], pageBreakBefore: true, spacing: { after: 200 } }),
  "__TOC__",
);

// ---------- 1. Introducción ----------
C.push(
  H1("1. INTRODUCCIÓN Y CONTEXTO DEL PROYECTO"),
  P(`**${EMPRESA}** (${EMP_CORTA}), inscrita en el Registro de Comercio bajo la Matrícula de Empresa No. ${MATRICULA}, tiene como actividad económica principal la **venta al por mayor de maquinaria, equipo, accesorios y partes para la industria de la alimentación**.`),
  H2("1.1 Contexto"),
  P("En concordancia con la Política de Desarrollo de la Cadena de Cacao de El Salvador, el MINDEL implementa desde 2025 un programa de reforestación productiva con cacao de alto valor en Chalatenango, San Miguel y Morazán, orientado a generar empleo, aumentar el abastecimiento de cacao e impulsar el valor agregado desde el gobierno local. La agregación de valor a los derivados del cacao, chocolate, manteca y cocoa en polvo permite diversificar la producción, elevar los márgenes de comercialización y posicionar la identidad territorial y los atributos de calidad del cacao salvadoreño."),
  P("Las etapas de derretido, refinado, conchado, atemperado, moldeado, enfriamiento, envasado y conservación determinan atributos como textura, brillo, estabilidad polimórfica, perfil sensorial y vida útil. Por ello, la dotación de equipos apropiados es determinante para asegurar procesos eficientes, inocuos y sostenibles."),
  H2("1.2 Objetivo de la propuesta"),
  new Paragraph({ children: [new CommentRangeStart(1), new TextRun("Suministrar, instalar, poner en marcha y dejar funcionando dos módulos complementarios, con capacitación y soporte posterior a la adquisición:"), new CommentRangeEnd(1), new TextRun({ children: [new CommentReference(1)] })], alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 276 } }),
  B("**Módulo 1 – Meanguera, Morazán Norte:** módulo postcosecha y de transformación orientado a la producción de **chocolate**, **manteca de cacao** y **cocoa en polvo** (variantes Tradicional, Mocca y Chai) a partir del licor de cacao."),
  B("**Módulo 2 – Edificio MINDEL, San Salvador:** módulo de transformación de chocolate para **formación práctica, producción demostrativa, eventos promocionales y comercialización** de productos derivados del cacao, como modelo de negocio que promueva emprendimientos."),
  H2("1.3 Resumen del alcance"),
  table([2000, 2900, 3140, 1800], [
    ["Módulo", "Ubicación", "Enfoque", "Renglones / equipos"],
    ["Módulo 1", "Carretera Longitudinal del Norte, Meanguera, Morazán Norte", "Postcosecha y transformación: manteca, cocoa en polvo y chocolate", `22 renglones / ${M1.reduce((s, x) => s + x.qty, 0)} equipos`],
    ["Módulo 2", "Edificio MINDEL, 10a. Av. Sur y Calle México, Barrio San Jacinto, San Salvador Centro", "Transformación de chocolate para desarrollo y promoción institucional", `8 renglones / ${M2.reduce((s, x) => s + x.qty, 0)} equipos`],
  ], { header: true }),
);

// ---------- 2. Sitios ----------
const loadsM1 = [
  ["Molinos pulverizadores (17)", "2", "110 V", "5,000 W c/u", "Circuito dedicado por equipo"],
  ["Prensas de aceite (18)", "2", "110 V / 220 V", "3,000 W máx. c/u", "Circuito dedicado por equipo"],
  ["Aire acondicionado 36,000 BTU (6)", "1", "220 V", "Según placa", "Circuito 220 V dedicado (incluido)"],
  ["Molino refinador Alpha 25 (16)", "1", "220 V", "0.5 HP", "Tomacorriente 220 V"],
  ["Atemperadora SAGA5 (21)", "1", "230 V", "1,000 W", "Tomacorriente 220 V"],
  ["Derretidoras (7)", "2", "110 V", "500 W c/u", "Tomacorriente 110 V"],
  ["Selladora continua (20)", "1", "110 V", "600 W", "Tomacorriente 110 V"],
  ["Envasadora al vacío (9)", "1", "110 V", "400 W", "Tomacorriente 110 V"],
  ["Dosificadora automática (8)", "1", "110 V", "200 W", "Tomacorriente 110 V"],
  ["Zaranda vibratoria (19)", "1", "Según placa", "180 W", "Tomacorriente según placa"],
  ["Mezcladora de polvos (14)", "1", "110 V", "Según placa", "Acomodación sencilla en tomacorriente (incluida)"],
  ["Cámara de refrigeración 764 L (5)", "1", "110 V", "Según placa", "Tomacorriente 110 V dedicado"],
  ["Básculas, etiquetadora (4, 11)", "3", "110 V", "Bajo consumo", "Tomacorriente 110 V"],
];
const loadsM2 = [
  ["Liofilizadora Harvest Right (8)", "1", "110 V", "Según placa", "Circuito 110 V dedicado"],
  ["Selladora continua (3)", "1", "110 V", "600 W", "Tomacorriente 110 V"],
  ["Derretidora (2)", "1", "110 V", "500 W", "Tomacorriente 110 V"],
  ["Grageadora (1)", "1", "110 V", "180 W", "Tomacorriente 110 V"],
  ["Refinadora ABI 10 (4)", "1", "110 V", "Según placa", "Tomacorriente 110 V"],
  ["Máquina de chocolate caliente (6)", "1", "110 V", "Según placa", "Tomacorriente 110 V"],
  ["Cámara de frío 7 pies³ (7)", "1", "110 V", "Según placa", "Tomacorriente 110 V"],
  ["Etiquetadora térmica (5)", "1", "110 V / USB", "Bajo consumo", "Tomacorriente 110 V"],
];
const loadTable = (rows) => table([3200, 700, 1300, 1700, 2940], [["Equipo (renglón)", "Cant.", "Voltaje", "Potencia", "Requerimiento de conexión"], ...rows], { header: true });
C.push(
  H1("2. CONOCIMIENTO DEL TERRITORIO Y CONDICIONES DE LOS SITIOS"),
  P("NUYAAK conoce el territorio de Morazán Norte y las condiciones de la cadena de valor del cacao en la zona. A continuación se describen las condiciones de cada sitio y los requerimientos de energía que se verificarán y acomodarán durante la instalación."),
  H2("2.1 Módulo 1: Meanguera, Morazán Norte"),
  P(`**Ubicación:** ${M1_LUGAR}.`),
  P("El Módulo 1 se instalará en un inmueble de una sola nave con un **área de procesamiento interior de 4.00 × 7.00 m (28 m²)** y dimensiones exteriores de 4.40 × 7.40 m. Los muros exteriores son de ladrillo pintado de blanco con columnas lisas, de 0.20 m de espesor; la altura al alero es de 3.00 m y a la cumbrera de 3.40 m, con cubierta de lámina a dos aguas (Figura 5 y Figura 7)."),
  P("Un **muro interior** de 3.00 m de alto y 2.50 m de largo, que parte de la Pared 3, divide parcialmente la nave en dos zonas comunicadas entre sí (Figura 1 y Figura 6). El inmueble cuenta con tres puertas metálicas de 1.20 × 2.10 m y seis ventanas altas con malla, con antepechos de 2.10 a 2.25 m, que dan ventilación e iluminación natural y dejan libre la superficie de los muros para mesas, estantes y equipos (Figuras 2 a 4)."),
  table([900, 1300, 2500, 5140], [
    ["Id", "Muro", "Medida (ancho × alto, m)", "Uso / antepecho"],
    ["P1", "Pared 4", "1.20 × 2.10", "Ingreso de materia prima"],
    ["P2", "Pared 1", "1.20 × 2.10", "Entrada principal / emergencia"],
    ["P3", "Pared 2", "1.20 × 2.10", "Salida de productos"],
    ["V1", "Pared 4", "1.85 × 0.80", "Ventana alta con malla, antepecho 2.10 m"],
    ["V2", "Pared 2", "1.75 × 0.75", "Ventana alta con malla, antepecho 2.20 m"],
    ["V3 / V4", "Pared 3", "1.50 / 1.65 × 0.60", "Ventanas altas con malla, antepecho 2.25 m"],
    ["V5 / V6", "Pared 1", "1.65 / 1.50 × 0.60", "Ventanas altas con malla, antepecho 2.25 m"],
  ], { header: true }),
  P("Fuente: plano del módulo (Figura 7). Todas las medidas son estimadas y se confirmarán en obra antes de la instalación.", { run: { size: 18, italics: true }, before: 60 }),
  P("[[COMPLETAR: acceso al sitio, estado de la instalación eléctrica 110/220 V y del tablero, y disponibilidad de agua y drenaje para la estación de lavado de manos.]]"),
  H3("Distribución interior"),
  ...fig("fig1", 1, "Vista superior en 3D con corte horizontal a 1.30 m: distribución interior, puertas y muro interior."),
  H3("Cortes del inmueble"),
  ...fig("fig2", 2, "Corte en 3D sin cubierta, vista desde las Paredes 3 y 4 (ingreso de materia prima P1 y muro interior)."),
  ...fig("fig3", 3, "Corte en 3D sin cubierta, vista desde las Paredes 1 y 2 (entrada principal P2 y salida de productos P3)."),
  ...fig("fig4", 4, "Corte en 3D sin cubierta, vista desde las Paredes 3 y 2 (salida de productos P3 y muro interior)."),
  H3("Vista exterior"),
  ...fig("fig5", 5, "Vista exterior: muros de ladrillo pintado de blanco con columnas lisas, cubierta de lámina a dos aguas, puertas y marcos de acero rojo. Persona de referencia (1.60 m) junto a la puerta P1 de la Pared 4."),
  H3("Planta y plano con cotas"),
  ...fig("fig6", 6, "Vista aérea minimalista en planta (sin cubierta): distribución interior, puertas P1–P3 con su giro, ventanas altas, muro interior de 2.50 m desde la Pared 3 y melanger. Cotas en metros."),
  ...fig("fig7", 7, "Plano del Módulo Postcosecha y de Transformación de Chocolate (Meanguera): paredes desplegadas (abatidas) desde la base, puertas, ventanas, muro interior, melanger y cotas en metros. Todas las medidas son estimadas y deben confirmarse en obra.", 650, 600),
  H2("2.2 Módulo 2: Edificio MINDEL, San Salvador"),
  P(`**Ubicación:** ${M2_LUGAR}.`),
  P("[[COMPLETAR: descripción del espacio asignado en el edificio MINDEL (área, tomacorrientes disponibles, ubicación de exhibición y de eventos promocionales). Insertar fotografías si se cuenta con ellas.]]"),
  H2("2.3 Requerimientos de energía por módulo"),
  P("Con base en las fichas técnicas de los equipos ofertados, se identificaron los siguientes requerimientos, que serán verificados y acomodados como parte de la instalación (Especificaciones Técnicas: “Verificación y acomodación del requerimiento de energía según el equipo específico a proveer”).", { keepNext: true }),
  H3("Módulo 1 – Meanguera"),
  loadTable(loadsM1),
  spacer(80),
  new Paragraph({ children: [...runs("Los molinos pulverizadores ("), new CommentRangeStart(2), new TextRun({ text: "5,000 W", bold: true, highlight: "yellow" }), new CommentRangeEnd(2), new TextRun({ children: [new CommentReference(2)] }), ...runs(") y las prensas de aceite (hasta 3,000 W) son las cargas de mayor demanda del Módulo 1; se instalarán en circuitos independientes con protección térmica dimensionada para cada equipo, para evitar disparos de protecciones y sobrecalentamiento del cableado.")], alignment: AlignmentType.JUSTIFIED, spacing: { before: 80, after: 120, line: 276 } }),
  H3("Módulo 2 – Edificio MINDEL"),
  loadTable(loadsM2),
);

// ---------- 3. Proceso ----------
C.push(
  H1("3. PROCESO PRODUCTIVO Y USO DE LOS EQUIPOS"),
  H2("3.1 Módulo 1: chocolate, manteca de cacao y cocoa en polvo"),
  P("El módulo parte de la recepción de **licor de cacao** (pasta pura de cacao). El proceso se organiza en 19 pasos: un **tronco común**, tres **líneas de producto** (chocolate, manteca de cacao y cocoa en polvo) y una etapa común de **empaque y despacho**. Es el mismo flujo que se detalla, con su plano de distribución y sus puntos de control, en el documento complementario “Propuesta de Distribución” (02DIC26). Cada paso se respalda con un equipo ofertado:"),
  table([2300, 4740, 2800], [
    ["Paso", "Descripción", "Equipo (renglón)"],
    [{ c: "**TRONCO COMÚN**", o: { span: 3, fill: LIGHT } }],
    ["**1. Recepción**", "Ingreso del licor de cacao por P1, pesaje y registro del lote.", "Báscula (4)"],
    ["**2. Almacenamiento**", "Estiba en estante, separada del piso, con rotación PEPS.", "Estante (2)"],
    ["**3. Selección**", "Inspección del lote antes de procesar.", "Mesa (13), báscula (4)"],
    ["**4. Fundido**", "Derretido del licor a temperatura uniforme, sin quemar.", "Derretidoras (7), termómetros (22)"],
    [{ c: "**LÍNEA A – CHOCOLATE**", o: { span: 3, fill: LIGHT } }],
    ["**5–6. Refinado y mezclado**", "Refinado del licor con sus ingredientes hasta 15–18 micras.", "Molino refinador Alpha 25 (16), micrómetros (15)"],
    ["**7. Templado**", "Templado del chocolate para una cristalización estable (brillo y quiebre).", "Atemperadora SAGA5 (21), termómetros (22)"],
    ["**8. Moldeo**", "Vertido en moldes de policarbonato sobre mesa de granito, con vibrado para eliminar burbujas.", "Mesa de granito (3), moldes (21)"],
    ["**9. Enfriamiento**", "Enfriado en bandejas y en la cámara de refrigeración.", "Clavijeros (1), cámara de refrigeración (5)"],
    [{ c: "**LÍNEA B – MANTECA DE CACAO**", o: { span: 3, fill: LIGHT } }],
    ["**10. Prensado**", "Separación de la manteca y la torta de cacao con control de temperatura de 100 a 300 °C y extracción de hasta 60%.", "Prensas de aceite (18)"],
    ["**11. Templado de manteca**", "Filtrado de la manteca líquida y templado para una cristalización estable.", "Atemperadora SAGA5 (21), termómetros (22)"],
    ["**12. Moldeo de manteca**", "Moldeo en policarbonato sobre mesa de granito y solidificación en frío.", "Mesa de granito (3), moldes (21), cámara (5)"],
    [{ c: "**LÍNEA C – COCOA EN POLVO**", o: { span: 3, fill: LIGHT } }],
    ["**13. Molienda**", "La torta de cacao se muele a alta velocidad hasta un polvo fino y homogéneo (50–300 mesh).", "Molinos pulverizadores (17)"],
    ["**14. Tamizado**", "Eliminación de grumos con malla de 60 mesh antes de mezclar.", "Zaranda vibratoria (19)"],
    ["**15. Mezclado**", "Formulación de las variantes Tradicional, Mocca (café) y Chai (jengibre, canela, clavo, cardamomo).", "Mezcladora de polvos (14), básculas (4)"],
    ["**16. Dosificado**", "Llenado por peso en bolsas o botes (10–999 g).", "Dosificadora (8)"],
    [{ c: "**EMPAQUE Y DESPACHO (COMÚN A LAS TRES LÍNEAS)**", o: { span: 3, fill: LIGHT } }],
    ["**17. Envasado y sellado**", "Envasado al vacío de la manteca y sellado continuo de bolsas con código de lote.", "Envasadora al vacío (9), selladora (20)"],
    ["**18. Etiquetado**", "Etiquetas con producto, lote, fecha y peso.", "Etiquetadora (11)"],
    ["**19. Almacenamiento y despacho**", "Estiba del producto terminado y salida por P3.", "Estante (2)"],
    [{ c: "**APOYO A TODO EL PROCESO**", o: { span: 3, fill: LIGHT } }],
    ["**Control de calidad**", "Medición de granulometría, espesor y temperaturas de proceso.", "Micrómetros (15), termómetros (22)"],
    ["**Higiene y ambiente**", "Lavado de manos con activación de pedal y climatización de las áreas de proceso y moldeo.", "Estación de lavado (10), aire acondicionado (6), mesas (12, 13)"],
  ], { header: true }),
  H3("Flujo de proceso en el inmueble del Módulo 1"),
  P("La distribución del inmueble permite un **flujo unidireccional** que separa la materia prima del producto terminado (Figura 6):"),
  B("**Ingreso de materia prima por P1 (Pared 4):** recepción y pesaje del licor de cacao en la zona de la Pared 4, donde se ubican las derretidoras, las prensas de aceite y la línea de cocoa en polvo (molinos pulverizadores, zaranda y mezcladora)."),
  B("**Zona de refinado, atemperado y empaque:** al otro lado del muro interior, junto al melanger indicado en el plano (molino refinador, renglón 16), se ubican la atemperadora, la mesa de granito, la dosificadora, la envasadora, la selladora y la etiquetadora."),
  B("**Salida de productos por P3 (Pared 2):** el producto terminado se conserva en la cámara de refrigeración y en el estante de producto terminado junto a la salida, y se despacha sin cruzar el área de materia prima."),
  B("**Entrada principal y de emergencia por P2 (Pared 1):** acceso del personal; junto a ella se propone ubicar la estación de lavado de manos con activación de pedal."),
  P("Las ventanas altas con malla (Figuras 2 a 4) dejan libres los muros hasta 2.10 m para colocar mesas, estantes y equipos. La distribución detallada de los equipos se presenta en el documento complementario “Propuesta de Distribución” (02DIC26). La ubicación final de cada equipo se acordará con el Administrador de Contrato al inicio de la instalación."),
  H2("3.2 Módulo 2: transformación de chocolate para desarrollo y promoción"),
  P("El módulo del edificio MINDEL está orientado a la formación práctica, la producción demostrativa y los eventos promocionales, con una línea compacta que permite mostrar el proceso completo y elaborar productos de alto valor:"),
  table([2300, 4740, 2800], [
    ["Etapa", "Descripción", "Equipo (renglón)"],
    ["**1. Almacenamiento en frío**", "Recepción de chocolate, licor e insumos y conservación en frío.", "Cámara de frío (7)"],
    ["**2. Derretido y refinado**", "Fundido de chocolate o licor y refinado en lotes de 3 a 4.5 kg con rodillos de granito (~15 micras).", "Derretidora (2), refinadora ABI 10 (4)"],
    ["**3. Liofilizado**", "Deshidratación por congelación de frutas locales para inclusiones, snacks y recubrimientos.", "Liofilizadora Harvest Right (8)"],
    ["**4. Grageado**", "Recubrimiento de nibs, frutos secos o frutas liofilizadas con chocolate o azúcar.", "Grageadora (1)"],
    ["**5. Sellado y etiquetado**", "Empaque de los productos con lote y fecha.", "Selladora (3), etiquetadora (5)"],
    ["**6. Exhibición, degustación y bebidas**", "Exhibición refrigerada y servicio continuo de chocolate caliente (hasta 80 tazas) en eventos.", "Cámara de frío (7), máquina de chocolate caliente (6)"],
  ], { header: true }),
);

// ---------- 4. Fichas técnicas ----------
function ficha(it, mod) {
  const left = new Paragraph({ children: [pic(it.img, 165, 165)], alignment: AlignmentType.CENTER });
  const right = [
    new Paragraph({ children: [new TextRun({ text: `Renglón ${it.n} · ${it.name}`, bold: true, size: 22, color: BLUE })], spacing: { after: 40 } }),
    new Paragraph({ children: runs(`**Marca / línea:** ${it.brand}    **Cantidad:** ${it.qty}`, { size: 20 }), spacing: { after: 60 } }),
    ...it.of.map((t) => new Paragraph({ children: runs(t, { size: 19 }), numbering: { reference: "bulsm", level: 0 }, spacing: { after: 30, line: 245 } })),
  ];
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [2700, CW - 2700],
    rows: [new TableRow({ cantSplit: true, children: [
      new TableCell({ children: [left], width: { size: 2700, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER, margins: { top: 80, bottom: 80, left: 80, right: 80 } }),
      new TableCell({ children: right, width: { size: CW - 2700, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER, margins: { top: 80, bottom: 80, left: 140, right: 120 } }),
    ] })],
  });
}
C.push(
  H1("4. ASPECTOS TÉCNICOS DE LOS EQUIPOS OFERTADOS"),
  P("Las siguientes fichas describen cada equipo ofertado con su marca o línea, cantidad y especificaciones. Las imágenes son de referencia. El detalle de cumplimiento renglón por renglón se presenta en el Formulario F2."),
  H2("4.1 Módulo 1: Meanguera, Morazán Norte"),
);
M1.forEach((it) => C.push(ficha(it, 1), spacer(100)));
TOC.push([1, "4.2 Módulo 2: Edificio MINDEL, San Salvador"]);
C.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.2 Módulo 2: Edificio MINDEL, San Salvador")], pageBreakBefore: true }));
M2.forEach((it) => C.push(ficha(it, 2), spacer(100)));

// ---------- 5. Instalación ----------
C.push(
  H1("5. INSTALACIÓN COMPLETA DE LOS MÓDULOS"),
  P("La instalación se ejecutará de forma que cada equipo quede debidamente funcionando hasta su recepción a entera satisfacción del Administrador de Contrato u Orden de Compra, incluyendo las conexiones eléctricas adecuadas."),
  H2("5.1 Verificación y acomodación del requerimiento de energía"),
  B("Verificación del tablero, la capacidad disponible y el estado de tomacorrientes 110 V y 220 V en cada sitio."),
  B("Acomodación de circuitos y tomacorrientes según el voltaje y la potencia de cada equipo (sección 2.3), con circuitos dedicados para molinos pulverizadores, prensas, aire acondicionado, cámara de refrigeración y liofilizadora."),
  B("Instalación del aire acondicionado de 36,000 BTU con su circuito 220 V y hasta 15 m de tubería sobre pared, para climatizar el área de procesamiento de 28 m² del Módulo 1 (Figura 7)."),
  B("Distribución de tomacorrientes del Módulo 1 según la ubicación de los equipos en cada zona de la nave (sección 3.1 y Figura 6)."),
  B("Acomodación eléctrica sencilla en tomacorriente para la mezcladora de polvos."),
  H2("5.2 Fontanería y estación de lavado de manos"),
  B("Instalación de la estación de lavado de manos con activación de pedal, conexión de agua y desagüe, y colocación de dispensadores y basurero; en el Módulo 1 se propone ubicarla junto a la entrada principal P2 (Figura 6)."),
  H2("5.3 Instalación de equipos y mobiliario"),
  B("Transporte, descarga y ubicación de equipos y mobiliario en cada módulo según el flujo de proceso; el transporte es responsabilidad de NUYAAK."),
  B("Nivelación, armado y conexión de cada equipo; instalación de la liofilizadora con su bomba de vacío, mangueras y aceite."),
  B("Puesta en marcha y prueba de cada equipo con materia prima, a cargo de un especialista en chocolatería."),
  H2("5.4 Rótulos de identificación"),
  B("Un rótulo por módulo de **150 cm de ancho por 75 cm de alto**, elaborado con el arte que proporcione el MINDEL (“Programa de Reforestación Productiva con Cacao de Alto Valor – Módulo Post Cosecha y Transformación de Cacao”), instalado en un lugar visible."),
  B("En el Módulo 1, el rótulo se instalará en la fachada exterior del inmueble (Figura 5), en el punto visible que defina el MINDEL."),
  H2("5.5 Entrega de documentación"),
  B("Manuales de uso de todos los equipos, certificados de garantía, fichas técnicas y registro de la capacitación."),
);

// ---------- 6. Oferta económica ----------
function ofertaTable(items, label, total) {
  const rows = [["N°", "Cant.", "Descripción", "Precio unitario", "Precio total"]];
  items.forEach((it) => rows.push([String(it.n), String(it.qty), `**${it.name}**. ${it.brand}.`, { c: money(it.unit), o: { align: AlignmentType.RIGHT } }, { c: money(it.qty * it.unit), o: { align: AlignmentType.RIGHT } }]));
  rows.push([{ c: `**Subtotal ${label}**`, o: { span: 4, align: AlignmentType.RIGHT, fill: GREY } }, { c: `**${money(total)}**`, o: { align: AlignmentType.RIGHT, fill: GREY } }]);
  return table([600, 700, 5340, 1600, 1600], rows, { header: true });
}
C.push(
  H1("6. OFERTA ECONÓMICA INTEGRAL"),
  P("Precios en dólares de los Estados Unidos de América, con IVA incluido. Incluyen suministro, transporte, instalación, acomodación eléctrica, puesta en marcha, capacitación, manuales y garantía."),
  H2("6.1 Módulo 1: Meanguera, Morazán Norte"),
  ofertaTable(M1, "Módulo 1", TOT1),
  H2("6.2 Módulo 2: Edificio MINDEL, San Salvador"),
  ofertaTable(M2, "Módulo 2", TOT2),
  H2("6.3 Resumen"),
  table([6640, 3200], [
    ["Concepto", "Monto (IVA incluido)"],
    ["Módulo 1: Meanguera, Morazán Norte", { c: money(TOT1), o: { align: AlignmentType.RIGHT } }],
    ["Módulo 2: Edificio MINDEL, San Salvador", { c: money(TOT2), o: { align: AlignmentType.RIGHT } }],
    [{ c: "**MONTO TOTAL OFERTADO**", o: { fill: LIGHT } }, { c: `**${money(TOTAL)}**`, o: { align: AlignmentType.RIGHT, fill: LIGHT } }],
  ], { header: true }),
  H2("6.4 Notas"),
  N("**Validez de la oferta:** cuarenta y cinco (45) días calendario contados a partir de la fecha de presentación.", "notas"),
  N(`**Plazo de ejecución:** ${PLAZO.toLowerCase()} a partir de la Orden de Inicio.`, "notas"),
  N("**Garantía:** un (1) año por desperfectos de fábrica en todos los equipos (la liofilizadora Harvest Right cuenta con garantía del fabricante de tres años) y un (1) año en la mano de obra de instalación.", "notas"),
  N("**Capacitación:** el precio incluye dos (2) jornadas de entrenamiento por módulo para el uso de los equipos y la elaboración de productos de cacao.", "notas"),
  N("**Anticipo:** NUYAAK solicitará un anticipo del treinta por ciento (30%) del monto contratado, respaldado con Garantía de Buena Inversión de Anticipo (Anexo 1).", "notas"),
  N("**Lugar de entrega:** todos los equipos se trasladan e instalan en los espacios definidos por el MINDEL en Meanguera y en el edificio MINDEL de San Salvador.", "notas"),
  N("**Moneda:** dólares de los Estados Unidos de América (USD).", "notas"),
);

// ---------- 7. Cronograma ----------
const phases = [
  ["Fase 1. Preparación y pedidos", 1, 10, "Confirmación de la Orden de Compra; gestión del anticipo y de garantías; pedidos a fabricantes internacionales y locales; coordinación con el Administrador de Contrato."],
  ["Fase 2. Importación y fabricación", 6, 35, "Tránsito internacional y desaduanaje de equipos importados; fabricación local de mesas, clavijeros, estantes y estación de lavado; elaboración de rótulos."],
  ["Fase 3. Adecuación de sitios", 26, 40, "Verificación y acomodación eléctrica 110/220 V en ambos módulos; instalación del aire acondicionado; fontanería de la estación de lavado."],
  ["Fase 4. Entrega e instalación", 41, 50, "Entrega, descarga, ubicación, nivelación y conexión de equipos: Módulo 1 (días 41–47) y Módulo 2 (días 48–50); instalación de rótulos."],
  ["Fase 5. Puesta en marcha", 51, 55, "Pruebas individuales y pruebas integrales de producción con materia prima en cada módulo."],
  ["Fase 6. Capacitación", 56, 59, "Dos jornadas teórico-prácticas en el Módulo 1 y dos en el Módulo 2; entrega de manuales."],
  ["Fase 7. Recepción", 60, 60, "Acta de recepción a entera satisfacción; entrega de garantías y documentación."],
];
const weeks = 12;
const gw = [2040, 3000, ...Array(weeks).fill(400)];
const gRows = [["Fase", "Actividades", ...Array.from({ length: weeks }, (_, i) => ({ c: `${i + 1}`, o: { size: 16, align: AlignmentType.CENTER, fill: BLUE, bold: true, color: "FFFFFF" } }))]];
phases.forEach(([f, a, b, d]) => {
  const r = [`**${f}**\nDías ${a === b ? a : a + "–" + b}`.split("\n").map((t) => t), { c: d, o: { size: 17 } }];
  for (let w = 1; w <= weeks; w++) {
    const ws = (w - 1) * 5 + 1, we = w * 5;
    r.push({ c: "", o: { fill: a <= we && b >= ws ? BLUE : undefined } });
  }
  gRows.push(r);
});
C.push(
  H1("7. CRONOGRAMA DETALLADO DE EJECUCIÓN"),
  P(`Plazo total: **${PLAZO}** contados a partir de la fecha establecida en la Orden de Inicio. Las columnas 1 a 12 corresponden a semanas de cinco días hábiles.`),
  table(gw, gRows, { header: true }),
  spacer(80),
  P("Las fases 2 y 3 se ejecutan en paralelo para que los sitios estén listos al llegar los equipos. Cualquier ajuste por causas no imputables al contratista se documentará y gestionará conforme al Art. 158 de la Ley de Compras Públicas."),
);

// ---------- 8. Garantías, capacitación, soporte ----------
C.push(
  H1("8. GARANTÍAS, CAPACITACIÓN Y SOPORTE"),
  H2("8.1 Garantías de los equipos e instalaciones"),
  table([4600, 5240], [
    ["Concepto", "Cobertura"],
    ["Todos los equipos de ambos módulos", "Un (1) año por desperfectos de fábrica, contado desde el acta de recepción"],
    ["Liofilizadora Harvest Right", "Tres (3) años, garantía del fabricante"],
    ["Instalación eléctrica y de fontanería", "Un (1) año de garantía de mano de obra"],
  ], { header: true }),
  H2("8.2 Garantías contractuales"),
  table([4600, 5240], [
    ["Garantía", "Condición"],
    ["Cumplimiento de contrato", "10% del monto adjudicado, dentro de 10 días hábiles posteriores a la remisión de la Orden de Compra; vigencia del plazo contractual más 60 días"],
    ["Buen servicio, funcionamiento o calidad de bienes", "10% del monto final del contrato; vigencia de 12 meses desde el acta de recepción definitiva o la puesta en marcha exitosa"],
    ["Buena inversión de anticipo", "100% del anticipo solicitado (30% del monto contratado), vigente hasta su total amortización"],
  ], { header: true }),
  P("Las garantías serán emitidas por bancos o compañías de seguros autorizadas por la Superintendencia del Sistema Financiero, con calidad de solidarias e irrevocables.", { before: 120 }),
  H2("8.3 Plan de capacitación especializado"),
  B("**Duración:** dos (2) jornadas por módulo (16 horas por módulo)."),
  B("**Participantes:** hasta 15 personas por módulo, designadas por el MINDEL."),
  B("**Instructor:** especialista en chocolatería con experiencia en transformación de cacao y operación de equipos: [[COMPLETAR: nombre y experiencia del especialista]]."),
  B("**Metodología:** teórico-práctica, con elaboración de productos en los equipos instalados y entrega de manuales."),
  P("**Contenido – Módulo 1:**", { before: 80, after: 40 }),
  N("Operación segura de todos los equipos y buenas prácticas de manufactura.", "cap1"),
  N("Tronco común: recepción, almacenamiento, selección y fundido del licor de cacao.", "cap1"),
  N("Línea A – Chocolate: refinado, mezclado, templado, moldeo y enfriamiento.", "cap1"),
  N("Línea B – Manteca de cacao: prensado, templado y moldeo.", "cap1"),
  N("Línea C – Cocoa en polvo: molienda, tamizado, mezclado (Tradicional, Mocca y Chai) y dosificado.", "cap1"),
  N("Empaque y despacho: envasado al vacío, sellado, etiquetado y almacenamiento.", "cap1"),
  N("Control de calidad (granulometría, temperaturas), mantenimiento preventivo y registros de producción.", "cap1"),
  P("**Contenido – Módulo 2:**", { before: 80, after: 40 }),
  N("Operación segura de los equipos e inocuidad alimentaria.", "cap2"),
  N("Derretido y refinado de chocolate en melanger de granito.", "cap2"),
  N("Liofilización de frutas para inclusiones y snacks.", "cap2"),
  N("Grageado de nibs, frutos secos y frutas liofilizadas.", "cap2"),
  N("Sellado y etiquetado; exhibición refrigerada y preparación de chocolate caliente para eventos.", "cap2"),
  N("Mantenimiento preventivo y registros básicos.", "cap2"),
  H2("8.4 Soporte técnico posterior a la adquisición"),
  B(`**Línea directa:** ${TEL} · **Correo:** ${EMAIL}.`),
  B("**Tiempo de respuesta:** 24 horas hábiles para consultas en línea o por teléfono."),
  B("**Asistencia presencial:** cuando sea necesaria durante el primer año, para el aprendizaje del manejo de los equipos y su comprensión a cabalidad."),
);

// ---------- 9. Condiciones ----------
C.push(
  H1("9. CONDICIONES GENERALES Y ESPECIALES"),
  H2("9.1 Condiciones de ejecución"),
  B(`**Plazo:** ${PLAZO.toLowerCase()} desde la Orden de Inicio.`),
  B(`**Lugar de entrega:** Módulo 1, ${M1_LUGAR}; Módulo 2, ${M2_LUGAR}.`),
  B("**Transporte:** a cargo de NUYAAK."),
  B("**Coordinación:** con el Administrador de Contrato u Orden de Compra designado por el MINDEL."),
  B("**Alcance:** la propuesta no incluye obras civiles ni modificaciones estructurales de los inmuebles."),
  H2("9.2 Condiciones de pago"),
  B("**Anticipo:** 30% del monto contratado, contra presentación de la Garantía de Buena Inversión de Anticipo y del plan de inversión (Anexo 1)."),
  B("**Saldo:** contra factura de consumidor final y actas de recepción de los módulos a entera satisfacción, suscritas por el Administrador de Contrato y el contratista."),
  B("**Plazo de pago:** treinta (30) días para empresas calificadas como MYPE (Art. 32 de la Ley MYPE) o el plazo promedio de sesenta (60) días, según corresponda."),
  B("**Retención:** 1% de IVA, por ser el MINDEL agente de retención (Art. 162 del Código Tributario)."),
);

// ---------- 10. Compromisos ----------
C.push(
  H1("10. COMPROMISOS DE NUYAAK, S.A.S. DE C.V."),
  P("Como empresa legalmente constituida y especializada en maquinaria para la industria alimentaria, nos comprometemos a:"),
  N("**ENTREGAR DOS MÓDULOS COMPLETOS Y OPERATIVOS** que cumplan todas las especificaciones técnicas.", "comp"),
  N(`**RESPETAR EL PLAZO** de ${PLAZO.toLowerCase()} para la ejecución completa.`, "comp"),
  N("**PROBAR LOS EQUIPOS** con un especialista en chocolatería y dejarlos funcionando.", "comp"),
  N("**CAPACITAR AL PERSONAL** con dos jornadas teórico-prácticas por módulo.", "comp"),
  N("**BRINDAR SOPORTE TÉCNICO** en línea, por teléfono y presencial durante el primer año.", "comp"),
  N("**GARANTIZAR LA CALIDAD** de todos los equipos y materiales suministrados, con garantía mínima de un año.", "comp"),
  N("**ENTREGAR DOCUMENTACIÓN COMPLETA:** manuales, garantías y fichas técnicas.", "comp"),
  N("**CUMPLIR LAS POLÍTICAS ANTISOBORNO Y DE REGALOS Y BENEFICIOS** del MINDEL.", "comp"),
);

// ---------- 11. Formularios ----------
C.push(H1("11. FORMULARIOS"), P("Se presentan a continuación los formularios requeridos en el Documento de Solicitud de Propuestas, debidamente completados para su firma y sello:"),
  B("F1 – Presentación de la Propuesta Técnica."), B("F2 – Cumplimiento de Especificaciones Técnicas."), B("F3 – Identificación del Proponente."),
  B("F4 – Declaración Jurada de Autorización de Pago (con copias de NIT, tarjeta de IVA y DUI)."), B("F5 – Declaración Jurada de Cumplimiento Legal y Financiero (certificada por notario)."),
  B("F7 – Exención de Presentación de Documentos Legales y/o Solvencias."), B("Anexo 1 – Justificación del Anticipo."));

// ---- Formularios oficiales MINDEL (texto literal; solo se llenan los espacios) ----
const FORMS = require("./forms")({ M1, M2, TOC, img: (k) => fs.readFileSync(path.join(A, k + (k === "logo_mindel" ? ".png" : ".jpg"))), SIZES, CW, PROC, TITULO, money, TOTAL, ANTICIPO });
C.push(...FORMS.children);

const PAGES = fs.existsSync(__dirname + "/toc_pages.json") ? JSON.parse(fs.readFileSync(__dirname + "/toc_pages.json")) : {};
fs.writeFileSync(__dirname + "/toc_entries.json", JSON.stringify(TOC));
const tocParas = TOC.map(([lvl, t]) => new Paragraph({
  children: [new TextRun({ text: t, bold: lvl === 0, size: lvl === 0 ? 21 : 20 }), new TextRun({ text: "\t" + String(PAGES[t] ?? ""), size: 20 })], tabStops: [{ type: TabStopType.RIGHT, position: CW, leader: "dot" }],
  indent: { left: lvl === 0 ? 0 : 360 }, spacing: { before: lvl === 0 ? 100 : 0, after: 30 },
}));
const ti = C.indexOf("__TOC__"); C.splice(ti, 1, ...tocParas);
// =====================================================================
const doc = new Document({
  creator: "NUYAAK, S.A.S. de C.V.",
  title: "Propuesta Técnica y Económica " + PROC,
  description: TITULO,
  features: { updateFields: true },
  comments: { children: [...FORMS.comments, { id: 2, author: "Claude (revisión NUYAAK)", initials: "CL", date: new Date("2026-12-02T09:00:00Z"), children: [new Paragraph({ children: [new TextRun("Verificar este dato: el proveedor declara 5,000 W por molino pulverizador. A 110 V equivale a ~45 A por equipo, una carga muy alta para un tomacorriente. Confirmar en la placa del equipo o con el proveedor (potencia real y voltaje) antes de que el MINDEL dimensione los circuitos C1 y C2.")] })] }, { id: 1, author: "Percy Ac-Pangan", initials: "PA", date: new Date("2026-12-02T03:00:00Z"), children: [new Paragraph({ children: [new TextRun("Es necesario indicar que el MINDEL debe asegurar las mejoras en infraestructura en tiempo, que permita que nuestra empresa logre completar la instalación y puesta en marcha. De lo contrario, a la entrega de los equipos, debemos solicitar el pago complementario, porque no podemos asumir riesgo financiero para cubrir este tiempo, estamos haciendo una propuesta basada en esto, caso contrario debemos solicitar el pago, porque es un costo adicional que no está considerado en esta propuesta, esta propuesta está pensada en que las instalaciones están listas para ser utilizadas.  Buscar el lugar indicado para mencionar esto.")] })] }] },
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 28, bold: true, color: BLUE }, paragraph: { spacing: { before: 120, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, color: BLUE }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 22, bold: true, color: "404040" }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }, { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 270 } } } }] },
      { reference: "bulsm", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 260, hanging: 200 } } } }] },
      ...["num", "notas", "cap1", "cap2", "comp"].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] })),
    ],
  },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 15840 }, margin: { top: 1300, bottom: 1150, left: MARGIN, right: MARGIN, header: 500, footer: 500 } } },
    headers: { default: header }, footers: { default: footer }, children: C,
  }],
});

Packer.toBuffer(doc).then((buf) => {
  const out = process.argv[2] || "/home/claude/build/propuesta.docx";
  fs.writeFileSync(out, buf);
  console.log("OK", out, "TOT1", TOT1, "TOT2", TOT2, "TOTAL", TOTAL, "ANTICIPO", ANTICIPO);
});
