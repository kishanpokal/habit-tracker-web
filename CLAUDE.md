# Claude / Agent Quick Rules for Ritualis

1. Follow `DESIGN.md` (**Risograph Duotone Studio Log**, `seed:26e66c370a442331`) and `AGENTS.md` strictly before modifying any UI or copy.
2. Keep every page aligned with Daylight Paper (`#EEF3F8`) / Dark Inkwell (`#0E121E`), `1px` hairline ink borders, max `2px` print-register ledge on primary focal plates/CTAs only, self-hosted `Bricolage Grotesque` + `Hanken Grotesk` + tabular `JetBrains Mono`, and `>=44px` touch targets.
3. Never introduce blur blobs, frosted glass, gradient headings, `U+2014` em dashes, equal 3-card SaaS grids, or fabricated social proof/ratings/pricing.
4. Preserve all Firebase Auth & Firestore data collections (`habits`, `habitLogs`, `journal`, `goals`, `focusSessions`, `manifest_*`) and run `tsc --noEmit` + `next build` after edits.
