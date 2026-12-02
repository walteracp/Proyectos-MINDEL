# Proyectos MINDEL

Repositorio privado de **NUYAAK, S.A.S. de C.V.** con las convocatorias del Ministerio de Desarrollo Local (MINDEL) de El Salvador y las propuestas presentadas para módulos de postcosecha y transformación de cacao y chocolate.

> ⚠️ Contiene documentos de identidad, datos tributarios y datos bancarios de la empresa y de su representante legal. Mantener el repositorio **privado**.

## Estructura

| Carpeta | Contenido |
|---|---|
| `empresa/` | Documentación legal de NUYAAK: constitución, matrícula, registro de locales, balance inicial, NIT, tarjeta de IVA/NRC y DUI de la representante legal |
| `2025_SEI-28_Osicala/` | Subasta Inversa **SEI-28/2025-MINDEL** (COMPRASAL 3700-2025-P0129). Módulo postcosecha y de chocolate de tablilla en Osicala, Morazán. **Adjudicada a NUYAAK.** |
| `2025_SEI-28_Osicala/convocatoria/` | Invitación, documento de solicitud, términos de referencia, formularios llenos, políticas y comprobante de participación |
| `2025_SEI-28_Osicala/propuesta-ganadora/` | Propuesta técnica y económica presentada el 9 de diciembre de 2025 |
| `2026_SEI-18_Meanguera-SanSalvador/` | Subasta Inversa **SEI-18/2026-MINDEL**. Módulo 1 en Meanguera (Morazán Norte) y Módulo 2 en el edificio MINDEL (San Salvador) |
| `2026_SEI-18_Meanguera-SanSalvador/convocatoria/` | Documentos oficiales de la convocatoria 2026 |
| `2026_SEI-18_Meanguera-SanSalvador/bases-nuyaak/` | Cotizaciones y fichas de equipos que preparó NUYAAK (noviembre de 2026) |
| `2026_SEI-18_Meanguera-SanSalvador/propuesta/` | **Todos los entregables editables** (Word y Excel) con su PDF de vista previa: propuesta técnica y económica 2026 y Propuesta de Distribución (02DIC26) |
| `2026_SEI-18_Meanguera-SanSalvador/planos-y-3d/` | **Todas las figuras**: plano y modelos 3D del inmueble, plano de distribución y flujo de proceso del Módulo 1 |
| `2026_SEI-18_Meanguera-SanSalvador/planos-y-3d/planos-instalaciones/` | Planos de tomacorrientes y de agua/desagüe del Módulo 1 (PNG) con sus scripts (`plano_electrico_m1.py`, `plano_hidraulico_m1.py`, `base_m1.py`, `plano_m1.py`) |
| `2026_SEI-18_Meanguera-SanSalvador/referencias/` | Flujo de proceso integrado de cacao a chocolate y la propuesta de distribución de referencia (junio de 2026) |
| `2026_SEI-18_Meanguera-SanSalvador/notas/` | Análisis de la convocatoria y lista de pendientes |
| `referencias-graficas/` | Logo oficial del MINDEL (usado en los encabezados de los formularios) |
| `herramientas/generador-distribucion/` | Scripts del plano de distribución (`plano_m1.py`), del flujo (`flujo_m1.py`) y del documento (`build_dist.js`) |
| `herramientas/generador-propuesta/` | Script (Node.js + `docx`) que genera la propuesta 2026 a partir de `items.js` (renglones, especificaciones y precios) |

## Dónde guardar cada archivo

- **Word, Excel y sus PDF de vista previa** → `2026_SEI-18_Meanguera-SanSalvador/propuesta/`
- **Figuras, planos, vistas 3D y diagramas** (PNG, SVG, PDF de planos) → `2026_SEI-18_Meanguera-SanSalvador/planos-y-3d/`; los planos de instalaciones y sus scripts, en `planos-y-3d/planos-instalaciones/`
- **Scripts generadores de los Word** → `herramientas/`
- **Notas y pendientes** → `2026_SEI-18_Meanguera-SanSalvador/notas/`
- Las carpetas `convocatoria/`, `bases-nuyaak/`, `referencias/` y `empresa/` son de solo consulta.

## Fechas clave SEI-18/2026-MINDEL

- Recepción de la propuesta técnica en COMPRASAL: **jueves 3 de diciembre de 2026, de 7:30 a 10:00 a.m.**
- Precio base: US$84,500.00, IVA incluido, por ambos módulos.
- Plazo máximo: 60 días hábiles. Validez de la oferta: 45 días calendario.

## Regenerar la propuesta 2026

```bash
cd herramientas/generador-propuesta
node build.js propuesta.docx          # requiere: npm i docx
# Para actualizar la tabla de contenido: convertir a PDF con LibreOffice y luego
python3 toc_pages.py propuesta.pdf toc_entries.json toc_pages.json && node build.js propuesta.docx
```

Las imágenes están en `assets/`.
