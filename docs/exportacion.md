# Exportación de biblioteca (rama de desarrollo)

## Uso
En Mi biblioteca y Actividad, con una cuenta aprobada y los datos cargados, aparecen dos opciones:
- JSON v1: obras propias, metadatos de las obras guardadas, progreso, favoritos, notas y sesiones asociadas. Descarga local, sin enviar la copia a servicios externos.
- CSV: obras propias, con BOM UTF-8 y comillas escapadas para hojas de cálculo. Los valores que podrían interpretarse como fórmulas reciben un apóstrofo de protección. No incluye sesiones.

La descarga contiene información privada, incluidas las notas y el historial de actividad. Guárdala en un lugar privado; no la publiques en GitHub. No se incluyen credenciales, correo ni identificador de usuario. Los identificadores de fichas y sesiones permiten relacionar registros; no son credenciales.

La exportación usa los datos disponibles en el dispositivo tras la última sincronización. No es una copia completa del servidor, no descarga imágenes y todavía no permite restaurar ni importar JSON. Google Drive sigue siendo opcional y no está conectado.

## Verificación
`npm test` ejecuta las pruebas de exportación: aislamiento del contenido, metadatos de obras compartidas, caracteres CSV y exportación vacía. `npm run build` valida la integración con la interfaz. Comprobar también la descarga en navegador autenticado y en iOS antes de publicar.

El cambio parte de feat/biblioteca-visual y se mantiene independiente del rediseño posterior de Work. Integrar mediante revisión, sin sustituir el diseño nuevo ni cambiar las políticas de Supabase.
