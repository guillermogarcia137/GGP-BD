# Continuación de GGP BD en Work / Codex

## Estado real
Proyecto Supabase GGP-BD activo, región París, PostgreSQL 17, coste de creación confirmado 0 €/mes. No modificar PanelVerse.
Esquema base aplicado: miembros, obras, creadores, obra_creador, referencias_externas, biblioteca, sesiones. RLS en las siete tablas, sin lectura anónima, analizador de seguridad sin avisos en la revisión inicial. No se han probado dos cuentas reales, no hay Google OAuth configurado ni sincronización conectada.
SQL reproducible: [01_esquema_base.sql](../database/postgresql/01_esquema_base.sql).

## Diseño de la próxima versión
El usuario rechaza la interfaz anterior basada en un formulario. Mantener el código antiguo como referencia y desarrollar una interfaz React + TypeScript + Vite, oscura, azul índigo, adaptable, visual y sin spoilers.
- Inicio: continuar leyendo, jugando y viendo, tarjetas con portada y progreso, actividad reciente y pendientes.
- Navegación: inicio, libros, cómics, manga, anime, series, películas, videojuegos, música, cartas, favoritos, estadísticas e integraciones.
- Añadir: búsqueda de catálogo, ISBN o manual; selección de categoría, formato y creador. Separar ficha de obra de datos privados.
- Vista de biblioteca: cuadrícula de portadas y tabla, filtros por tipo, plataforma, estado, formato y favorito.
- Integraciones: tarjetas con estados reales (no conectado, requiere autorización, importación manual, conectado); no simular sincronización.
- Acceso: Google y aprobación por administrador; quien no esté aprobado no puede acceder a biblioteca ni catálogo.
- Móvil: navegación compacta, controles accesibles, PWA posterior.
- Notion: documentación viva, decisiones, diagramas, resultados de pruebas.

## Orden de trabajo
1. Inspeccionar repositorio y alternativas Yamtrack/Ryot; decidir reutilización respetando licencia. No gastar dinero.
2. Implementar frontend en rama de desarrollo, usar datos de demostración claramente marcados para diseño; no publicar datos personales.
3. Configurar Google OAuth con el administrador y usar únicamente clave publishable en frontend. Secretos del proveedor fuera del repositorio. Validar acceso por invitación antes de publicar.
4. CRUD real de biblioteca y sesiones, pruebas RLS con dos cuentas, revisión de seguridad. Añadir ediciones, posesión, géneros y listas en migraciones posteriores.
5. Conectar Google Tasks y Steam y preparar importación CSV; Notion y Google Drive opcionales por usuario (exportaciones/copias privadas). Spotify, Apple Music y servicios de streaming sujetos a permisos y costes; no contratar Whakoom PRO sin necesidad.
6. Publicar versión verificada en la web GGP conservando el acceso anterior hasta sustituirlo deliberadamente.

## Enlaces
- Repositorio: https://github.com/guillermogarcia137/GGP-BD
- Web actual: https://guillermogarcia137.github.io/ggp-bd/
- Supabase: https://supabase.com/dashboard/project/cdxmsopztfdgpnltcjkb
- Notion personal: Code → GGP BD (no exponer su contenido en el frontend público).

## Criterios de aceptación
Compilación y pruebas correctas; sin credenciales ni datos personales en GitHub; dos usuarios aislados; nadie sin aprobar accede a datos; todos los cambios documentados. No presentar prototipos como producción.
