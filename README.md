# GGP BD

Universal entertainment library. Personal data stays outside this public repository.

## Strategy
Notion-first usable catalog, evaluate existing self-hosted trackers (Yamtrack, Ryot, Floppy) before building a backend. Oracle SQL is an educational schema; a future PostgreSQL backend is optional.

## Features
Books, comics, manga, anime, films, TV, games, music, cards; editions, physical/digital ownership, favorites, progress, sessions, search and external identifiers.

## Quick start
Open `web/index.html` in a browser for the local prototype. Data is saved only in that browser; export JSON for backup. No real accounts connected.
Run `database/oracle/01_schema.sql` in an empty Oracle schema, then `02_queries.sql` for examples. Oracle scripts are not production deployment.

## Privacy
Never commit personal exports, API tokens, cookies or credentials. Use OAuth and official export mechanisms; sync only after explicit authorization.

## References
- https://github.com/FuzzyGrim/Yamtrack
- https://github.com/IgnisDa/ryot
- https://github.com/Amoenus/Floppy
- https://developers.google.com/workspace/tasks
- https://developers.notion.com/

Status: initial prototype, integrations planned, not deployed.
