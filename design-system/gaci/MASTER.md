# GACI Design System — Master

## Dirección

Una interfaz de operaciones B2B sobria, clara y de alta legibilidad, basada en una cuadrícula limpia y componentes consistentes. La información financiera y logística ocupa el primer plano; la marca aparece en acentos, superficies seleccionadas y navegación.

## Reglas de aplicación

1. Consultar `docs/brand-guidelines.md` para decisiones de marca y `assets/design-tokens.json` para valores técnicos.
2. En código, consumir los tokens CSS (`--color-*`, `--font-*`) y las utilidades Tailwind derivadas `bg-brand-*`, `text-brand-*`, `border-brand-*` cuando sean adecuadas.
3. Mantener fondo de aplicación neutro; usar blanco para superficies y el verde corporativo para acentos, selección y estados suaves.
4. Reservar botones negros para acciones principales. Usar texto oscuro sobre el verde claro.
5. En cotizaciones, destacar el total y el estado de cada costo; alinear importes y conservar moneda/unidad a la vista.
6. Usar el componente `Logo` existente para TECNASA. No dibujar ni sustituir el logo con texto.
7. Para usar a Tomás, emplear el componente `Tomas` y su imagen de `public/images/Tomas.png`; mantenerlo en bienvenida, ayuda contextual o estados vacíos.

## Base de layout

- Navegación persistente y discreta; contenido principal con ancho amplio para tablas.
- Ritmo de espaciado de 4 px y tarjetas con radio de 10 px.
- Formularios apilados en pantallas pequeñas y en columnas cuando el espacio permita comparar campos.
- Tablas densas con encabezado reconocible, filas legibles y desplazamiento horizontal en móvil.
- Animación funcional y breve; respetar movimiento reducido del sistema.

## Checklist de revisión visual

- ¿Se entiende la acción principal y el total sin buscar entre adornos?
- ¿Los importes tienen moneda y alineación consistente?
- ¿Los estados se leen también sin percibir el color?
- ¿El foco de teclado es visible y los controles tienen etiqueta?
- ¿El logo conserva proporción y contraste?
- ¿El layout sigue usable en móvil y con movimiento reducido?
