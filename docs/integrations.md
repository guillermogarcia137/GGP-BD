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
