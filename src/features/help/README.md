# Ayuda de Tomás

Las guías y conceptos locales están desacoplados del chat y de la API. Cuando Gemini está habilitado, el chat usa la API de GACI como intermediaria: el servidor solo habilita consultas de lectura según los permisos de la sesión y aplica el alcance de cotizaciones correspondiente. Si la API de IA no está configurada o disponible, Tomás usa las respuestas locales.

- `content/help-articles.ts`: guías, conceptos, palabras clave y respuestas editables.
- `services/help-search.service.ts`: normalización, búsqueda y selección de respuestas.
- `services/help-chat-api.ts`: adaptador HTTP del chat; la UI solo conoce este contrato.
- `components/TomasHelpChat.tsx`: interfaz conversacional y navegación por sugerencias.
- `components/layout/TomasAssistant.tsx`: integración del botón flotante en el layout.

El backend mantiene la clave de Gemini y actúa como intermediario. Las consultas a GACI no exponen contraseñas ni datos de contacto de clientes. En desarrollo, los mensajes y resultados consultados se envían a Google Gemini; el chat informa al usuario de este uso. Para cambiar de proveedor o volver a solo contenido local, sustituir o desactivar el adaptador de chat sin mover contenido o lógica al layout.
