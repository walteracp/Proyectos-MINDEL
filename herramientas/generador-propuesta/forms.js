// Formularios SEI-18/2026-MINDEL transcritos LITERALMENTE del archivo oficial
// "FORMULARIOS A EDITAR Y PRESENTAR.pdf". Solo se llenan los espacios en blanco y los
// marcadores [ ]; no se modifica el texto del MINDEL. Lo que queda por completar va resaltado en amarillo.
const {
  Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType, WidthType, BorderStyle,
  ShadingType, VerticalAlign, HeadingLevel, TabStopType, CommentRangeStart, CommentRangeEnd, CommentReference,
} = require("docx");

module.exports = function buildForms(ctx) {
  const { M1, M2, TOC, img, SIZES, CW, PROC, TITULO, money, TOTAL, ANTICIPO } = ctx;
  const REP = "Rosa Lilian Deras Salguero";
  const RAZON = "NUYAAK, SOCIEDAD POR ACCIONES SIMPLIFICADA DE CAPITAL VARIABLE";
  const CORTA = "NUYAAK, S.A.S. DE C.V.";
  const NIT_SOC = "0623-200325-107-1";
  const DUI = "05036091-3";
  const LUGAR_FECHA = "San Salvador, 2 de diciembre de 2026";
  const PLAZO = "SESENTA (60) DÍAS HÁBILES a partir de la fecha establecida en la Orden de Inicio";

  // ---- helpers ----
  // r(text, opts) -> TextRun. f(text) = valor llenado. pend(text) = pendiente (amarillo).
  const r = (text, o = {}) => new TextRun({ text, font: o.font ?? "Calibri", size: o.size ?? 22, bold: o.b, italics: o.i, underline: o.u ? {} : undefined, highlight: o.hl, color: o.color });
  const f = (text, o = {}) => r(text, o);
  const pend = (text, o = {}) => r(text, { ...o, hl: "yellow", b: o.b ?? true });
  const para = (children, o = {}) => new Paragraph({ children, alignment: o.align ?? AlignmentType.JUSTIFIED, spacing: { after: o.after ?? 120, before: o.before ?? 0, line: o.line ?? 276 }, indent: o.indent, keepNext: o.keepNext, pageBreakBefore: o.pb, tabStops: o.tabs });
  const pic = (k, w) => { const [iw, ih] = SIZES[k]; return new ImageRun({ type: k === "logo_mindel" ? "png" : "jpg", data: img(k), transformation: { width: w, height: Math.round(w * ih / iw) }, altText: { title: k, description: k, name: k } }); };
  const mindelHead = (title, opts = {}) => {
    TOC.push([1, title]);
    return [
      new Paragraph({ children: [pic("logo_mindel", 150)], alignment: AlignmentType.CENTER, pageBreakBefore: true, spacing: { after: 80 } }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: title, color: "000000", bold: !!opts.bold, font: opts.font ?? "Calibri", size: 24 })], alignment: opts.align ?? AlignmentType.CENTER, spacing: { before: 0, after: 160 } }),
    ];
  };
  const border = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const cell = (children, w, o = {}) => new TableCell({
    children: (Array.isArray(children) ? children : [children]).map((c) => (c instanceof Paragraph || c instanceof Table) ? c : new Paragraph({ children: Array.isArray(c) ? c : [typeof c === "string" ? r(c, { size: o.size ?? 20, b: o.b, i: o.i }) : c], alignment: o.align ?? AlignmentType.LEFT, spacing: { after: 30, line: 252 } })),
    width: { size: w, type: WidthType.DXA }, borders, columnSpan: o.span, verticalAlign: o.v ?? VerticalAlign.CENTER,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
  });
  const tbl = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows });
  const sigLine = () => para([r("f.* "), r("\t"), r("\t")], { align: AlignmentType.LEFT, after: 0, before: 600 });
  const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [], spacing: { after: 120 } }));

  // Firma estilo MINDEL: f.* ____  ____ / [nombre rep] [sello] / [nombre persona jurídica]
  function firmaMindel(nombreRepPh, nombrePjPh, nota) {
    const out = [
      new Paragraph({ children: [r("f.*"), r("_______________________________________________"), r("\t__________________")], tabStops: [{ type: TabStopType.LEFT, position: 6600 }], spacing: { before: 500, after: 0 } }),
      new Paragraph({ children: [f(REP), r("\t"), r("[sello]", { i: true, u: true })], tabStops: [{ type: TabStopType.LEFT, position: 7200 }], spacing: { after: 0 }, indent: { left: 400 } }),
      new Paragraph({ children: [f(RAZON)], spacing: { after: 160 }, indent: { left: 400 } }),
    ];
    if (nota) out.push(para([r(nota, { i: true, b: nota.startsWith("*[") , u: nota.startsWith("*[") })], { align: AlignmentType.LEFT }));
    return out;
  }

  const C = [];

  // ===================== F1 =====================
  C.push(
    ...mindelHead("F1. Formulario de Presentación de la Propuesta Técnica"),
    para([r("[", { b: true }), r("El Proponente debe completar este formulario de acuerdo con las instrucciones indicadas", { b: true, i: true, u: true }), r("].", { b: true })], { align: AlignmentType.CENTER, after: 240 }),
    para([r("El abajo firmante, declaro que:")]),
    para([
      r("He leído y examinado el Documento de Solicitud de Propuestas No. "), f(PROC, { b: true }), r(" para la contratación de: "),
      r("“SUMINISTRO E INSTALACIÓN DE MODULO POSTCOSECHA Y DE TRANSFORMACIÓN DE CHOCOLATE Y UN SUMINISTRO E INSTALACIÓN DE MÓDULO TRANSFORMACIÓN DE CHOCOLATE PARA DESARROLLO Y PROMOCIÓN INSTITUCIONAL”", { b: true }),
      r(" y no tengo reserva con respecto a la(s) Enmienda(s) N°: "),
      pend("[El proponente deberá Insertar el número y la fecha de emisión de cada enmienda, en caso de existir]", { i: true, u: true, b: false }),
    ], { indent: { firstLine: 500 } }),
    para([r("(a) Ofrezco proporcionar lo acordado conforme al Documento de Solicitud de Propuesta y al cumplimiento del "), r("literal “J” sobre las ESPECIFICACIONES TÉCNICAS Y CONDICIONES DE LA PROPUESTA de la Sección II-", { b: true }), r(" Condiciones Especiales de la Contratación, forma y lugar de Entrega especificados en este.")]),
    para([r("(b) El detalle de la propuesta es:")], { keepNext: true }),
    tbl([1500, 4840, 1500, 2000], [
      new TableRow({ tableHeader: true, children: ["ITEM/ LOTE", "DESCRIPCIÓN DEL ENTREGABLE", "CANTIDAD", "PLAZO DE ENTREGA"].map((h, i) => cell(h, [1500, 4840, 1500, 2000][i], { b: true, align: AlignmentType.CENTER, fill: "D9D9D9", size: 20 })) }),
      new TableRow({ children: [
        cell("1", 1500, { align: AlignmentType.CENTER }),
        cell([`“${TITULO}”. Módulo 1: Morazán Norte, Meanguera. Módulo 2: San Salvador, San Jacinto, Edificio MINDEL.`], 4840, { size: 19 }),
        cell("1 (lote completo)", 1500, { align: AlignmentType.CENTER }),
        cell("60 días hábiles a partir de la Orden de Inicio", 2000, { align: AlignmentType.CENTER }),
      ] }),
    ]),
    para([r("(c) La propuesta será válida desde la fecha establecida como fecha límite para presentación de las propuestas, conforme a lo establecido en las Instrucciones a los Proponentes, y tendrá una validez "), f("cuarenta y cinco (45)", { b: true }), r(" días calendario.")], { before: 120 }),
    para([r("(d) Si nuestra propuesta es aceptada, nos comprometemos a obtener y presentar la Garantía de Cumplimiento Contractual en el periodo establecido en documento de solicitud.")]),
    para([r("(e) No tengo /Mi representada no tiene conflicto/s de interés/es conforme a las Instrucciones a los Proponentes.")]),
    para([r("(f) Entiendo/Entendemos que, de haber errores aritméticos en la propuesta, acepto que se corrijan.")]),
    para([r("(g) Entiendo/Entendemos que esta propuesta, junto con su Notificación de Adjudicación, será vinculante entre nosotros, hasta que se suscriba un documento formal.")]),
    para([r("(h) Entendemos que ustedes aplicaran los criterios de evaluación establecidos en el documento de solicitud.")]),
    ...firmaMindel(null, null, "*[La propuesta deberá estar firmada por la persona natural/ Representante Legal / Apoderado Legal facultado para tal fin, según aplique]"),
  );

  // ===================== F2 =====================
  const W = [420, 4300, 620, 4500];
  const reqCell = (lines, w) => cell(lines.map((l) => new Paragraph({ children: [r(l, { size: 18 })], spacing: { after: 0, line: 240 } })), w, { v: VerticalAlign.TOP });
  const ofCell = (it) => cell([
    new Paragraph({ children: [r(it.name, { b: true, size: 18 })], spacing: { after: 20 } }),
    new Paragraph({ children: [r(`Marca / línea: ${it.brand}. Cantidad: ${it.qty}.`, { size: 18 })], spacing: { after: 20 } }),
    ...it.of.map((t) => new Paragraph({ children: [r("• " + t, { size: 17 })], spacing: { after: 10, line: 235 }, indent: { left: 140, hanging: 140 } })),
    new Paragraph({ children: [r("CUMPLE", { b: true, size: 18 })], spacing: { before: 30, after: 0 } }),
  ], W[3], { v: VerticalAlign.TOP });
  const rows = [
    new TableRow({ tableHeader: true, children: [cell("ESPECIFICACIONES TÉCNICAS REQUERIDAS DEL SERVICIO", W[0] + W[1] + W[2], { span: 3, b: true, align: AlignmentType.CENTER, size: 20 }), cell("ESPECIFICACIONES TÉCNICAS OFERTADAS DEL SERVICIO", W[3], { b: true, align: AlignmentType.CENTER, size: 20 })] }),
  ];
  const modHead = (lines) => {
    rows.push(new TableRow({ children: [cell(lines.map((l) => new Paragraph({ children: [r(l, { size: 22 })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })), W[0] + W[1] + W[2], { span: 3 }), cell("", W[3])] }));
    rows.push(new TableRow({ children: [cell("N.", W[0], { align: AlignmentType.CENTER, size: 18 }), cell("Descripción", W[1], { align: AlignmentType.CENTER, size: 18 }), cell("Cant.", W[2], { align: AlignmentType.CENTER, size: 18 }), cell("", W[3])] }));
  };
  const itemRows = (arr) => arr.forEach((it) => rows.push(new TableRow({ cantSplit: true, children: [cell(String(it.n), W[0], { align: AlignmentType.CENTER, size: 18 }), reqCell(it.form, W[1]), cell(String(it.qty), W[2], { align: AlignmentType.CENTER, size: 18 }), ofCell(it)] })));
  modHead(["Módulo 1: Morazán Norte, Meanguera"]); itemRows(M1);
  modHead(["Módulo 2: San Salvador, San Jacinto", "Edificio MINDEL"]); itemRows(M2);
  const leftBlock = (paras) => cell(paras, W[0] + W[1] + W[2], { span: 3, v: VerticalAlign.TOP });
  const rightBlock = (texts) => cell(texts.map((t) => new Paragraph({ children: Array.isArray(t) ? t : [r(t, { size: 18 })], spacing: { after: 60, line: 240 } })), W[3], { v: VerticalAlign.TOP });
  const lp = (t, o = {}) => new Paragraph({ children: [r(t, { size: 19 })], spacing: { after: o.after ?? 0, line: 250 }, indent: o.indent });
  rows.push(new TableRow({ cantSplit: true, children: [
    leftBlock([lp("Instalación completa de los módulos:", { after: 60 }), new Paragraph({ children: [r("✓", { font: "Segoe UI Symbol", size: 19 }), r("\tVerificación y acomodación del requerimiento de energía según el equipo especifico a proveer.", { size: 19 })], tabStops: [{ type: TabStopType.LEFT, position: 1000 }], spacing: { line: 250, after: 60 }, indent: { left: 1000, hanging: 360 } }), , new Paragraph({ children: [r("✓", { font: "Segoe UI Symbol", size: 19 }), r("\tEntrenamiento en el uso y manejo de los equipos adquiridos, según los manuales a entregar.", { size: 19 })], tabStops: [{ type: TabStopType.LEFT, position: 1000 }], spacing: { line: 250, after: 60 }, indent: { left: 1000, hanging: 360 } })]),
    rightBlock([
      [r("Verificación y acomodación de energía: ", { b: true, size: 18 }), r("se verifican tableros y tomacorrientes 110/220 V en ambos módulos y se acomodan circuitos según voltaje y potencia de cada equipo, con circuitos dedicados para molinos pulverizadores, prensas, aire acondicionado, cámara de refrigeración y liofilizadora. CUMPLE", { size: 18 })],
      [r("Entrenamiento: ", { b: true, size: 18 }), r("dos jornadas teórico-prácticas por módulo (16 horas por módulo, hasta 15 participantes), impartidas por especialista en chocolatería, con entrega de manuales de uso. CUMPLE", { size: 18 })],
    ]),
  ] }));
  rows.push(new TableRow({ cantSplit: true, children: [
    leftBlock([
      lp("De no hacerlo, los ofertantes no podrán alegar desconocimiento"), lp(" de las características del lugar y quedará bajo su responsabilidad."), lp("La visita de inspección no es obligatoria ni constituye"), lp("un requisito indispensable para evaluar la respectiva oferta y"), lp("el traslado al lugar de visita será por cuenta del interesado.", { after: 120 }),
      lp("Cada módulo deberá estar debidamente identificado con un rotulo"), lp("(MINDEL proporcionará el arte)."), lp("Las medidas serán de 150 cm de ancho por 75 cm de alto.", { after: 120 }),
      lp("(Imagen de solo como referencia)", { after: 80 }),
      new Paragraph({ children: [pic("rotulo_ref", 300)], alignment: AlignmentType.CENTER, spacing: { after: 60 } }),
    ]),
    rightBlock([
      [r("Visita de inspección: ", { b: true, size: 18 }), r("NUYAAK, S.A.S. DE C.V. acepta las características del lugar y asume la responsabilidad correspondiente. ACEPTADO", { size: 18 })],
      [r("Rótulos: ", { b: true, size: 18 }), r("dos (2) rótulos, uno por módulo, de 150 cm de ancho por 75 cm de alto, con el arte proporcionado por el MINDEL, instalados en lugar visible. CUMPLE", { size: 18 })],
    ]),
  ] }));

  // Comentario de revisión sobre "SI-" (errata del MINDEL, no se modifica)
  const COMMENT_ID = 0;
  const comments = [{
    id: COMMENT_ID, author: "Claude (revisión NUYAAK)", initials: "CL", date: new Date("2026-12-02T05:00:00Z"),
    children: [
      new Paragraph({ children: [new TextRun("Errata en el formulario oficial del MINDEL: el texto dice “No. SI-” pero el número real del proceso es SEI-18/2026-MINDEL (Subasta Electrónica Inversa), como aparece en la invitación y en el Documento de Solicitud de Propuestas.")] }),
      new Paragraph({ children: [new TextRun("No se modificó el texto del MINDEL; solo se llenó el espacio en blanco con “18”. Revisar antes de presentar.")] }),
    ],
  }];

  C.push(
    ...mindelHead("F2. Formulario de Cumplimiento de Especificaciones Técnicas"),
    para([r("[", { b: true }), r("El Oferente debe completar este formulario de acuerdo con las instrucciones indicadas", { b: true, i: true, u: true }), r("].", { b: true })], { align: AlignmentType.CENTER, after: 240 }),
    para([r("Lugar y fecha de firma: ", { b: true }), f(LUGAR_FECHA)], { align: AlignmentType.RIGHT, after: 200 }),
    para([r("Estimados Señores:")], { after: 160 }),
    para([r("MINISTERIO DE DESARROLLO LOCAL", { i: true })], { after: 0, align: AlignmentType.LEFT }),
    new Paragraph({
      children: [
        r("Referencia del proceso de compra ", { i: true }),
        new CommentRangeStart(COMMENT_ID),
        r("No. SI-", { i: true, hl: "yellow" }), f(" 18", { i: true, hl: "yellow" }), r("/2026-MINDEL", { i: true, hl: "yellow" }),
        new CommentRangeEnd(COMMENT_ID),
        new TextRun({ children: [new CommentReference(COMMENT_ID)] }),
        r(" denominado: ", { i: true }),
        r("“SUMINISTRO E INSTALACIÓN DE MODULO POSTCOSECHA Y DE TRANSFORMACIÓN DE CHOCOLATE Y UN SUMINISTRO E INSTALACIÓN DE MÓDULO TRANSFORMACIÓN DE CHOCOLATE PARA DESARROLLO Y PROMOCIÓN INSTITUCIONAL”", { i: true, b: true }),
      ],
      alignment: AlignmentType.JUSTIFIED, spacing: { after: 240, line: 276 }, indent: { left: 500, hanging: 500 },
    }),
    para([
      r("Yo, "), f(REP), r(", de "), pend("[edad]", { i: true, u: true, b: false }), r(" años de edad, "), f("Ingeniera en Gestión Ambiental"),
      r(", del domicilio de "), f("San Salvador"), r(", departamento de "), f("San Salvador"),
      r(", con Documento Único de Identidad y Número de Identificación Tributaria homologado "), f(DUI),
      r(", actuando en calidad de "), f("Representante Legal"), r(" de la Sociedad "), f(CORTA),
      r(", de nacionalidad de "), f("El Salvador"), r(", del domicilio de "), f("San Salvador"), r(", departamento de "), f("San Salvador"),
      r(", con Número de Identificación Tributaria "), f(NIT_SOC),
      r("; en la calidad en que comparezco atentamente "), r("MANIFIESTO:", { b: true }),
      r(" Que con el objeto de participar en el proceso de compra por "), r("SUBASTA INVERSA", { b: true }), r(" Número "), f(PROC, { b: true }),
      r(" denominado “"), f(TITULO, { b: true }), r("”, en nombre de mi representada presentamos detalle de lo solicitado:"),
    ]),
    para([r("Cumplimiento de Especificaciones Técnicas y Condiciones Solicitadas", { b: true, u: true })], { align: AlignmentType.LEFT, keepNext: true }),
    tbl(W, rows),
    para([r("CONDICIONES DE LA OFERTA:", { b: true, u: true })], { before: 160, keepNext: true, align: AlignmentType.LEFT }),
    para([r("PLAZO DE EJECUCIÓN: [", { b: true, size: 20 }), f(PLAZO, { b: true, size: 20 }), r("].", { b: true, size: 20 })], { keepNext: true, align: AlignmentType.LEFT }),
    para([r("VALIDEZ DE LA OFERTA: CUARENTA Y CINCO (45) DÍAS CALENDARIO", { b: true }), r(" contados a partir de la fecha de presentación de la oferta.")], { keepNext: true }),
    para([r("MONTO TOTAL OFERTADO (IVA INCLUIDO)  US$", { b: true }), f(money(TOTAL).replace("US$ ", ""), { b: true })], { keepNext: true, align: AlignmentType.LEFT }),
    ...blank(5),
  );

  // ===================== F3 =====================
  const F3W = [700, 3700, 5440];
  const f3row = (n, label, val) => new TableRow({ cantSplit: true, children: [cell(n, F3W[0], { i: true, size: 21 }), cell(label, F3W[1], { i: true, size: 21 }), cell(val, F3W[2], { size: 21 })] });
  const lblRuns = (parts) => [new Paragraph({ children: parts.map(([t, o]) => r(t, { i: true, size: 21, ...(o || {}) })), spacing: { after: 0, line: 300 } })];
  const clsW = [1360, 1360, 1360, 1360];
  const clsTable = tbl(clsW, [
    new TableRow({ children: ["", "X", "", ""].map((x, i) => cell(x, clsW[i], { align: AlignmentType.CENTER, b: true, size: 24 })) }),
    new TableRow({ children: [["Micro", "empresa"], ["Pequeña", "empresa"], ["Mediana", "Empresa"], ["Gran", "Empresa"]].map((ls, i) => cell(ls.map((l) => new Paragraph({ children: [r(l, { b: true, i: true, size: 21 })], spacing: { after: 0 } })), clsW[i])) }),
  ]);
  C.push(
    ...mindelHead("F3. Formulario de Identificación del Proponente"),
    tbl(F3W, [
      f3row("1", "Nombre del Oferente:", CORTA),
      new TableRow({ children: [cell("2", F3W[0], { i: true, size: 21 }), cell(lblRuns([["Tipo de empresa "], ["(indique clase):", { b: true }]]), F3W[1]), cell("Sociedad por Acciones Simplificada de Capital Variable (S.A.S. de C.V.)", F3W[2], { size: 21 })] }),
      new TableRow({ children: [cell("3", F3W[0], { i: true, size: 21 }), cell(lblRuns([["Clasificación del Oferente (Colocar una "], ["X", { b: true }], [" en el tamaño de la empresa):"]]), F3W[1]), new TableCell({ children: [clsTable, new Paragraph({ children: [] })], width: { size: F3W[2], type: WidthType.DXA }, borders, margins: { top: 0, bottom: 0, left: 0, right: 0 } })] }),
      f3row("4", "Fecha de establecimiento / Fecha de Creación de la Sociedad:", "20 de marzo de 2025"),
      f3row("5", "Dirección:", "29 Avenida Norte #1130, Colonia Buenos Aires, Distrito de San Salvador, Municipio de San Salvador Centro, San Salvador"),
      f3row("6", "Teléfonos:", "+503 7021 7204"),
      f3row("7", "Nombre del Representante Legal (si aplica)", REP.toUpperCase()),
      new TableRow({ children: [cell("8", F3W[0], { i: true, size: 21 }), cell(lblRuns([["No. de Documento del Representante Legal "], ["(si aplica)", { b: true }], [" DUI para nacionales, Pasaporte para extranjeros."]]), F3W[1]), cell("DUI " + DUI, F3W[2], { size: 21 })] }),
      new TableRow({ children: [cell("9", F3W[0], { i: true, size: 21 }), cell(lblRuns([["No. NIT del Representante Legal. "], ["(si aplica)", { b: true }]]), F3W[1]), cell(DUI, F3W[2], { size: 21 })] }),
      f3row("10", "No. NIT de la Sociedad / Persona Natural", NIT_SOC),
      f3row("11", "Nombre de la Persona de Contacto", "PERCY AC PANGAN"),
      f3row("12", "Teléfonos", "+503 7021 7204, +502 4595 1083"),
      f3row("13", "Correo electrónico (Para recibir notificaciones):", "nuyaak@bepsisa.com"),
    ]),
    ...firmaMindel(),
  );

  // ===================== F4 =====================
  const hdr = (t, w) => cell(t, w, { b: true, align: AlignmentType.CENTER, fill: "D9D9D9", size: 20 });
  const W5 = [2100, 1960, 1880, 1880, 2020];
  C.push(
    ...mindelHead("F4. Formulario de Declaración Jurada de Autorización de Pago"),
    para([r("AUTORIZACIÓN DE PAGO", { b: true, u: true })], { align: AlignmentType.LEFT, after: 200 }),
    para([r("Pago por transferencia nacional, la cuenta a declarar es la siguiente:")], { align: AlignmentType.LEFT }),
    tbl(W5, [
      new TableRow({ children: ["NOMBRE DE LA CUENTA", "NÚMERO DE CUENTA", "CORRIENTE", "DE AHORRO", "NOMBRE DEL BANCO"].map((h, i) => hdr(h, W5[i])) }),
      new TableRow({ children: [cell(RAZON.replace(",", ""), W5[0], { size: 18 }), cell("023-301-00-005670-9", W5[1], { size: 19, align: AlignmentType.CENTER }), cell("X", W5[2], { align: AlignmentType.CENTER, b: true }), cell("", W5[3]), cell("Banco Cuscatlán de El Salvador, S.A.", W5[4], { size: 18, align: AlignmentType.CENTER })] }),
    ]),
    para([r("Pago por transferencia internacional, la cuenta a declarar es la siguiente:")], { align: AlignmentType.LEFT, before: 240 }),
    tbl(W5, [
      new TableRow({ children: ["NOMBRE DEL BENEFICIARIO", "NÚMERO DE CUENTA DEL BENEFICIARIO", "DIRECCIÓN DEL BENEFICIARIO", "CODIGO SWIFT O ABA DEL BENEFICIARIO", "NOMBRE DEL BANCO Y DIRECCIÒN"].map((h, i) => hdr(h, W5[i])) }),
      new TableRow({ children: W5.map((w) => cell("", w)) }),
    ]),
    para([r("Pagos por Cheque NO NEGOCIABLE, los datos a declarar son los siguientes")], { align: AlignmentType.LEFT, before: 240 }),
    tbl([CW], [
      new TableRow({ children: [hdr("NOMBRE ENTIDAD JURÍDICA A QUIEN SE EMITIRA EL CHEQUE", CW)] }),
      new TableRow({ children: [cell(RAZON.replace(",", ""), CW, { align: AlignmentType.CENTER })] }),
    ]),
    para([r("Anexos:")], { align: AlignmentType.LEFT, before: 60 }),
    ...["Copia Simple del NIT de la Sociedad, Cooperativa…", "Copia Simple del Tarjeta de IVA de la Sociedad, Cooperativa…", "Copia Simple del DUI del representante legal y del apoderado."].map((t) => new Paragraph({ children: [r("•\t" + t)], indent: { left: 900, hanging: 360 }, spacing: { after: 20 } })),
    new Paragraph({ children: [r("f.*"), r("_______________________________"), r("\t__________________")], tabStops: [{ type: TabStopType.LEFT, position: 4300 }], spacing: { before: 800, after: 0 } }),
    new Paragraph({ children: [f(REP), r("\t"), r("[sello]", { i: true, u: true })], tabStops: [{ type: TabStopType.LEFT, position: 4500 }], spacing: { after: 0 } }),
    new Paragraph({ children: [f(CORTA)], spacing: { after: 200 } }),
    para([r("*La firma del Representante Legal del oferente o apoderado de este según aplique.", { i: true })], { align: AlignmentType.LEFT }),
  );

  // ===================== F5 =====================
  const B = (t) => r(t, { b: true, size: 21 });
  const T = (t) => r(t, { size: 21 });
  const Fl = (t, o = {}) => f(t, { size: 21, ...o });
  const Pd = (t) => pend(t, { size: 21, b: false });
  const U = (t) => r(t, { size: 21, u: true });
  const F5 = [
    T("En la ciudad de "), Fl("San Salvador"), T(", a las "), Pd("_____"), T("horas del día "), Pd("_______"), T(" de "), Fl("diciembre"), T(" de dos mil "), Fl("veintiséis"), T(". Ante mí, "), Pd("____________"), T(", Notario, del domicilio de "), Pd("_______"),
    T(", comparece "), Fl(REP.toUpperCase(), { b: true }), T(" de "), Pd("________"), T("años de edad, a quién no conozco pero identifico por su Documento Único de Identidad y Número de Identificación Tributaria homologado "), Fl("cero cinco cero tres seis cero nueve uno – tres"),
    T("; quién en su calidad de "), Fl("Representante Legal"), T(", de "), Fl(RAZON, { b: true }), T(", que se abrevia "), Fl(CORTA), T(", del domicilio de "), Fl("San Salvador Centro, departamento de San Salvador"),
    T(", con Número de Identificación Tributaria "), Fl(NIT_SOC), T("; personería que más adelante relacionaré, por lo que, en el carácter en que actúa "), B("ME DICE:"),
    T(" Que la información proporcionada en el proceso de compra por "), B("SUBASTA ELECTRONICA INVERSA,"), T(" con número "), Fl(PROC, { b: true }), T(" para la contratación de “"), Fl(TITULO, { b: true }),
    T("“, es la expresión de la verdad, por lo que asume la responsabilidad legal correspondiente; y en el carácter en que comparece "), B("BAJO JURAMENTO DECLARA: I)"), T(" Que en nombre de su representada confirma que "), B("ENTIENDE Y ACEPTA PLENAMENTE"),
    T(" el contenido del Documento de Solicitud de la "), B("SUBASTA ELECTRONICA INVERSA,"), T(" aclaraciones, adendas y/o enmiendas si las hubieran y demás documentos generados relacionados con la misma y se obliga a cumplir, fielmente los requisitos exigidos en dichos documentos, entendiendo y comprendiendo su texto. En caso de ser adjudicado se obliga a continuar respetando los documentos antes descritos y los que se deriven de la adjudicación y contratación. Asimismo, declara que su oferta se ajusta fielmente a ellos y por lo tanto el contenido de la oferta y los documentos que la componen, no adolecen de falsedad material o ideológica, ya que la información proporcionada en la oferta presentada, es la expresión de la verdad, por lo que asume la responsabilidad legal correspondiente. "),
    B("II)"), T(" Que su representada se SOMETE AL PROCESO DE SELECCIÓN y por tanto acepta el plazo, la forma y trámite del pago y demás términos y condiciones establecidos en la misma. "),
    B("III)"), T(" Que su representada NO SE ENCUENTRA INCAPACITADA A PARTICIPAR según lo establecido en el artículo veinticuatro de la Ley de Compras Públicas en el proceso de compra, por lo que su representada no se encuentra en ninguna de las siguientes circunstancias: a) Haber sido condenado anteriormente mediante sentencia firme por delitos contra la hacienda pública, corrupción, cohecho activo, tráfico de influencias y los contemplados en la Ley Contra el Lavado de Dinero y de Activos; mientras no hayan sido habilitados en sus derechos por la comisión de esos ilícitos; b) Haber sido declarado en estado de suspensión de pagos de sus obligaciones o declarado en quiebra o concurso de acreedores, siempre que no esté rehabilitado; c) Haberse extinguido por parte de cualquier institución de la Administración Pública, incluyendo la Dirección Nacional de Obras Municipales, mediante caducidad por causa imputable al contratista, un contrato celebrado u orden de compra durante los últimos cinco años contados a partir de la referida extinción; d) Estar insolvente en el cumplimiento de las obligaciones fiscales, municipales, previsionales y de seguridad social; e) Haber incurrido en falsedad material o ideológica al proporcionar la información requerida de acuerdo a esta Ley; f) Ser persona jurídica extranjera y no estar legalmente constituida de conformidad con las normas de su propio país, o, no haber cumplido con las disposiciones de la legislación nacional aplicables para su ejercicio o funcionamiento; g) Encontrarse inhabilitado en el Registro de Sanciones publicado en el Sistema Integrado de Compras Públicas como se describe en el artículo ciento ochenta uno de la Ley de Compras Públicas. "),
    B("IV)"), T(" Que no incurre en ninguno de los siguientes impedimentos para ofertar y contratar establecidos en el artículo veinticinco de la Ley de Compras Públicas: a) Que sean funcionarios públicos de elección popular o de segundo grado, ya sea electos, nombrados o designados en dicho cargo, directores, titulares o miembros de consejos directivos, juntas de gobiernos o cuerpos colegiados de instituciones oficiales autónomas o miembros de juntas directivas de las sociedades donde tenga participación el Estado, así como aquellos servidores públicos que manejen fondos e información confidencial; así como las personas jurídicas en las que las personas indicadas en este literal, ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales, en cualquier institución de la administración pública; b) Que sean empleados públicos tales como jefaturas, asesores, gerentes, y demás con poder de decisión o cargo de confianza, ni las personas jurídicas en las que aquellos ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales o en las que exista cualquier vínculo de interés con dichos servidores públicos, en cualquier institución de la administración pública; c) Que sean el cónyuge o conviviente, y las personas que tuvieren vínculo de parentesco hasta el segundo grado de afinidad y cuarto de consanguinidad, con los funcionarios y empleados públicos comprendidos en los literales a) y b) antes descritos, no podrán ofertar en ninguna institución, tampoco las personas jurídicas en las que aquellos ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales; d) Ser empleados o servidores públicos que ostenten cargos no comprendidos a los que se refiere el literal b), no podrán ofertar en su misma institución, ni el cónyuge o conviviente, ni las personas que tuvieren vínculo de parentesco hasta el segundo grado de afinidad y cuarto de consanguinidad, ni las personas jurídicas en las que ostenten la calidad de propietarios, socios, accionistas, administradores, gerentes, directivos, directores, concejales o representantes legales; e) Que sean de las personas naturales o jurídicas que, en relación con procesos de contratación, hayan sido sancionadas judicial o administrativamente, inhabilitados o incapacitados por la extinción contractual por caducidad por cualquier institución de la administración pública, por el plazo que dure la sanción, inhabilitación o incapacidad. Que no están impedidos para contratar con las instituciones públicas, ni ser de las personas naturales o jurídicas que se encuentren en la lista de individuos o entidades asociadas o que pertenecen a organizaciones terroristas, elaboradas por una autoridad nacional o extranjera vinculante para el Estado salvadoreño; o quien haya sido sometido a proceso o condena por cometer actos de terrorismo; lo anterior será conforme a lo establecido en la Ley Contra el Lavado de Dinero y de Activos; f) Ser de las personas naturales o jurídicas que hayan tenido relación de control por administración o propiedad, con las personas a las que se refiere el literal anterior al momento de su incumplimiento, o que conformen posterior a la imposición de la sanción o extinción por caducidad, una persona jurídica en la cual ellos tengan la calidad de representante legal, socio, accionista o cualquier otro vínculo, esta última persona jurídica también estará impedida para ofertar y contratar con toda la administración pública. Que entiende que los impedimentos anteriores se extienden también a las subcontrataciones. Que entiende además que las restricciones previstas para las personas jurídicas antes establecidas no serán aplicables en los casos que el Estado sea el accionista o cuando la participación de los socios o accionistas particulares antes establecidos, no exceda del cero punto cero cinco por ciento (0.05%). Que además entiende que tampoco serán aplicables a las personas jurídicas, en las que la Dirección Nacional de Obras Municipales participe como accionista. "),
    B("V)"), T(" Que en caso de resultar adjudicada, tiene la capacidad para contratar y cumplir con las obligaciones que se deriven de este proceso de contratación, especialmente a suministrar el bien, servicio u obra cumpliendo con las especificaciones técnicas requeridas que se pacten en el contrato u orden de compra respectiva; en caso contrario se comprobare por la Institución Contratante incumplimiento contractual; reconoce y acepta que la institución iniciará el procedimiento sancionatorio que corresponda, a fin de imponer las sanciones a particulares definidas en el Capítulo II del Título X de la Ley de Compras Públicas. "),
    B("VI)"), T(" Que "), Fl(RAZON), T(" no ha constituido acuerdos anticompetitivos con uno, varios o todos los demás ofertantes que participan en el presente proceso, que constituyan violación al Literal c) del Artículo Veinticinco de la Ley de Competencia; que tampoco incurre en ninguna de prohibiciones del artículo veintiséis de la Ley de Compras Públicas relativa a prácticas anticompetitivas. "),
    B("VII)"), T(" Que en nombre de su representada denominada "), Fl(RAZON), T(" declara que no emplea a niñas, niños y adolescentes por debajo de la edad mínima de admisión al empleo y se cumple con la normativa que prohíbe el trabajo infantil y de protección de la persona adolescente trabajadora. "),
    B("VIII)"), T(" CUMPLIMIENTO DE LA POLÍTICA ANTISOBORNO. Que, en nombre de mi representada declaro dar cumplimiento a la POLÍTICA ANTISOBORNO DEL MINDEL, por medio de la cual se afirma el compromiso en desarrollar las medidas necesarias para prevenir, detectar y reaccionar ante actos relacionados con el soborno, y fomentar la cultura de cumplimiento de la normativa antisoborno aplicable. Que el MINDEL ha declarado CERO TOLERANCIA ANTE CUALQUIER MODALIDAD DE SOBORNO, en la interacción con socios de negocios, partes interesadas en el marco de la gestión institucional, con estricto cumplimiento a las leyes, reglamentos, normativa nacional e internacional aplicable en materia de antisoborno. El incumplimiento a lo establecido en la política, por parte de cualquier persona sujeta a la misma tendrá como consecuencia la aplicación del régimen sancionatorio respectivo y cuando corresponda se derivará a las instancias competentes. "),
    B("IX)"), T(" Declara que el precio de la oferta no es producto de ningún tipo de acuerdo con otro oferente, siendo un precio establecido individualmente por el oferente. "),
    B("X)"), T(" Asimismo declaro que: "), B("a)"), T(" me encuentro solvente de mis obligaciones tributarias, municipales, de seguridad social y previsional, y no poseo ninguna deuda o responsabilidad que me impida o genere problemas para cumplir mis obligaciones contractuales o de suministro; por tanto, no tengo problemas de liquidez ni de endeudamiento alguno y tengo la capacidad para ofertar. Que además en caso de resultar adjudicado/a, tengo la capacidad para contratar y cumplir con las obligaciones que se deriven de este proceso de contratación, especialmente a suministrar el bien, servicio u obra cumpliendo con las especificaciones técnicas y condiciones requeridas y que se pacten en el contrato u orden de compra respectiva; "), B("b)"), T(" No tengo ningún juicio vigente contra Instituciones del Estado y tampoco tengo reclamos judiciales en mi contra por acciones incoadas en la ejecución de Garantías o Fianzas otorgadas por terceros como deudor/a solidario/a en las obligaciones que haya contraído en el ejercicio de mis actividades y "), B("c)"), T(" Me comprometo a proporcionar y actualizar toda la información que la institución estime pertinente en relación a aspectos legales, financieros, técnicos o referente a la ubicación, medios de contacto, clasificación, sanciones, entre otros, en los plazos y condiciones que establezca la Ley de Compras Pública, su reglamento y la DINAC. "),
    B("X)"), T(" El compareciente me dice que la anterior declaración es verdadera y que conoce la responsabilidad en que puede incurrir por existir falsedad en la misma y por tanto autoriza a la institución contratante para que verifique la autenticidad de todos los datos contenidos en esta declaración, así como la documentación legal, técnica, administrativa y financiera o cualquier otra requerida y presentada en nombre de mi representada, a fin de comprobar que no se hubiere alterado con la intención de que "), Fl(RAZON), T(" resulte favorecida con la adjudicación. Caso contrario, autoriza a la institución contratante a iniciar las acciones legales correspondientes; entre estas, rechazar la propuesta de pleno derecho, revocar la adjudicación que se hubiere otorgado y dar por terminado el contrato, en caso de que se hubiere suscrito, sin responsabilidad alguna para el MINDEL a quién exime desde ya por medio de este documento.  Yo, el o la suscrito (a) "),
    Pd("(CONSIGNAR SEGÚN CORRESPONDA)"), T(" Notario doy fe de ser legítima y suficiente la personería con que actúa "), Fl(RAZON), T(", por haber tenido a la vista "),
    Pd("(RELACIONAR DEBIDAMENTE PERSONERÍA JURÍDICA- Escritura de Constitución, Modificación si aplica, Credencial, Punto de Acta, según corresponda)."),
    T(" Así se expresó el compareciente en la calidad en que actúa a quién le expliqué los efectos legales de esta Declaración Jurada que consta de "), Pd("_______"), T(" hoja (as) útiles y que se lo hube leído íntegramente en un solo acto ininterrumpido, ratifica su contenido por estar redactada conforme a su voluntad y firmamos. "), B("DOY FE."),
  ];
  C.push(...mindelHead("F5. Modelo de declaración jurada de cumplimiento legal y financiero"), new Paragraph({ children: F5, alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 264 } }), ...blank(5));

  // ===================== F7 =====================
  C.push(
    ...mindelHead("F7. Modelo de Carta de Exención de Presentación de Documentos Legales y/o Solvencias (cuando aplique)", { bold: true, font: "Cambria", align: AlignmentType.LEFT }),
    para([r("Lugar y fecha: "), f(LUGAR_FECHA)], { align: AlignmentType.RIGHT, after: 600 }),
    para([r("Señores")], { after: 0, align: AlignmentType.LEFT }), para([r("MINISTERIO DE DESARROLLO LOCAL")], { after: 0, align: AlignmentType.LEFT }), para([r("Presente.")], { after: 300, align: AlignmentType.LEFT }),
    para([
      r("El suscrito, por este medio hago constar que para el proceso de compra con referencia número "), f(PROC, { b: true }), r(" denominado "), f(`“${TITULO}”`, { b: true }),
      r(", entregue copias certificadas de documentos legales con las que acredite la personería con la que actuó en nombre de "), f(RAZON, { b: true }),
      r("; así como, solvencias de las obligaciones tributarias, de seguridad social, previsional y municipal, las que se encuentran aún vigentes. Por lo que solicito se me exonere de la presentación de esta documentación en el proceso de compra con referencia número "),
      f(PROC, { b: true }), r(" denominado "), f(`“${TITULO}”`, { b: true }), r(", por haberse presentado anteriormente en su institución."),
    ]),
    para([r("Todo lo anterior en cumplimiento a lo establecido en el Art. 99 inciso tercero de la Ley de Compras Públicas; y, el principio de antiformalismo y eliminación de requisitos innecesarios regulados en los articulo 3 y 4 de la Ley de Procedimientos Administrativos.")], { before: 120 }),
    para([r("Sin otro particular,")], { before: 300, after: 900, align: AlignmentType.LEFT }),
    para([r("Nombre Completo, N° de DUI, Firma y sello: "), f(`${REP}, DUI ${DUI}`)], { align: AlignmentType.LEFT }),
  );

  // ===================== ANEXO 1 =====================
  const AW = [3280, 3280, 3280];
  const ant = [
    ["Compra de equipos especializados de importación: molino refinador CocoaTown Alpha 25, atemperadora CocoaTown SAGA5 y refinadora CocoaTown ABI 10", 25100, "Equipos de fabricación extranjera con pago anticipado al fabricante; son la ruta crítica del cronograma."],
    ["Flete internacional, seguro y desaduanaje de los equipos importados", Math.round((ANTICIPO - 25100) * 100) / 100, "Traslado de los equipos hasta El Salvador dentro del plazo de ejecución."],
  ];
  const arows = [new TableRow({ children: ["CONCEPTO", "MONTO", "JUSTIFICACIÓN"].map((h, i) => cell(h, AW[i], { b: true, align: AlignmentType.CENTER })) })];
  ant.forEach(([c, m, j]) => arows.push(new TableRow({ children: [cell(c, AW[0], { size: 19 }), cell(money(m), AW[1], { align: AlignmentType.CENTER, size: 19 }), cell(j, AW[2], { size: 19 })] })));
  for (let i = ant.length; i < 4; i++) arows.push(new TableRow({ children: AW.map((w) => cell("", w)) }));
  arows.push(new TableRow({ children: [cell("TOTAL", AW[0], { b: true, align: AlignmentType.CENTER }), cell(money(ANTICIPO), AW[1], { b: true, align: AlignmentType.CENTER }), cell("", AW[2])] }));
  C.push(
    ...mindelHead("ANEXO 1. JUSTIFICACIÓN DEL ANTICIPO"),
    para([f("San Salvador"), r(", "), f("2"), r(" de "), f("diciembre"), r(" de "), f("2026"), r(".")], { align: AlignmentType.RIGHT, after: 400 }),
    para([r("SEÑORES")], { after: 0, align: AlignmentType.LEFT }), para([r("MINDEL", { b: true })], { after: 0, align: AlignmentType.LEFT }), para([r("PRESENTE", { b: true })], { after: 400, align: AlignmentType.LEFT }),
    para([r("Atentamente presentamos a ustedes, el Listado y Justificación de las inversiones que se realizarán con al proceso "), f(PROC, { b: true }), r(" REFERENTE A LA OBRA: "), r("AMPLIACIÓN DE BODEGA DE LA DIVISIÓN DE ASISTENCIA ALIMENTARIA DEL MINDEL EN ZAPOTITÁN, DISTRITO DE CIUDAD ARCE, DEPARTAMENTO DE LA LIBERTAD.", { b: true })], { after: 300 }),
    tbl(AW, arows),
    para([r("Todos los pagos realizados con estas actividades se realizarán antes de que se haga efectivo el pago de la primera estimación que presentamos a cobro.")], { before: 200, after: 1000 }),
    para([f(REP)], { align: AlignmentType.CENTER, after: 0 }),
    para([r("Nombre y firma del Representante Legal o Apoderado Legal (Persona Jurídica)", { b: true })], { align: AlignmentType.CENTER }),
  );

  return { children: C, comments };
};
