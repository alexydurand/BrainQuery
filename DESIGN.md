---
name: BrainQuery
description: Sourced, dated and checked Data & BI quizzes; progress drawn as a Bertin matrix.
colors:
  paper: "#fafaf8"
  ink: "#1c1c1e"
  muted: "#55555a"
  rule: "#d8d8d3"
  faint: "#efefea"
  surface: "#ffffff"
  accent: "#c63a26"
  on-accent: "#ffffff"
  ok: "#1d7347"
  paper-dark: "#121214"
  ink-dark: "#edede8"
  muted-dark: "#a3a3a8"
  rule-dark: "#34343a"
  faint-dark: "#1e1e22"
  surface-dark: "#1a1a1e"
  accent-dark: "#f0604a"
  on-accent-dark: "#121214"
  ok-dark: "#4cc38a"
  code-bg: "#1c1c1e"
typography:
  display:
    fontFamily: "Public Sans Variable, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Public Sans Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Public Sans Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
  figure:
    fontFamily: "Public Sans Variable, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  body:
    fontFamily: "Public Sans Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Public Sans Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  mono:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
rounded:
  sm: "2px"
  control: "4px"
  card: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  button-secondary-hover:
    backgroundColor: "{colors.faint}"
  answer-option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "14px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "20px"
  nav-pill-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  tab-bar-item:
    rounded: "{rounded.full}"
    height: "56px"
    width: "68px"
---

# Design System: BrainQuery

## Overview

**Creative North Star: "The Bertin Sheet"**

BrainQuery reads like a printed sheet of graphic semiology: a paper ground, heavy ink type, ruled sections and one matrix of dots that draws progress instead of counting it. Mastery is a dot that grows; a wrong last answer is a hollow ring; the concept in progress turns red. The matrix is the app's face, and everything around it stays quiet so the dots can carry the meaning.

Density is moderate and reading-first: the whole interface is scaled up (18px base) because sessions are read on a phone at arm's length and on a Mac for long concept sheets. Sections are opened by a heavy ink rule rather than boxed; cards exist only where something deserves its own box. Red is scarce on purpose: it marks the one thing to press, the one concept you are on, and the answer you got wrong.

The world rejects the category default of quiz apps: pastel cards, progress rings, badges and confetti. Credibility comes from typographic weight, ruled structure and visible sourcing, not decoration.

**Key Characteristics:**
- 60/30/10: paper ground, ink for type, rules and the matrix, red for action and attention.
- Progress drawn as a Bertin matrix (concepts by questions, dot size = mastery).
- Sections opened by a 2px ink rule; 1px rules group within.
- Public Sans at 800 for display, Martian Mono for codes and numbering.
- Flat paper; the only shadow belongs to the floating phone tab bar.
- Light and dark themes with identical roles, toggled by a sun/moon button.

## Colors

A near-monochrome paper-and-ink palette with a single warm red and a green kept for correctness alone.

### Primary
- **Proofmark Red** (`accent`; dark `accent-dark`): the primary action button, the current concept (its number and its matrix dots), the "?" inside the logo, wrong-answer feedback (frame, letter tile, "Mauvaise réponse"), focus outlines and text selection. Text on it uses `on-accent` (white in light, paper-black in dark).

### Secondary
- **Ledger Green** (`ok`; dark `ok-dark`): a correct answer only (option frame, letter tile, "Bonne réponse", the check beside the right answer in the review, a passed step in the session progress strip). Never decorative, never a "success" banner colour.

### Neutral
- **Paper** (`paper`; dark `paper-dark`): the ground of every screen, inputs and secondary buttons.
- **Ink** (`ink`; dark `ink-dark`): all type, 2px section rules, secondary-button borders, matrix dots for non-current concepts, the selected option frame, active nav pills (ink fill, paper text).
- **Pencil Grey** (`muted`; dark `muted-dark`): subtitles, legends, labels under figures, concept numbers that are not current, inactive nav items.
- **Hairline** (`rule`; dark `rule-dark`): 1px grouping rules, card borders, unselected option frames, unseen matrix dots, untouched progress segments.
- **Wash** (`faint`; dark `faint-dark`): hover fills, inline code background, unselected letter tiles.
- **Card White** (`surface`; dark `surface-dark`): the background of cards and the floating tab bar only.
- **Terminal** (`code-bg`): code blocks in both themes (with a hairline border in dark mode).

### Named Rules
**The 60/30/10 Rule.** Paper covers the screen, ink carries type, rules and the matrix, red is at most a tenth. If two red things compete on one screen besides feedback, one of them is wrong.

