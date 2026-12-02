const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, Header, Footer,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType, PageNumber, PageBreak,
  TableOfContents, LevelFormat, VerticalAlign, TabStopType, HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom, HorizontalPositionAlign, VerticalPositionAlign, TextWrappingType, PositionalTab, PositionalTabAlignment, PositionalTabRelativeTo, PositionalTabLeader,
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

function firma(extra = []) {
  return [
    spacer(500),
    new Paragraph({ children: [new TextRun("_____________________________________")], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun({ text: REP, bold: true })], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun("Representante Legal")], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun(EMPRESA)], alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
    ...extra,
    new Paragraph({ children: [new TextRun({ text: "(Firma y sello)", italics: true, size: 18, color: "7F7F7F" })], alignment: AlignmentType.CENTER, spacing: { after: 120 } }),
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
  P(`**${EMPRESA}** (${EMP_CORTA}), inscrita en el Registro de Comercio bajo la Matrícula de Empresa No. ${MATRICULA}, tiene como actividad económica principal la **venta al por mayor de maquinaria, equipo, accesorios y partes para la industria de la alimentación**. NUYAAK resultó adjudicada en el proceso **SEI-28/2025-MINDEL**, “Suministro e instalación de un módulo post cosecha y de transformación de chocolate de tablilla en las mancomunidades” (Osicala, Morazán), por lo que conoce los requerimientos técnicos, administrativos y de calidad del MINDEL para este tipo de módulos.`),
  H2("1.1 Contexto"),
  P("En concordancia con la Política de Desarrollo de la Cadena de Cacao de El Salvador, el MINDEL implementa desde 2025 un programa de reforestación productiva con cacao de alto valor en Chalatenango, San Miguel y Morazán, orientado a generar empleo, aumentar el abastecimiento de cacao e impulsar el valor agregado desde el gobierno local. La agregación de valor a los derivados del cacao —chocolate, manteca y cocoa en polvo— permite diversificar la producción, elevar los márgenes de comercialización y posicionar la identidad territorial y los atributos de calidad del cacao salvadoreño."),
  P("Las etapas de derretido, refinado, conchado, atemperado, moldeado, enfriamiento, envasado y conservación determinan atributos como textura, brillo, estabilidad polimórfica, perfil sensorial y vida útil. Por ello, la dotación de equipos apropiados es determinante para asegurar procesos eficientes, inocuos y sostenibles."),
  H2("1.2 Objetivo de la propuesta"),
  P("Suministrar, instalar, poner en marcha y dejar funcionando dos módulos complementarios, con capacitación y soporte posterior a la adquisición:"),
  B("**Módulo 1 – Meanguera, Morazán Norte:** módulo postcosecha y de transformación orientado a la producción de **manteca de cacao** y **cocoa en polvo** (variantes Tradicional, Mocca y Chai), y al refinado y atemperado de chocolate de calidad comercial."),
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
  P("[[COMPLETAR: descripción del inmueble y del territorio (acceso, área disponible en m², estado de la instalación eléctrica 110/220 V, agua y drenaje, coordinación local). Insertar fotografías y, si se cuenta con ellos, planos de distribución.]]"),
  H2("2.2 Módulo 2: Edificio MINDEL, San Salvador"),
  P(`**Ubicación:** ${M2_LUGAR}.`),
  P("[[COMPLETAR: descripción del espacio asignado en el edificio MINDEL (área, tomacorrientes disponibles, ubicación de exhibición y de eventos promocionales). Insertar fotografías si se cuenta con ellas.]]"),
  H2("2.3 Requerimientos de energía por módulo"),
  P("Con base en las fichas técnicas de los equipos ofertados, se identificaron los siguientes requerimientos, que serán verificados y acomodados como parte de la instalación (Especificaciones Técnicas: “Verificación y acomodación del requerimiento de energía según el equipo específico a proveer”).", { keepNext: true }),
  H3("Módulo 1 – Meanguera"),
  loadTable(loadsM1),
  spacer(80),
  P("Los molinos pulverizadores (5,000 W) y las prensas de aceite (hasta 3,000 W) son las cargas de mayor demanda del Módulo 1; se instalarán en circuitos independientes con protección térmica dimensionada para cada equipo, para evitar disparos de protecciones y sobrecalentamiento del cableado.", { before: 80 }),
  H3("Módulo 2 – Edificio MINDEL"),
  loadTable(loadsM2),
);

