# GGP BD · Biblioteca multimedia

Aplicación multiusuario con React, TypeScript, Vite y PostgreSQL. Explora nueve fichas editoriales o entra con una cuenta aprobada para crear una biblioteca privada. LEGO admite número de set, paso de montaje, porcentaje, favoritos y sesiones.

## Conexiones

Desde la pestaña **Conexiones** se pueden buscar álbumes en el catálogo español de Apple Music e importar tareas de un archivo JSON de Google Takeout. Cada resultado se revisa antes de guardar. La misma fuente y el mismo identificador se guardan una vez por biblioteca. Una colección de visitante se guarda en el navegador; las cuentas aprobadas escriben en PostgreSQL. Las colecciones de visitante y cuenta son independientes.

## Web pública

[Abre GGP BD en tu dominio](https://guillermogarcia137.github.io/ggp-bd/). El código React compilado se ha integrado en el repositorio de la web GGP; la comprobación HTTP pública sigue pendiente. El prototipo anterior se conserva en [legacy.html](https://guillermogarcia137.github.io/ggp-bd/legacy.html) para recuperar datos locales. [Flujo de compilación](https://github.com/guillermogarcia137/guillermogarcia137.github.io/actions/workflows/ggp-bd-release.yml) · [Publicación](https://github.com/guillermogarcia137/guillermogarcia137.github.io/pull/5).

## Interfaz

Navegación superior, categorías como pestañas, portadas sin tarjetas decorativas, textos breves y selector de cuatro temas (índigo, azul noche, grafito y claro). El tema se guarda en el navegador; no se sincroniza entre dispositivos. Se mantienen los filtros, el registro de sesiones, LEGO, favoritos y exportaciones. Esta revisión no modifica el esquema ni la autorización.

## Ejecutar

Se requiere Node 24. Ejecuta `npm ci`, `npm run dev` y abre la dirección indicada. Para validar usa `npm test` y `npm run build`. Las pruebas de navegador se ejecutan con `npx playwright install chromium` y `npm run test:e2e`.

## Acceso y sincronización

La aplicación usa el proyecto GGP-BD y su clave publicable. La vista pública contiene solo la selección incluida en el código. En Supabase Auth el administrador crea una cuenta con correo y contraseña por un canal privado, y habilita su UUID en `public.miembros`. El cliente no ofrece registro. El proveedor de Google se muestra cuando está habilitado en Supabase. Configurar redirecciones antes de activarlo.

Las fichas y sesiones se leen al iniciar, al recuperar el foco o la conexión, después de escribir y cada 30 segundos con la pestaña visible. PostgreSQL comprueba la versión de cada ficha para evitar sobrescribir cambios concurrentes. Las ediciones requieren conexión.

## Base de datos y comprobaciones

Para otra instalación aplica en orden los cuatro scripts de `database/postgresql/` en una base Supabase nueva. La prueba `tests/aislamiento.sql` comprueba dos miembros y una identidad sin aprobar en una transacción que se revierte. Los tests del modelo cubren búsqueda, filtros, LEGO y portadas. El despliegue público y la prueba con dos sesiones de Auth en dispositivos independientes siguen pendientes.

[Créditos visuales](docs/creditos.md) · [Integraciones previstas](docs/integrations.md) · [Arquitectura multiusuario](docs/multi-user.md)

## Historial del proyecto

<details><summary>Diseño y hoja de ruta anteriores al piloto React</summary>

## Qué es GGP BD

Una aplicación universal para organizar libros, cómics, mangas, animes, series, películas, música, videojuegos y cartas desde cualquier dispositivo. Busca centralizar colecciones dispersas, importar datos de servicios externos y permitir añadir contenido manualmente. Cada usuario tendrá su cuenta privada, con registro por invitación al inicio.

La idea nace de necesitar un espacio donde organizar qué leer, jugar o ver, sin convertir el ocio en obligaciones. El usuario podrá registrar capítulos completos, tiempo de lectura, episodios, sesiones de juego, favoritos y prioridades, sin spoilers.

## Funciones

| Área | Objetivo |
| --- | --- |
| Biblioteca | Catálogo de obras, ediciones, autores y formatos físicos/digitales |
| Descubrimiento | Portadas, ISBN, autocompletado, géneros, búsqueda |
| Actividad | Progreso por capítulo, episodio, porcentaje y sesiones |
| Colecciones | Favoritos, listas, filtros, prioridades, pendientes |
| Sincronización | Importaciones autorizadas, detección de duplicados y exportación |
| Multiusuario | Google, invitaciones, datos privados y cuentas conectadas por usuario |
| IA | Asistente opcional para registrar, recomendar y enriquecer datos |
| Dispositivos | Web adaptable/PWA; PC, móvil y tablet |

## Arquitectura elegida (implementación parcial)

| Tecnología | Función |
| --- | --- |
| TypeScript | Lenguaje principal, frontend y lógica de integración |
| React + Vite | Interfaz web modular y compilación estática |
| CSS | Diseño adaptable, oscuro/índigo y accesible |
| PostgreSQL | Base de datos relacional de producción |
| Supabase | PostgreSQL gestionado, Auth, REST y políticas RLS |
| Google OAuth/OIDC | Inicio de sesión, separado de permisos de Google Tasks |
| Edge Functions (TypeScript/Deno) | Integraciones privadas y operaciones privilegiadas |
| GitHub Pages | Demo pública inicial en el dominio existente |
| Cloudflare Pages | Alternativa gratuita futura si se necesita |
| PWA | Instalación desde navegador; apps nativas solo si aportan valor |
| Notion | Documentación y catálogo personal provisional |
| Google Drive | Copias y archivos opcionales, con permisos privados |
| Oracle SQL | Esquema educativo conservado; Java no es requisito |

Primero se evaluarán Yamtrack y Ryot para reutilizar funcionalidades donde encajen, respetando sus licencias. No se promete una migración ni una bifurcación hasta probarlos.

## Integraciones previstas

| Servicio | Estrategia inicial |
| --- | --- |
| Google Tasks | API oficial de solo lectura / Takeout |
| Whakoom | Importación de CSV PRO, si se necesita; sin API pública confirmada |
| Steam | API oficial con autorización y visibilidad |
| Epic Games / PlayStation | Exportaciones autorizadas o Playnite; investigar |
| Netflix | Historial CSV |
| HBO Max / Prime Video / Crunchyroll | Exportación disponible o registro manual |
| Letterboxd | CSV |
| Apple Music | MusicKit, sujeto a requisitos y costes |
| Spotify | OAuth; modo desarrollo exige Premium del propietario y tiene límites |
| Notion | Conexión opcional a una base por usuario |
| TMDB / Open Library / Google Books / AniList / IGDB / MusicBrainz | Metadatos sujetos a licencia, cuotas y atribución |

No es necesario contratar Whakoom PRO ahora. Se priorizan alternativas gratuitas y las integraciones con mayor utilidad. Ninguna cuenta externa está conectada todavía.

## Probar la versión anterior (referencia)

Abre [la demo](https://guillermogarcia137.github.io/ggp-bd/) o descarga y abre `web/index.html`. La demo utiliza almacenamiento local del navegador, permite añadir registros, buscar, filtrar, marcar favoritos, actualizar progreso, registrar minutos y exportar/importar JSON. No tiene autenticación, servidor ni sincronización.

## Estructura

```text
GGP-BD/
├── web/                      # Prototipo local HTML/CSS/JS
├── database/oracle/           # Esquema y consultas educativas
├── database/postgresql/       # Esquema base aplicado en Supabase
├── docs/                      # Integraciones y seguridad
└── README.md
```

## Hoja de ruta

- [x] Prototipo local y catálogo inicial en Notion
- [x] Esquema Oracle educativo y documentación multiusuario
- [x] Acceso desde la portada web GGP (publicación pendiente de verificar)
- [ ] Evaluar alternativas existentes y diseñar catálogo PostgreSQL
- [x] Crear proyecto gratuito independiente en Supabase
- [x] Aplicar siete tablas base con RLS y verificar permisos anónimos
- [ ] Configurar Google OAuth y aprobación de invitados
- [ ] Implementar interfaz TypeScript y RLS con pruebas de aislamiento
- [ ] Importar Google Tasks y CSV con revisión de coincidencias
- [ ] Metadatos, portadas y otras integraciones
- [ ] PWA, exportación, eliminación de cuenta, copias de seguridad
- [ ] IA opcional y conexión futura con ggpai

## Privacidad y contribución

No subir datos personales, exportaciones, secretos, tokens ni contraseñas a este repositorio público. Cada usuario tendrá datos aislados; el backend verificará su identidad y permisos. La documentación de Notion es personal y no se comparte como base de datos global.

El backend PostgreSQL inicial ya está creado; el frontend anterior se rediseñará. Las siete tablas tienen RLS activo, sin lectura anónima; falta probar dos cuentas reales. La integración con Drive y el inicio de sesión siguen pendientes. Consulta [continuación del desarrollo](docs/continuar-desarrollo.md).

El proyecto está en fase de prototipo. No hay despliegue de producción ni licencia definitiva seleccionada.


</details>