**The Red Means Here Rule.** Red is reserved for the primary action, the current concept, the logo's "?" and a wrong answer. Never use it for headings, links, icons or decoration.

**The Green Means Right Rule.** Green appears only when an answer is correct. No green buttons, badges or success states elsewhere.

## Typography

**Display Font:** Public Sans Variable at 800 (with system-ui, sans-serif)
**Body Font:** Public Sans Variable at 400 to 700
**Label/Mono Font:** Martian Mono 400/600 (with ui-monospace, monospace)

**Character:** A sturdy, civic grotesque at heavy weights does the shouting; a wide technical mono marks codes and numbering like an index on a printed sheet. Numbers are tabular everywhere.

The root is set to 112.5% so every rem scales from 18px; the sizes below are rem and grow with it.

### Hierarchy
- **Display** (800, 2.25rem, 3rem on md+, line-height 1, tight tracking): the greeting ("Bonjour.", "Bonsoir."), the login title, the session score (up to 3.75rem).
- **Headline** (800, 1.5rem, 1.875rem on md+, tight tracking): screen titles in the shared header and the current concept name.
- **Title** (700, 1.25rem): section headings opened by a rule; session questions use 700 at 1.5rem with snug leading.
- **Figure** (800, 1.875rem to 2.25rem, tight tracking): key numbers (réussite, série, maîtrisées) with a muted unit or denominator at 1.125rem beside them and a 0.875rem muted label.
- **Body** (400, 1rem, relaxed leading for explanations): concept sheets are capped at 68ch.
- **Label** (400, 0.875rem, muted): subtitles, legends, verification lines.
- **Mono** (400/600, 0.75rem to 0.875rem): concept numbers zero-padded ("01"), question columns ("Q1"), answer letters, the "3 / 10" counter, code at 0.8rem.

### Named Rules
**The Index Rule.** Anything that is a code, an order or a count of position (01, Q1, A, 3 / 10) is set in Martian Mono; everything else is Public Sans.

**The Weight Not Size Rule.** Hierarchy comes from 800 against 400 and from rules, not from many sizes. Do not add sizes beyond the ramp above.

## Layout

Single column on phones, with 20px side padding (32px on md+). Main content is capped at 72rem for the dashboard screens (Accueil, Programme, Statistiques, Réglages) and 48rem for reading screens (Séance, Fiche); concept prose is further capped at 68ch.

On large screens (lg+) Accueil splits into two columns (1.5fr matrix and sections, 1fr next-action card and figures); Statistiques places the figures in a sticky left column (1fr) beside the matrices (2fr). Settings groups sit two-up from md.

Spacing follows a 4px base: 8px inside groups, 16px under a rule (pt-4), 24 to 32px between sections, 40px between major columns. The bottom of phone screens reserves room for the floating tab bar (pb-36); sessions hide all chrome and use pb-12.

The matrix grid uses 28px cells per question so dots align in columns across concepts, with a 1.75rem mono column for the concept number; on phones the dots wrap under the title.

## Elevation & Depth

Flat. Depth is expressed by rules and by the paper/surface tonal step, not by shadows. Cards are a 1px hairline border on Card White. The sticky top bar is paper at 90% with a backdrop blur and a hairline bottom border.

### Shadow Vocabulary
- **Floating bar** (`box-shadow: 0 2px 6px rgb(0 0 0 / 0.08), 0 16px 40px -12px rgb(0 0 0 / 0.35)`): the phone tab bar only, because it floats over scrolling content.

### Named Rules
**The Flat Paper Rule.** Nothing on the page casts a shadow. The one exception is the floating phone tab bar, which genuinely sits above the content.

## Shapes

Three corners, each with a job: square-ish 4px on controls (buttons, inputs, selects, answer options, code blocks, the confidence segmented control), 8px on cards, full round on navigation pills, the tab bar, the theme toggle, matrix dots and progress segments. Inner tiles (answer letters, confidence segments, inline code) step down to 2px.

Borders carry structure: 2px ink opens a section and frames interactive controls (secondary buttons, inputs, answer options when selected); 1px hairline groups content and frames cards. Icons are 24px line drawings with a 2px round stroke, matching the rule weight.

### Named Rules
**The Two Rules Rule.** A 2px ink rule opens a section; a 1px hairline rule groups inside it. Never box a section that a rule can open.

## Components

