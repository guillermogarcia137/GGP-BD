# Integration plan
Start with read-only imports, explicit authorization, preview and deduplication.
- Google Tasks: official OAuth tasks.readonly and list endpoints; or Google Takeout.
- Steam: official GetOwnedGames where account visibility and key allow.
- Whakoom and Letterboxd: user-exported CSV, inspect actual columns first.
- Netflix: profile viewing history CSV.
- Max, Prime Video, Crunchyroll, Epic and PlayStation: authorized export or manual initially; no public personal-library API assumed.
- Apple Music: MusicKit, developer requirements and user permission.
- Metadata: TMDB, AniList, Open Library, Google Books, IGDB, MusicBrainz; honor caching, licenses and quotas.
- Notion: initially manual editable catalog; future API with scoped access. Map provider+external ID to internal ID, review ambiguous matches, never overwrite user notes or silently delete.
- Evaluate Yamtrack/Ryot/Floppy first; no third-party code copied.
- Keep secrets and personal activity off public GitHub. No session cookies.

## Estado para las primeras pruebas · 2 de diciembre de 2026

Apple Music permite buscar álbumes en el catálogo español. Google Tasks admite JSON de Takeout. Letterboxd admite watched.csv y watchlist.csv. Netflix admite el CSV de actividad de un perfil y permite elegir película o serie antes de guardar cada título. Los visionados repetidos se agrupan por título y los episodios se conservan como entradas individuales. Cada importador muestra una vista previa. El visitante guarda en su dispositivo y cada cuenta aprobada guarda en su biblioteca de Supabase.

La prioridad para probar la sincronización entre iPhone y Windows es habilitar Google en Supabase y verificar dos usuarios reales. El acceso directo a Tasks requiere un consentimiento adicional. Quedan pendientes Steam, importaciones de juegos por Playnite, Whakoom y otros historiales de streaming. Para música personal quedan Apple Music y Spotify. Para ampliar el catálogo quedan los proveedores de metadatos y la búsqueda por número de set LEGO. Drive y Notion quedan como destinos opcionales de copia o intercambio.

## Acceso con Google · configuración de producción

En Supabase se ha guardado y verificado `https://guillermogarcia137.github.io/ggp-bd/` como Site URL y como URL de redirección permitida.

Falta crear un cliente OAuth de tipo aplicación web en Google Auth Platform. Su origen JavaScript autorizado es `https://guillermogarcia137.github.io` y su URI de redirección autorizada es `https://cdxmsopztfdgpnltcjkb.supabase.co/auth/v1/callback`. Introducir ID y secreto directamente en Authentication → Sign In / Providers → Google en Supabase. Con las credenciales guardadas, comprobar inicio de sesión, sincronización entre dos dispositivos y aislamiento entre dos cuentas aprobadas. El acceso a Google Tasks por API se configura por separado.

[Guía de Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

## Cuentas externas y temas de Web 3D

Steam usa OpenID para verificar la cuenta y GetOwnedGames para consultar la biblioteca visible. El enlace se guarda por cuenta aprobada de GGP BD. Desde Conexiones se puede revisar e incorporar títulos en bloque. Las reimportaciones añaden juegos nuevos por App ID y conservan cambios en fichas existentes. El tiempo de juego aparece en la vista previa. La sincronización se inicia desde el botón de consulta.

La tabla de enlaces y la función steam-library están desplegadas en GGP-BD. Para activar el flujo real falta guardar la clave de Steam Web API como secreto `STEAM_WEB_API_KEY` de la función en Supabase y probar la autorización con una cuenta real. Los detalles de juegos deben ser visibles para la API de Steam.

Apple Music personal requiere MusicKit en la web, una credencial de Apple Developer y autorización de cada usuario. Whakoom no documenta una API pública de vinculación. Se priorizan las conexiones directas para los siguientes servicios.

El selector de Apariencia incorpora las 50 paletas de [Web 3D](https://github.com/guillermogarcia137/3D), agrupadas, y el modo Sistema. Space Grotesk es la tipografía general. Las nuevas instalaciones empiezan en Tokyo Night y el navegador recuerda el tema elegido.

## Whakoom

En **Conexiones → Whakoom**, pega la URL pública del perfil o de la Comicteca y carga la lista. Elige una serie para previsualizar sus ejemplares en propiedad, con sus portadas y enlaces. Puedes seleccionar cuáles guardar. Cada ficha conserva el enlace de origen y usa un identificador estable derivado de la cuenta de GGP BD y del ID del ejemplar en Whakoom. Repetir la importación omite los ejemplares existentes y conserva sus datos y progreso.

La consulta se hace bajo demanda desde la función de Supabase `whakoom-library`, disponible para miembros aprobados. Utiliza las páginas públicas de Whakoom sin credenciales del servicio y sin CSV. El flujo actual se importa por series y no sincroniza borrados, privacidad ni progreso de lectura.
