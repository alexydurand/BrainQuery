---
version: 1
slug: "site-src-app-tsx"
primary_target: "site/src/App.tsx"
related_targets: ["site/src/screens/Home.tsx","site/src/screens/Session.tsx"]
---

# Surface: BrainQuery app (all screens)

Mode: Operate. Mobile-first PWA (iPhone) and desktop (Mac, keyboard), French UI.
Job: answer a 10-question session, understand the mistake, see progress across 22 concepts.
User pins: text larger than before, colours split 60/30/10, light and dark themes with a sun/moon toggle in the header.

## Direction contract

THESIS: Progress is drawn, not counted: a Bertin matrix (concepts × questions, dot size = mastery) is the app's face. Refuses the category default of pastel cards, progress rings and badges.

OWN-WORLD: 60 % paper ground (#FAFAF8 / dark #121214), 30 % ink (#1C1C1E / dark #EDEDE8) carrying heavy type, rules and the matrix, 10 % red (#D6402B / dark #F0604A) reserved for the primary action and the current concept. Green only for a correct answer. No shadows, no rounded pills: 2px ink rules, square-ish 4px corners. System sans at heavy weights, system mono for codes (SQL·01, Q1).

STORY: The user sees at a glance where they stand, starts today's session with one red button, answers on large text, reads why, and comes back tomorrow.

FIRST VIEWPORT: Home on a 390px phone: "Bonjour." display 36px; one line of counts; the matrix of the current domain under a 2px rule; legend; current concept; three big numbers; red full-width "Séance du jour"; bottom tab bar. Sun/moon toggle top right.

FORM: Sémiologie graphique (Jacques Bertin), position 1 of my ordered list, chosen by the user as the pick card. seed:302748d116f02223

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