// ---------- 3. Proceso ----------
C.push(
  H1("3. PROCESO PRODUCTIVO Y USO DE LOS EQUIPOS"),
  H2("3.1 Módulo 1: línea de producción de manteca y cocoa en polvo"),
  P("El módulo parte de la recepción de **licor de cacao** (pasta pura de cacao) y separa sus dos componentes —la grasa natural (manteca) y la materia sólida (torta)— para procesarlos en dos líneas. Cada etapa se respalda con un equipo ofertado:"),
  table([2300, 4740, 2800], [
    ["Etapa", "Descripción", "Equipo (renglón)"],
    [{ c: "**Recepción y fundido**", o: { span: 1 } }, "Pesaje del licor de cacao y fundido controlado a temperatura uniforme, sin quemar.", "Básculas (4), derretidoras (7)"],
    ["**Prensado**", "Separación de la manteca y la torta de cacao con control de temperatura de 100 a 300 °C y extracción de hasta 60%.", "Prensas de aceite (18)"],
    [{ c: "**LÍNEA A – MANTECA DE CACAO**", o: { span: 3, fill: LIGHT } }],
    ["**Filtrado y atemperado**", "Filtrado de la manteca líquida y atemperado para una cristalización estable.", "Atemperadora SAGA5 (21), termómetros (22)"],
    ["**Moldeo y envasado**", "Moldeo en policarbonato sobre mesa de granito; envasado y sellado hermético.", "Mesa de granito (3), moldes (21), envasadora al vacío (9)"],
    ["**Etiquetado y almacenaje refrigerado**", "Etiquetado con especificaciones, lote y vencimiento; solidificación y conservación en frío.", "Etiquetadora (11), cámara de refrigeración (5)"],
    [{ c: "**LÍNEA B – COCOA EN POLVO**", o: { span: 3, fill: LIGHT } }],
    ["**Trituración y molienda fina**", "La torta se rompe en trozos y se muele a alta velocidad hasta un polvo extrafino y homogéneo (50–300 mesh).", "Molinos pulverizadores (17)"],
    ["**Tamizado**", "Eliminación de grumos y uniformidad de partícula antes de mezclar y envasar.", "Zaranda vibratoria (19)"],
    ["**Mezcla con ingredientes**", "Formulación de las variantes Tradicional, Mocca (café) y Chai (jengibre, canela, clavo, cardamomo).", "Mezcladora de polvos (14), básculas (4)"],
    ["**Envasado, sellado y etiquetado**", "Dosificación por peso en bolsas o botes, sellado con código de lote y etiquetado por sabor e información nutricional.", "Dosificadora (8), selladora (20), etiquetadora (11)"],
    ["**Almacenaje**", "Estiba en almacén seco y fresco, lista para distribución.", "Estantes (2), clavijeros (1)"],
    [{ c: "**APOYO A TODO EL PROCESO**", o: { span: 3, fill: LIGHT } }],
    ["**Refinado de chocolate**", "Refinado de licor con ingredientes hasta 15–18 micras para chocolate de calidad comercial.", "Molino refinador Alpha 25 (16)"],
    ["**Control de calidad**", "Medición de espesor de tortas, granulometría y temperaturas de proceso.", "Micrómetros (15), termómetros (22)"],
    ["**Higiene y ambiente**", "Lavado de manos con activación de pedal y climatización de las áreas de proceso y moldeo.", "Estación de lavado (10), aire acondicionado (6), mesas (12, 13)"],
  ], { header: true }),
  H2("3.2 Módulo 2: transformación de chocolate para desarrollo y promoción"),
  P("El módulo del edificio MINDEL está orientado a la formación práctica, la producción demostrativa y los eventos promocionales, con una línea compacta que permite mostrar el proceso completo y elaborar productos de alto valor:"),
  table([2300, 4740, 2800], [
    ["Etapa", "Descripción", "Equipo (renglón)"],
    ["**Derretido y refinado**", "Fundido de chocolate o licor y refinado en lotes de 3 a 4.5 kg con rodillos de granito (~15 micras).", "Derretidora (2), refinadora ABI 10 (4)"],
    ["**Grageado**", "Recubrimiento de nibs, semillas, frutos secos o frutas liofilizadas con chocolate o azúcar.", "Grageadora (1)"],
    ["**Liofilizado**", "Deshidratación por congelación de frutas locales para inclusiones, snacks y productos diferenciados.", "Liofilizadora Harvest Right (8)"],
    ["**Bebidas para eventos**", "Preparación y servicio continuo de chocolate caliente (hasta 80 tazas).", "Máquina de chocolate caliente (6)"],
    ["**Empaque y exhibición**", "Sellado, etiquetado y exhibición refrigerada de los productos para promoción y venta.", "Selladora (3), etiquetadora (5), cámara de frío (7)"],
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
  B("Instalación del aire acondicionado de 36,000 BTU con su circuito 220 V y hasta 15 m de tubería sobre pared."),
  B("Acomodación eléctrica sencilla en tomacorriente para la mezcladora de polvos."),
  H2("5.2 Fontanería y estación de lavado de manos"),
  B("Instalación de la estación de lavado de manos con activación de pedal, conexión de agua y desagüe, y colocación de dispensadores y basurero."),
  H2("5.3 Instalación de equipos y mobiliario"),
  B("Transporte, descarga y ubicación de equipos y mobiliario en cada módulo según el flujo de proceso; el transporte es responsabilidad de NUYAAK."),
  B("Nivelación, armado y conexión de cada equipo; instalación de la liofilizadora con su bomba de vacío, mangueras y aceite."),
  B("Puesta en marcha y prueba de cada equipo con materia prima, a cargo de un especialista en chocolatería."),
  H2("5.4 Rótulos de identificación"),
  B("Un rótulo por módulo de **150 cm de ancho por 75 cm de alto**, elaborado con el arte que proporcione el MINDEL (“Programa de Reforestación Productiva con Cacao de Alto Valor – Módulo Post Cosecha y Transformación de Cacao”), instalado en un lugar visible."),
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
  N("Fundido, prensado y separación de manteca y torta de cacao.", "cap1"),
  N("Filtrado, atemperado, moldeo y conservación de manteca de cacao.", "cap1"),
  N("Molienda, tamizado y formulación de cocoa en polvo (Tradicional, Mocca y Chai).", "cap1"),
  N("Refinado de chocolate, dosificación, envasado, sellado y etiquetado.", "cap1"),
  N("Control de calidad (granulometría, temperaturas), mantenimiento preventivo y registros de producción.", "cap1"),
  P("**Contenido – Módulo 2:**", { before: 80, after: 40 }),
  N("Operación segura de los equipos e inocuidad alimentaria.", "cap2"),
  N("Derretido y refinado de chocolate en melanger de granito.", "cap2"),
  N("Grageado de nibs, semillas y frutas.", "cap2"),
  N("Liofilización de frutas para inclusiones y snacks.", "cap2"),
  N("Preparación de chocolate caliente para eventos; empaque, etiquetado y exhibición.", "cap2"),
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

// F1
C.push(
  formTitle("F1. Formulario de Presentación de la Propuesta Técnica"),
  P("El abajo firmante, declaro que:"),
  P(`He leído y examinado el Documento de Solicitud de Propuestas No. **${PROC}** para la contratación de: “${TITULO}” y no tengo reserva con respecto a la(s) Enmienda(s) No.: [[COMPLETAR: número y fecha de cada enmienda o adenda, o “ninguna”]].`),
  P("(a) Ofrezco proporcionar lo acordado conforme al Documento de Solicitud de Propuesta y al cumplimiento del literal “J” sobre las ESPECIFICACIONES TÉCNICAS Y CONDICIONES DE LA PROPUESTA de la Sección II – Condiciones Especiales de la Contratación, forma y lugar de entrega especificados en este."),
  P("(b) El detalle de la propuesta es:"),
  table([1300, 5040, 1300, 2200], [
    ["ÍTEM / LOTE", "DESCRIPCIÓN DEL ENTREGABLE", "CANTIDAD", "PLAZO DE ENTREGA"],
    ["1", "Suministro e instalación de módulo postcosecha y de transformación de chocolate (Módulo 1: Morazán Norte, Meanguera) y suministro e instalación de módulo de transformación de chocolate para desarrollo y promoción institucional (Módulo 2: San Salvador, San Jacinto, Edificio MINDEL)", "1 unidad (lote completo)", "60 días hábiles a partir de la Orden de Inicio"],
  ], { header: true }),
  P("(c) La propuesta será válida desde la fecha establecida como fecha límite para presentación de las propuestas, conforme a lo establecido en las Instrucciones a los Proponentes, y tendrá una validez de **cuarenta y cinco (45)** días calendario.", { before: 120 }),
  P("(d) Si nuestra propuesta es aceptada, nos comprometemos a obtener y presentar la Garantía de Cumplimiento Contractual en el periodo establecido en el documento de solicitud."),
  P("(e) Mi representada no tiene conflictos de intereses conforme a las Instrucciones a los Proponentes."),
  P("(f) Entendemos que, de haber errores aritméticos en la propuesta, aceptamos que se corrijan."),
  P("(g) Entendemos que esta propuesta, junto con su Notificación de Adjudicación, será vinculante entre nosotros hasta que se suscriba un documento formal."),
  P("(h) Entendemos que ustedes aplicarán los criterios de evaluación establecidos en el documento de solicitud."),
  P(FECHA + ".", { before: 120 }),
  ...firma(),
);

// F2
const f2rows = [["N°", "Especificaciones técnicas requeridas del servicio", "Cant", "Especificaciones técnicas ofertadas del servicio"]];
const f2mod = (label, items) => {
  f2rows.push([{ c: `**${label}**`, o: { span: 4, fill: LIGHT } }]);
  items.forEach((it) => f2rows.push([
    { c: String(it.n), o: { align: AlignmentType.CENTER, size: 17 } },
    { c: it.req, o: { size: 16 } },
    { c: String(it.qty), o: { align: AlignmentType.CENTER, size: 17 } },
    { c: [`**${it.name}**`, `Marca / línea: ${it.brand}. Cantidad: ${it.qty}.`, ...it.of.map((t) => "• " + t), "**CUMPLE**"], o: { size: 16 } },
  ]));
};
f2mod("Módulo 1: Morazán Norte, Meanguera", M1);
f2mod("Módulo 2: San Salvador, San Jacinto, Edificio MINDEL", M2);
f2rows.push([{ c: "**Instalación completa de los módulos**", o: { span: 4, fill: LIGHT } }]);
f2rows.push(["", { c: "Verificación y acomodación del requerimiento de energía según el equipo específico a proveer.", o: { size: 16 } }, "", { c: "Se verifican tableros y tomacorrientes 110/220 V en ambos módulos y se acomodan circuitos según voltaje y potencia de cada equipo, con circuitos dedicados para molinos pulverizadores, prensas, aire acondicionado, cámara de refrigeración y liofilizadora (secciones 2.3 y 5.1). **CUMPLE**", o: { size: 16 } }]);
f2rows.push(["", { c: "Entrenamiento en el uso y manejo de los equipos adquiridos, según los manuales a entregar.", o: { size: 16 } }, "", { c: "Dos jornadas teórico-prácticas por módulo (16 horas por módulo, hasta 15 participantes) impartidas por especialista en chocolatería, con entrega de manuales de uso; soporte en línea, por teléfono y presencial (sección 8). **CUMPLE**", o: { size: 16 } }]);
f2rows.push(["", { c: "Visita de inspección del área a equipar (no obligatoria). De no hacerlo, los ofertantes no podrán alegar desconocimiento de las características del lugar.", o: { size: 16 } }, "", { c: "NUYAAK acepta las condiciones de los sitios y asume la responsabilidad de las características del lugar para la instalación. **ACEPTADO**", o: { size: 16 } }]);
f2rows.push(["", { c: "Cada módulo deberá estar debidamente identificado con un rótulo (MINDEL proporcionará el arte). Medidas de 150 cm de ancho por 75 cm de alto.", o: { size: 16 } }, "2", { c: "Un rótulo de 150 cm x 75 cm por módulo, con el arte proporcionado por el MINDEL, instalado en lugar visible. **CUMPLE**", o: { size: 16 } }]);
C.push(
  formTitle("F2. Formulario de Cumplimiento de Especificaciones Técnicas"),
  P(`Lugar y fecha de firma: ${FECHA}.`, { align: AlignmentType.RIGHT }),
  P("Estimados Señores:", { after: 0 }), P("**MINISTERIO DE DESARROLLO LOCAL**"),
  P(`Referencia del proceso de compra No. **${PROC}** denominado: “${TITULO}”.`),
  P(`Yo, **${REP}**, de [[COMPLETAR: edad]] años de edad, Ingeniera en Gestión Ambiental, del domicilio de San Salvador, departamento de San Salvador, con Documento Único de Identidad y Número de Identificación Tributaria homologado 05036091-3, actuando en calidad de Representante Legal de la Sociedad **${EMP_CORTA}**, de nacionalidad salvadoreña, del domicilio de San Salvador, departamento de San Salvador, con Número de Identificación Tributaria ${NIT}; en la calidad en que comparezco atentamente MANIFIESTO: Que con el objeto de participar en el proceso de compra por SUBASTA INVERSA Número ${PROC} denominado “${TITULO}”, en nombre de mi representada presentamos detalle de lo solicitado:`),
  P("**Cumplimiento de Especificaciones Técnicas y Condiciones Solicitadas**", { align: AlignmentType.CENTER }),
  table([480, 3640, 680, 5040], f2rows, { header: true, cantSplit: true }),
  spacer(120),
  P("**CONDICIONES DE LA OFERTA:**", { keepNext: true }),
  P(`**PLAZO DE EJECUCIÓN:** ${PLAZO} a partir de la fecha establecida en la Orden de Inicio.`, { keepNext: true }),
  P("**VALIDEZ DE LA OFERTA:** CUARENTA Y CINCO (45) DÍAS CALENDARIO contados a partir de la fecha de presentación de la oferta.", { keepNext: true }),
  P(`**MONTO TOTAL OFERTADO (IVA INCLUIDO):** ${money(TOTAL)}`, { keepNext: true }),
  ...firma(),
);

// F3
C.push(
  formTitle("F3. Formulario para la Identificación del Proponente"),
  table([600, 4000, 5240], [
    ["N°", "Concepto", "Información"],
    ["1", "Nombre del oferente", EMP_CORTA],
    ["2", "Tipo de empresa (indique clase)", "Sociedad por Acciones Simplificada de Capital Variable (S.A.S. de C.V.)"],
    ["3", "Clasificación del oferente", "Micro empresa (  )   Pequeña empresa ( X )   Mediana empresa (  )   Gran empresa (  )"],
    ["4", "Fecha de establecimiento / creación de la sociedad", "20 de marzo de 2025"],
    ["5", "Dirección", "29 Avenida Norte #1130, Colonia Buenos Aires, Distrito de San Salvador, Municipio de San Salvador Centro, San Salvador"],
    ["6", "Teléfonos", TEL],
    ["7", "Nombre del Representante Legal", REP.toUpperCase()],
    ["8", "No. de documento del Representante Legal (DUI)", "DUI 05036091-3"],
    ["9", "No. NIT del Representante Legal", "05036091-3"],
    ["10", "No. NIT de la Sociedad", NIT],
    ["11", "Nombre de la persona de contacto", CONTACTO.toUpperCase()],
    ["12", "Teléfonos", `${TEL}, ${TEL2}`],
    ["13", "Correo electrónico (para recibir notificaciones)", EMAIL],
  ], { header: true }),
  ...firma(),
);

// F4
C.push(
  formTitle("F4. Formulario de Declaración Jurada de Autorización de Pago"),
  P("**AUTORIZACIÓN DE PAGO**", { align: AlignmentType.CENTER }),
  P("Pago por transferencia nacional, la cuenta a declarar es la siguiente:"),
  table([3000, 2400, 1100, 1100, 2240], [
    ["Nombre de la cuenta", "Número de cuenta", "Corriente", "De ahorro", "Nombre del banco"],
    ["NUYAAK SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE", "023-301-00-005670-9", { c: "X", o: { align: AlignmentType.CENTER } }, "", "Banco Cuscatlán de El Salvador, S.A."],
  ], { header: true }),
  P("Pago por transferencia internacional: **No aplica.**", { before: 160 }),
  P("Pagos por cheque NO NEGOCIABLE, nombre de la entidad jurídica a quien se emitirá el cheque:"),
  table([CW], [["NUYAAK SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE"]]),
  P("**Anexos:**", { before: 160 }),
  B("Copia simple del NIT de la Sociedad."), B("Copia simple de la Tarjeta de IVA de la Sociedad."), B("Copia simple del DUI del Representante Legal."),
  ...firma(),
);

// F5
const F5 = [
  `En la ciudad de San Salvador, a las [[hora]] horas del día [[día]] de diciembre de dos mil veintiséis. Ante mí, [[nombre del Notario]], Notario, del domicilio de [[domicilio del Notario]], comparece **${REP.toUpperCase()}**, de [[edad en letras]] años de edad, Ingeniera en Gestión Ambiental, del domicilio de San Salvador, departamento de San Salvador, a quien no conozco pero identifico por medio de su Documento Único de Identidad y Número de Identificación Tributaria homologado cero cinco cero tres seis cero nueve uno – tres; quien actúa en su calidad de Representante Legal de **NUYAAK, SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE**, que se abrevia NUYAAK, S.A.S. DE C.V., del domicilio de San Salvador Centro, departamento de San Salvador, con Número de Identificación Tributaria ${NIT}; personería que más adelante relacionaré, por lo que, en el carácter en que actúa ME DICE: Que la información proporcionada en el proceso de compra por SUBASTA ELECTRÓNICA INVERSA, con número **${PROC}** para la contratación de “${TITULO}”, es la expresión de la verdad, por lo que asume la responsabilidad legal correspondiente; y en el carácter en que comparece BAJO JURAMENTO DECLARA:`,
  "I) Que en nombre de su representada confirma que ENTIENDE Y ACEPTA PLENAMENTE el contenido del Documento de Solicitud de la SUBASTA ELECTRÓNICA INVERSA, aclaraciones, adendas y/o enmiendas si las hubieran y demás documentos generados relacionados con la misma y se obliga a cumplir fielmente los requisitos exigidos en dichos documentos, entendiendo y comprendiendo su texto. En caso de ser adjudicado se obliga a continuar respetando los documentos antes descritos y los que se deriven de la adjudicación y contratación. Asimismo, declara que su oferta se ajusta fielmente a ellos y por lo tanto el contenido de la oferta y los documentos que la componen, no adolecen de falsedad material o ideológica, ya que la información proporcionada en la oferta presentada, es la expresión de la verdad, por lo que asume la responsabilidad legal correspondiente.",
  "II) Que su representada se SOMETE AL PROCESO DE SELECCIÓN y por tanto acepta el plazo, la forma y trámite del pago y demás términos y condiciones establecidos en la misma.",
  "III) Que su representada NO SE ENCUENTRA INCAPACITADA A PARTICIPAR según lo establecido en el artículo veinticuatro de la Ley de Compras Públicas en el proceso de compra, por lo que su representada no se encuentra en ninguna de las siguientes circunstancias: a) Haber sido condenado anteriormente mediante sentencia firme por delitos contra la hacienda pública, corrupción, cohecho activo, tráfico de influencias y los contemplados en la Ley Contra el Lavado de Dinero y de Activos; mientras no hayan sido habilitados en sus derechos por la comisión de esos ilícitos; b) Haber sido declarado en estado de suspensión de pagos de sus obligaciones o declarado en quiebra o concurso de acreedores, siempre que no esté rehabilitado; c) Haberse extinguido por parte de cualquier institución de la Administración Pública, incluyendo la Dirección Nacional de Obras Municipales, mediante caducidad por causa imputable al contratista, un contrato celebrado u orden de compra durante los últimos cinco años contados a partir de la referida extinción; d) Estar insolvente en el cumplimiento de las obligaciones fiscales, municipales, previsionales y de seguridad social; e) Haber incurrido en falsedad material o ideológica al proporcionar la información requerida de acuerdo a esta Ley; f) Ser persona jurídica extranjera y no estar legalmente constituida de conformidad con las normas de su propio país, o no haber cumplido con las disposiciones de la legislación nacional aplicables para su ejercicio o funcionamiento; g) Encontrarse inhabilitado en el Registro de Sanciones publicado en el Sistema Integrado de Compras Públicas como se describe en el artículo ciento ochenta y uno de la Ley de Compras Públicas.",
  "IV) Que no incurre en ninguno de los siguientes impedimentos para ofertar y contratar establecidos en el artículo veinticinco de la Ley de Compras Públicas: a) Que sean funcionarios públicos de elección popular o de segundo grado, ya sea electos, nombrados o designados en dicho cargo, directores, titulares o miembros de consejos directivos, juntas de gobiernos o cuerpos colegiados de instituciones oficiales autónomas o miembros de juntas directivas de las sociedades donde tenga participación el Estado, así como aquellos servidores públicos que manejen fondos e información confidencial; así como las personas jurídicas en las que las personas indicadas en este literal, ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales, en cualquier institución de la administración pública; b) Que sean empleados públicos tales como jefaturas, asesores, gerentes, y demás con poder de decisión o cargo de confianza, ni las personas jurídicas en las que aquellos ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales o en las que exista cualquier vínculo de interés con dichos servidores públicos, en cualquier institución de la administración pública; c) Que sean el cónyuge o conviviente, y las personas que tuvieren vínculo de parentesco hasta el segundo grado de afinidad y cuarto de consanguinidad, con los funcionarios y empleados públicos comprendidos en los literales a) y b) antes descritos, no podrán ofertar en ninguna institución, tampoco las personas jurídicas en las que aquellos ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales; d) Ser empleados o servidores públicos que ostenten cargos no comprendidos a los que se refiere el literal b), no podrán ofertar en su misma institución, ni el cónyuge o conviviente, ni las personas que tuvieren vínculo de parentesco hasta el segundo grado de afinidad y cuarto de consanguinidad, ni las personas jurídicas en las que ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales; e) Que sean de las personas naturales o jurídicas que, en relación con procesos de contratación, hayan sido sancionadas judicial o administrativamente, inhabilitados o incapacitados por la extinción contractual por caducidad por cualquier institución de la administración pública, por el plazo que dure la sanción, inhabilitación o incapacidad. Que no están impedidos para contratar con las instituciones públicas, ni ser de las personas naturales o jurídicas que se encuentren en la lista de individuos o entidades asociadas o que pertenecen a organizaciones terroristas, elaboradas por una autoridad nacional o extranjera vinculante para el Estado salvadoreño; o quien haya sido sometido a proceso o condena por cometer actos de terrorismo; lo anterior será conforme a lo establecido en la Ley Contra el Lavado de Dinero y de Activos; f) Ser de las personas naturales o jurídicas que hayan tenido relación de control por administración o propiedad, con las personas a las que se refiere el literal anterior al momento de su incumplimiento, o que conformen posterior a la imposición de la sanción o extinción por caducidad, una persona jurídica en la cual ellos tengan la calidad de representante legal, socio, accionista o cualquier otro vínculo, esta última persona jurídica también estará impedida para ofertar o contratar con toda la administración pública. Que entiende que los impedimentos anteriores se extienden también a las subcontrataciones. Que entiende además que las restricciones previstas para las personas jurídicas antes establecidas no serán aplicables en los casos que el Estado sea el accionista o cuando la participación de los socios o accionistas particulares antes establecidos, no exceda del cero punto cero cinco por ciento (0.05%). Que además entiende que tampoco serán aplicables a las personas jurídicas, en las que la Dirección Nacional de Obras Municipales participe como accionista.",
  "V) Que en caso de resultar adjudicada, tiene la capacidad para contratar y cumplir con las obligaciones que se deriven de este proceso de contratación, especialmente a suministrar el bien, servicio u obra cumpliendo con las especificaciones técnicas requeridas que se pacten en el contrato u orden de compra respectiva; en caso contrario se comprobare por la Institución Contratante incumplimiento contractual; reconoce y acepta que la institución iniciará el procedimiento sancionatorio que corresponda, a fin de imponer las sanciones a particulares definidas en el Capítulo II del Título X de la Ley de Compras Públicas.",
  "VI) Que NUYAAK SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE no ha constituido acuerdos anticompetitivos con uno, varios o todos los demás ofertantes que participan en el presente proceso, que constituyan violación al Literal c) del Artículo Veinticinco de la Ley de Competencia; que tampoco incurre en ninguna de las prohibiciones del artículo veintiséis de la Ley de Compras Públicas relativa a prácticas anticompetitivas.",
  "VII) Que en nombre de su representada denominada NUYAAK SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE declara que no emplea a niñas, niños y adolescentes por debajo de la edad mínima de admisión al empleo y se cumple con la normativa que prohíbe el trabajo infantil y de protección de la persona adolescente trabajadora.",
  "VIII) CUMPLIMIENTO DE LA POLÍTICA ANTISOBORNO. Que, en nombre de mi representada declaro dar cumplimiento a la POLÍTICA ANTISOBORNO DEL MINDEL, por medio de la cual se afirma el compromiso en desarrollar las medidas necesarias para prevenir, detectar y reaccionar ante actos relacionados con el soborno, y fomentar la cultura de cumplimiento de la normativa antisoborno aplicable. Que el MINDEL ha declarado CERO TOLERANCIA ANTE CUALQUIER MODALIDAD DE SOBORNO, en la interacción con socios de negocios, partes interesadas en el marco de la gestión institucional, con estricto cumplimiento a las leyes, reglamentos, normativa nacional e internacional aplicable en materia de antisoborno. El incumplimiento a lo establecido en la política, por parte de cualquier persona sujeta a la misma tendrá como consecuencia la aplicación del régimen sancionatorio respectivo y cuando corresponda se derivará a las instancias competentes.",
  "IX) Declara que el precio de la oferta no es producto de ningún tipo de acuerdo con otro ofertante, siendo un precio establecido individualmente por el ofertante.",
  "X) Asimismo declaro que: a) me encuentro solvente de mis obligaciones tributarias, municipales, de seguridad social y previsional, y no poseo ninguna deuda o responsabilidad que me impida o genere problemas para cumplir mis obligaciones contractuales o de suministro; por tanto, no tengo problemas de liquidez ni de endeudamiento alguno y tengo la capacidad para ofertar. Que además en caso de resultar adjudicado/a, tengo la capacidad para contratar y cumplir con las obligaciones que se deriven de este proceso de contratación, especialmente a suministrar el bien, servicio u obra cumpliendo con las especificaciones técnicas y condiciones requeridas y que se pacten en el contrato u orden de compra respectiva; b) No tengo ningún juicio vigente contra Instituciones del Estado y tampoco tengo reclamos judiciales en mi contra por acciones incoadas en la ejecución de Garantías o Fianzas otorgadas por terceros como deudor/a solidario/a en las obligaciones que haya contraído en el ejercicio de mis actividades y c) Me comprometo a proporcionar y actualizar toda la información que la institución estime pertinente en relación a aspectos legales, financieros, técnicos o referente a la ubicación, medios de contacto, clasificación, sanciones, entre otros, en los plazos y condiciones que establezca la Ley de Compras Públicas, su reglamento y la DINAC.",
  "XI) El compareciente me dice que la anterior declaración es verdadera y que conoce la responsabilidad en que puede incurrir por existir falsedad en la misma y por tanto autoriza a la institución contratante para que verifique la autenticidad de todos los datos contenidos en esta declaración, así como la documentación legal, técnica, administrativa y financiera o cualquier otra requerida y presentada en nombre de mi representada, a fin de comprobar que no se hubiere alterado con la intención de que NUYAAK SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE resulte favorecida con la adjudicación. Caso contrario, autoriza a la institución contratante a iniciar las acciones legales correspondientes; entre estas, rechazar la propuesta de pleno derecho, revocar la adjudicación que se hubiere otorgado y dar por terminado el contrato, en caso de que se hubiere suscrito, sin responsabilidad alguna para el MINDEL a quien exime desde ya por medio de este documento.",
  "Yo, el o la suscrito (a) Notario doy fe de ser legítima y suficiente la personería con que actúa la compareciente en representación de NUYAAK SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE, por haber tenido a la vista: [[RELACIONAR PERSONERÍA: Formulario de Constitución de Sociedades inscrito en el Registro de Comercio, Matrícula de Empresa No. 2025121773 (renovación vigente), NIT y Tarjeta de IVA]]. Así se expresó la compareciente en la calidad en que actúa, a quien le expliqué los efectos legales de esta Declaración Jurada que consta de [[número]] hojas útiles y que se la hube leído íntegramente en un solo acto ininterrumpido, ratifica su contenido por estar redactada conforme a su voluntad y firmamos. DOY FE.",
];
C.push(formTitle("F5. Declaración Jurada de Cumplimiento Legal y Financiero"), ...F5.map((t) => P(t, { run: { size: 20 }, after: 100 })), ...firma([new Paragraph({ children: [new TextRun({ text: "Firma y sello del Notario: ______________________________", size: 20 })], alignment: AlignmentType.CENTER, spacing: { before: 300 } })]));

// F7
C.push(
  formTitle("F7. Carta de Exención de Presentación de Documentos Legales y/o Solvencias"),
  P(`Lugar y fecha: ${FECHA}.`, { align: AlignmentType.RIGHT }),
  P("Señores", { after: 0 }), P("**MINISTERIO DE DESARROLLO LOCAL**", { after: 0 }), P("Presente.", { after: 200 }),
  P(`La suscrita, por este medio hago constar que para el proceso de compra con referencia número **SEI-28/2025-MINDEL** denominado “Suministro e instalación de un módulo post cosecha y de transformación de chocolate de tablilla en las mancomunidades”, entregué copias de documentos legales con las que acredito la personería con la que actúo en nombre de **${EMPRESA}**; así como solvencias de las obligaciones tributarias, de seguridad social, previsional y municipal, las que se encuentran aún vigentes. Por lo que solicito se me exonere de la presentación de esta documentación en el proceso de compra con referencia número **${PROC}** denominado “${TITULO}”, por haberse presentado anteriormente en su institución.`),
  P("Todo lo anterior en cumplimiento a lo establecido en el Art. 99 inciso tercero de la Ley de Compras Públicas; y el principio de antiformalismo y eliminación de requisitos innecesarios regulados en los artículos 3 y 4 de la Ley de Procedimientos Administrativos."),
  P("Sin otro particular,"),
  ...firma([new Paragraph({ children: [new TextRun("DUI No. 05036091-3")], alignment: AlignmentType.CENTER, spacing: { after: 0 } })]),
);

// Anexo 1
const ant = [
  ["Compra de equipos especializados de importación: molino refinador CocoaTown Alpha 25, atemperadora CocoaTown SAGA5 y refinadora CocoaTown ABI 10", 25100, "Equipos de fabricación extranjera con pago anticipado al fabricante; son la ruta crítica del cronograma (Fase 2)."],
  ["Flete internacional, seguro y desaduanaje de los equipos importados", ANTICIPO - 25100, "Traslado de los equipos hasta El Salvador dentro del plazo de ejecución."],
];
C.push(
  formTitle("ANEXO 1. Justificación del Anticipo"),
  P(`${FECHA}.`, { align: AlignmentType.RIGHT }),
  P("Señores", { after: 0 }), P("**MINDEL**", { after: 0 }), P("Presente.", { after: 200 }),
  P(`Atentamente presentamos a ustedes el listado y la justificación de las inversiones que se realizarán con el anticipo del treinta por ciento (30%) del monto contratado en el proceso **${PROC}**, referente a: “${TITULO}”.`),
  table([4200, 1700, 3940], [
    ["Concepto", "Monto", "Justificación"],
    ...ant.map(([c, m, j]) => [c, { c: money(m), o: { align: AlignmentType.RIGHT } }, j]),
    [{ c: "**TOTAL**", o: { fill: GREY } }, { c: `**${money(ANTICIPO)}**`, o: { align: AlignmentType.RIGHT, fill: GREY } }, { c: "30% del monto ofertado. Se ajustará al 30% del monto final adjudicado.", o: { fill: GREY } }],
  ], { header: true }),
  P("Todos los pagos realizados con estas actividades se realizarán antes de que se haga efectivo el pago de la primera estimación que presentemos a cobro. El anticipo será respaldado con la Garantía de Buena Inversión de Anticipo por el cien por ciento (100%) de su valor.", { before: 160 }),
  ...firma(),
);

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
