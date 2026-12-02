# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One user: the author, who is learning Data & BI (SQL, modeling, Python, BI tools) and reviews with short quiz sessions. Usage is split evenly between iPhone (short sessions, one hand, anywhere) and Mac (longer sessions, keyboard shortcuts, reading concept sheets). Sign-ups are closed.

Secondary audience: people looking at the public repository as a portfolio (recruiters, peers). They see the app through README screenshots and demos, so it has to look credible and finished.

## Product Purpose

An installable, offline-capable PWA to progress through an ordered programme of 22 concepts: read the concept sheet, then answer multiple-choice questions scheduled by spaced repetition (SM-2). Progress syncs between devices. Success: the author keeps a steady daily habit and actually masters the programme.

## Positioning

Every question is sourced, dated and checked: a verbatim quote from an official page opened during writing, or a SQL `check` executed with DuckDB. Time-sensitive questions carry a review date and the app flags stale content. No AI runs inside the app.

## Operating Context

- Session: 10 questions by default (adjustable). Answer with tap or keyboard (1-4 / A-D, Enter), state confidence (sûr, hésitant, hasard), then see right/wrong, explanation of each option, the "règle d'or", the source block (link, quote, date) and a link to the sheet.
- Screens: Login, Accueil (due reviews, new questions, current concept, daily session, free session, review mistakes), Séance, Bilan, Programme, Fiche, Statistiques, Réglages (session size, theme, export JSON/CSV, sync, sign out).
- Content contains code (SQL, Python) with syntax highlighting.
- Works offline; sync happens at startup, when the network returns and at the end of a session.

## Capabilities and Constraints

- Stack fixed: React, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`. New dependencies must be free, open source, justified, and approved by the author.
- Interface and content in French, technical terms in English.
- Light, dark and system themes.
- 0 €: no paid service.

## Brand Commitments

- Name: BrainQuery.
- Honesty: each question shows that no human reviewed it (spec section 7.8) and offers a way to report an error.

## Evidence on Hand

Real content only: concept sheets in `concepts/`, questions in `questions/`. No users, testimonials or metrics exist; do not invent any.

## Product Principles

1. Proof before content: a question without a source or a check does not exist.
2. The learning loop comes first: answering, understanding the mistake and coming back tomorrow must be effortless.
3. Equally good on phone and desktop.
4. Honest about limits: show what is unchecked or stale.

## Accessibility & Inclusion

Comfortable reading is a requirement: text larger than the current default, good contrast in both themes, full keyboard use on desktop.