### Buttons
Heavy, rectangular and few.
- **Shape:** square-ish corners (4px), 14px by 20px padding, semibold.
- **Primary:** red fill, on-accent text, full width and 1.25rem text for the main action of a screen ("Séance du jour", "Valider", "Suivant"). One per screen. Hover brightens 10%.
- **Secondary:** paper with a 2px ink border; hover fills with Wash. Used for alternative sessions ("Séance libre", "Revoir les erreurs") and settings actions.
- **Link:** ink text with a 2px underline at 40% ink, offset 4px, solid on hover. Used for "Lire la fiche" and source hosts.
- **Disabled:** 40% opacity, not-allowed cursor.
- **Focus:** a 2px red outline offset by 2px, everywhere.

### Answer Options
- **Style:** full-width row, 2px hairline frame, 4px corners, 14px padding, a 28px mono letter tile (A to D) on Wash.
- **States:** hover and selected turn the frame ink, the selected tile fills ink. After validation the right option turns green (frame, tile with a check icon, "Bonne réponse"), the chosen wrong one turns red (cross icon, "Ta réponse"), the rest fade to 60%.
- **Confidence:** a segmented control inside a 2px ink frame; the chosen segment fills ink with paper text.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** Card White.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px hairline.
- **Internal Padding:** 20px, 24px on md+.
- **Use:** only the next-action block on desktop (lg+; on phones it is unboxed), the settings groups and the update notice. Everything else is opened by a rule.

### Inputs / Fields
- **Style:** paper background, 2px ink border, 4px corners, 12px padding, a semibold label above. Selects add a 20px chevron icon at the right.
- **Focus:** the global 2px red outline.
- **Error:** a semibold red message under the form.

### Navigation
- **Top bar (all sizes, hidden in sessions):** sticky, 64px tall, paper at 90% with blur and a hairline bottom rule. Logo plus "BrainQuery" at 800 on the left; on md+ text pills (Accueil, Programme, Statistiques, Réglages) with the active one filled ink with paper text, inactive muted with a Wash hover; the sun/moon toggle as a round 24px icon button at the far right.
- **Phone tab bar (below md):** a floating pill centered 12px above the safe area, Card White at 90% with blur, hairline border and the floating-bar shadow. Four 56 by 68px round icon buttons; the active one fills ink. It shrinks to 82% while scrolling down and returns on scroll up (300ms, cubic-bezier(0.16, 1, 0.3, 1)).
- **Screen header:** optional back chevron, a Headline title and an optional muted subtitle (in sessions: "01 · concept title"), with a right slot for the mono counter.

### Session Progress Strip
One 6px round segment per question: hairline when ahead, ink for the current one, green or red once answered.

### Bertin Matrix (signature)
One row per concept: mono zero-padded number, title, then one 28px cell per question. Dot size encodes mastery in five steps: unseen is a tiny 6px hairline dot, a wrong last answer is an 8px hollow ring (2px muted border), then filled dots of 14px, 18px and 22px. Filled dots are ink, or red for the current concept (whose number also turns red and title bold). A mono "Q1 to Qn" scale closes the matrix and a muted legend sentence explains the encoding. Concepts without questions read "à venir".

### Code Block
Terminal background in both themes, Martian Mono at 0.8rem, 4px corners, 16px padding, Prism vsDark highlighting for SQL and Python (DAX stays plain). Long lines wrap on phones so the value a question asks about stays visible.

### Logo
A magnifier drawn in ink (3px stroke) holding a question mark in red. It is the only place red appears as illustration.

### Sources and Verification
Quotes sit behind a 1px hairline left rule in italic with French guillemets; the host link and "consultée le" date follow in muted label size. The verification line is muted label text ending with an ink, bold "Non relue par un humain".

## Do's and Don'ts

### Do:
- **Do** keep the 60/30/10 split: paper ground, ink for type, rules and the matrix, red only for the primary action, the current concept, the logo "?" and a wrong answer.
- **Do** open every section with a 2px ink rule and group inside it with 1px hairlines.
- **Do** draw progress with the Bertin matrix encoding (dot size = mastery, hollow ring = wrong last answer, tiny hairline dot = unseen).
- **Do** set codes, numbering and positions (01, Q1, A, 3 / 10) in Martian Mono and everything else in Public Sans, with 800 for display.
- **Do** use 4px corners on controls, 8px on cards and full round only for navigation pills, dots and progress segments.
- **Do** reserve cards (8px, hairline border, Card White, no shadow) for the next action on desktop and grouped settings.
- **Do** keep roles identical in dark mode, swapping only values.

### Don't:
- **Don't** use red for headings, links, icons or decoration, and don't use green for anything but a correct answer.
- **Don't** add progress rings, badges, pastel cards or confetti; progress is drawn in the matrix.
- **Don't** add shadows to cards, buttons or panels; only the floating phone tab bar casts one.
- **Don't** box a section that a rule can open.
- **Don't** shrink the type: the 18px root is a reading commitment for phone sessions.
