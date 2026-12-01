# Multi-user architecture

GGP BD is a multi-user product, not just a personal database. A shared metadata catalog is separate from private user libraries, copies, sessions, progress, ratings and integrations.

## Identity and authorization
Use OIDC issuer + subject as the stable account identity. Validate tokens server-side; never trust a user ID passed by the browser. Restrict every private read/write and background sync job to the authenticated owner. Use secure sessions, CSRF protection, HTTPS, rate limits and encrypted provider tokens. Do not log secrets or commit personal exports. Google sign-in does not grant Google Tasks access; request separate read-only OAuth consent.

## Onboarding
Sign in; select categories; add manually or connect providers; preview imports and confirm ambiguous matches. Users may revoke integrations, export or delete data. No shared Notion workspace for private libraries: optional Notion connection per user, scoped to their chosen database.

## Acceptance criteria before public registration
- Two independent test users cannot read, edit or delete each other's private data, even by guessing IDs.
- Import repeated twice does not duplicate records; conflicting matches require review.
- Revocation stops sync jobs; no secrets in logs; export and deletion verified.
- Database backup and restore tested; privacy notice and provider terms checked.
- Catalog moderation and abuse protections in place.
- Start invitation-only, then consider open registration.

## Reuse first
Evaluate https://github.com/FuzzyGrim/Yamtrack and https://github.com/IgnisDa/ryot for multi-user tracking, authentication, deployment, Spanish metadata, extensions, export and license obligations before choosing a backend.
The current static web prototype has local storage only: no real authentication, isolation across users of the same browser, remote sync or server. Do not deploy it as a production service.
