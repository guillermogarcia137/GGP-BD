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
