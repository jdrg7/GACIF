# GACI — guía de identidad visual

## Propósito

GACI ayuda al equipo comercial de TECNASA a preparar cotizaciones de importación antes de recibir los costos finales de sus proveedores logísticos. La interfaz debe hacer que los datos de productos, dimensiones, escenarios de transporte y costos estimados sean fáciles de revisar y comparar. Debe transmitir orden, claridad y confianza en el trabajo diario.

## Principios de interfaz

- **Claridad primero:** priorizar totales, estados y diferencias; dejar el detalle disponible sin competir con la tarea principal.
- **Precisión operativa:** alinear cifras, indicar moneda y unidad junto al dato, y distinguir los importes estimados de los confirmados.
- **Densidad controlada:** las tablas pueden contener muchos datos; usar encabezados claros, espaciado constante y jerarquía tipográfica.
- **Sobriedad:** superficies neutras y acentos verdes puntuales. Evitar decoración que reste espacio a la información.
- **Consistencia:** reutilizar componentes, tokens y patrones en cotizaciones, productos y administración.

## Paleta

| Nombre | Valor | Uso |
| --- | --- | --- |
| Verde corporativo | `#D9F7D2` | Acentos de marca, selección, estados suaves y superficies destacadas. Texto oscuro encima. |
| Gris corporativo | `#B3B7B4` | Elementos secundarios, bordes y superficies de apoyo; no usar como texto pequeño sobre blanco. |
| Negro de apoyo | `#1D1D1D` | Texto principal, navegación oscura y acciones principales. |
| Fondo | `#F7F8F6` | Fondo general de aplicación. |
| Superficie | `#FFFFFF` | Tarjetas, formularios y tablas. |
| Verde de acción | `#315C36` | Texto de enlaces/acciones verdes y estados que necesitan contraste con fondos claros. |
| Borde | `#E2E5E1` | Separadores y contornos de controles. |

El verde corporativo es claro: no colocar texto blanco ni usarlo como fondo de texto pequeño sin una superficie o borde que delimite el elemento. Las acciones importantes usan negro con texto blanco. El gris corporativo no es un color de texto accesible sobre blanco en tamaños pequeños.

## Tipografía

- Familia preferida: **Now** (peso normal y semibold si están disponibles).
- La familia Now está disponible en `public/fonts` y se carga localmente con `font-display: swap`. Se usan los pesos 100, 300, 400, 500, 700 y 900; evitar solicitar pesos que no estén disponibles para no provocar síntesis innecesaria.
- Usar cifras tabulares para precios, cantidades y medidas.
- Escala sugerida: 12 px auxiliar; 14 px texto denso; 16 px cuerpo; 20 px subtítulo; 24 px título de sección; 30 px título de página.

## Marca TECNASA y personaje Tomás

- Usar los logos WEBP existentes en `src/assets/tecnasa-logo-black.webp` y `src/assets/tecnasa-logo-white.webp` mediante el componente `Logo`.
- Mantener proporción, colores originales y espacio libre; elegir la variante negra en superficie clara y la blanca en superficie oscura.
- La imagen de Tomás vive en `public/images/Tomas.png` y está disponible mediante el componente `Tomas`.
- Tomás puede aportar cercanía en bienvenida, ayuda contextual y estados vacíos. No debe competir con importes, cálculos o acciones críticas. Conservar la imagen completa y su proporción; no recortarla ni cambiar sus colores.

## Iconografía, movimiento y accesibilidad

- Preferir iconos simples y consistentes; acompañar iconos ambiguos con texto o etiqueta accesible.
- Usar un anillo de foco claramente visible y mantener controles operables con teclado.
- No comunicar estados únicamente por color: incluir texto, icono o ambos.
- Mantener transiciones breves y respetar `prefers-reduced-motion`.
- Diseñar desde móvil hacia escritorio; permitir desplazamiento horizontal en tablas anchas sin comprimir cifras.

## Componentes base

- **Acción principal:** fondo `#1D1D1D`, texto blanco, foco visible; reservar para la acción primaria de la vista.
- **Acción secundaria:** fondo blanco, texto oscuro, borde neutral.
- **Selección:** borde oscuro o verde de acción más una marca visible; el verde claro puede ser superficie de selección.
- **Tarjetas:** fondo blanco, borde neutral, radio medio (10–12 px), sombra solo cuando ayude a separar capas.
- **Campos:** etiqueta persistente, unidad/moneda explícita, error junto al campo y foco visible.
- **Importes:** alineación derecha y cifras tabulares; mostrar moneda; diferenciar subtotal, impuesto informativo y total.
- **Estados estimados:** etiqueta textual “Estimado” además del tratamiento visual.

## Espaciado y forma

Usar una escala de 4 px: 4, 8, 12, 16, 24, 32, 40 y 48 px. Radios: 6 px para controles, 10 px para tarjetas, 999 px para etiquetas tipo píldora. Evitar sombras pesadas y gradientes decorativos.
