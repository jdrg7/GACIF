import type { HelpArticle } from '../types'

/** Respuestas locales sobre el uso de GACI. Mantener el contenido fuera de los componentes. */
export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'create-quotation', topic: 'guide', title: 'Crear una cotización',
    keywords: ['cotización', 'cotizacion', 'crear', 'nueva', 'pedido', 'cliente', 'proveedor'],
    answer: 'Abre Cotizaciones y selecciona “Nueva cotización”. Completa la información de importación, agrega los productos con sus medidas, peso, cantidad y FOB unitario, y revisa los costos estimados. Puedes cambiar la modalidad para comparar los escenarios antes de guardar.',
  },
  {
    id: 'product-measures', topic: 'guide', title: 'Agregar medidas a un producto',
    keywords: ['medidas', 'dimensiones', 'largo', 'ancho', 'alto', 'producto', 'volumen', 'peso'],
    answer: 'Las medidas corresponden a cada línea de producto del pedido y se ingresan en la cotización: largo, ancho, alto, peso y cantidad. GACI calcula el volumen y los valores derivados. La ficha del catálogo sirve para identificar el producto; las medidas pueden variar de un pedido a otro.',
  },
  {
    id: 'transport-mode', topic: 'guide', title: 'Cambiar la modalidad de transporte',
    keywords: ['modalidad', 'transporte', 'aéreo', 'aereo', 'marítimo', 'maritimo', 'costo', 'escenario'],
    answer: 'En el detalle de la cotización, selecciona la tarjeta del escenario que quieres consultar. Los costos del consolidador se actualizan según la modalidad seleccionada. Usa “Confirmar” en esa tarjeta cuando quieras dejarla elegida para la cotización.',
  },
  {
    id: 'quotation-currency', topic: 'guide', title: 'Ver una cotización en otra moneda',
    keywords: ['moneda', 'divisa', 'lps', 'lempiras', 'dólares', 'dolares', 'convertir', 'tasa'],
    answer: 'En la vista de la cotización puedes cambiar la moneda de visualización para revisar los importes convertidos. Esto solo cambia cómo ves los valores; no modifica los datos guardados ni los costos originales de la cotización.',
  },
  {
    id: 'quotation-estimates', topic: 'guide', title: 'Entender los costos estimados',
    keywords: ['estimado', 'aproximado', 'aproximación', 'aproximacion', 'aduana', 'aduanero', 'costos', 'cliente'],
    answer: 'Los costos del agente aduanero son estimaciones para orientar al equipo al preparar la cotización. Los cargos reales pueden variar según la factura y las condiciones de la operación. La referencia interna del margen FOB también sirve de orientación; el equipo comercial decide el precio final.',
  },
  {
    id: 'permissions', topic: 'guide', title: 'Roles y permisos',
    keywords: ['permisos', 'rol', 'roles', 'acceso', 'usuario', 'administrador', 'comercial', 'operaciones'],
    answer: 'Tu rol asignado reúne permisos que determinan las funciones disponibles en GACI. El perfil operativo identifica el flujo interno que usa el sistema. Puedes consultar tu rol y tus permisos desde el menú de cuenta, en “Mi perfil”; los cambios los gestiona una persona administradora.',
  },
  {
    id: 'fob', topic: 'concept', title: 'FOB',
    keywords: ['fob', 'free on board', 'valor', 'mercancía', 'mercancia', 'exportador', 'incoterm'],
    answer: 'FOB significa “Free On Board” (franco a bordo). En una cotización, el valor FOB representa el valor de la mercancía según las condiciones acordadas con el proveedor, antes de sumar los costos de transporte internacional y otros gastos de importación. En GACI se registra el FOB unitario de cada producto.',
  },
  {
    id: 'cft', topic: 'concept', title: 'CFT o pie cúbico',
    keywords: ['cft', 'pie', 'pies', 'cúbico', 'cubico', 'volumen', 'ft3'],
    answer: 'CFT significa “cubic feet” o pies cúbicos: es una medida de volumen. Se obtiene a partir del largo, ancho y alto del bulto. En GACI ingresas las dimensiones y el sistema calcula el volumen para estimar los cargos que dependen del espacio.',
  },
  {
    id: 'chargeable-weight', topic: 'concept', title: 'Peso real y peso volumétrico',
    keywords: ['peso', 'real', 'volumétrico', 'volumetrico', 'tasable', 'cobro', 'aéreo', 'aereo'],
    answer: 'El peso real es lo que pesa físicamente la carga. El peso volumétrico representa el espacio que ocupa convertido a una equivalencia de peso. En transporte aéreo, el transportista puede cobrar usando el mayor de ambos; las reglas exactas dependen de su tarifa.',
  },
  {
    id: 'consolidator', topic: 'concept', title: 'Consolidador',
    keywords: ['consolidador', 'consolidación', 'consolidacion', 'flete', 'carga', 'pfi'],
    answer: 'El consolidador agrupa carga de distintos clientes para transportarla en una misma operación. Sus tarifas pueden incluir flete y cargos relacionados con el peso o volumen. GACI calcula una referencia usando la tarifa configurada y los datos ingresados en la cotización.',
  },
  {
    id: 'customs-agent', topic: 'concept', title: 'Agente aduanero',
    keywords: ['agente', 'aduanero', 'aduana', 'nacionalización', 'nacionalizacion', 'declaración', 'declaracion'],
    answer: 'El agente aduanero gestiona trámites y servicios necesarios para el despacho de mercancías ante aduanas. En GACI, sus cargos se estiman con base en la tarifa configurada; algunos conceptos pueden variar según la operación y la factura final.',
  },
  {
    id: 'exchange-rate', topic: 'concept', title: 'Tipo de cambio',
    keywords: ['tipo', 'cambio', 'tasa', 'moneda', 'conversión', 'conversion', 'lps', 'usd', 'hnl'],
    answer: 'El tipo de cambio indica cuánto equivale una moneda en otra para una fecha determinada. GACI usa las tasas registradas en el sistema al realizar conversiones. La vista en otra moneda es solo para consulta y no cambia los importes originales guardados.',
  },
]

export const HELP_SUGGESTIONS = [
  '¿Cómo creo una cotización?',
  '¿Qué significa FOB?',
  '¿Qué es el peso volumétrico?',
]
