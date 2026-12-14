---
name: Aquarela Kids
description: A classroom routine board in EVA foam on a kraft-cream wall, where every moment of the child's day is a card the family can lift.
colors:
  tomato: "#cc3f25"
  tomato-edge: "#8f2a16"
  sun: "#ffc83d"
  sun-edge: "#c98e0c"
  sky: "#46a6e3"
  sky-edge: "#23739f"
  grass: "#4db36e"
  grass-edge: "#2c7d47"
  grass-ink: "#1f5c34"
  lilac: "#a877e6"
  lilac-edge: "#7146ad"
  care: "#b3261e"
  care-soft: "#fde7e4"
  ink: "#2a2320"
  ink-soft: "#5b504a"
  rule: "rgba(42, 35, 32, 0.18)"
  ground: "#f4ebdd"
  ground-deep: "#eadcc4"
  board: "#fffdf8"
  white: "#ffffff"
  paper-on-ink: "#efe6d8"
typography:
  display:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "clamp(44px, 6vw, 88px)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "clamp(34px, 4.4vw, 60px)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "23px"
    fontWeight: 600
    lineHeight: 1.2
  board-title:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 112"
  card-label:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    letterSpacing: "0.01em"
  button:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
  figure:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "clamp(40px, 4vw, 54px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  price:
    fontFamily: "Fredoka, system-ui, sans-serif"
    fontSize: "clamp(52px, 5vw, 72px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  body-lead:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.4
  caption:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  hand:
    fontFamily: "Caveat, Segoe Script, cursive"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.1
rounded:
  stamp: "8px"
  tile: "10px"
  band: "14px"
  eva: "16px"
  sheet: "24px"
  board: "28px"
  pill: "999px"
spacing:
  gutter: "clamp(18px, 4vw, 48px)"
  section: "clamp(56px, 7vw, 104px)"
  strip-gap: "16px"
  stack: "22px"
  board-pad: "26px 30px 24px"
components:
  button-primary:
    backgroundColor: "{colors.tomato}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.eva}"
    padding: "0 20px"
    height: "56px"
  button-secondary:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.eva}"
    padding: "0 20px"
    height: "56px"
  button-quiet:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
  button-outline:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.band}"
    padding: "0 20px"
    height: "52px"
  eva-card:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.ink}"
    typography: "{typography.card-label}"
    rounded: "{rounded.eva}"
    padding: "18px 10px 16px"
  board:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    rounded: "{rounded.board}"
    padding: "{spacing.board-pad}"
  care-flag:
    backgroundColor: "{colors.care-soft}"
    textColor: "{colors.care}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  detail-chip:
    backgroundColor: "rgba(77, 179, 110, 0.16)"
    textColor: "{colors.grass-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  time-stamp:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.board}"
    rounded: "{rounded.stamp}"
    padding: "4px 10px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "13px"
    padding: "12px 13px"
---

# Design System: Aquarela Kids

## Overview

**Creative North Star: "Quadro de Rotina"**

The interface is the routine board that hangs on a classroom wall. A white painted board with a thick ink outline sits on warm kraft-cream; the moments of the day are EVA foam cards held to a velcro strip; the educator's note is handwritten underneath. Everything a family sees is a physical object a teacher could have cut, glued and pinned, and every object carries the day's real information: a time, a note, a care flag. The world is warm and tactile, but it is a record, not a toy: type is legible first, decoration never hides a fact.

Scope matters. This world is shipped on the public surfaces (landing `/`, simulator `/simulador`, login `/login`, password recovery `/redefinir-senha`), all of which mount the `.rotina` scope and are light only. The parent portal (every screen under the `(responsavel)` route group) mounts `.rotina.rotina-app`, which maps the remaining app tokens onto the world and adds a night variant: under `data-theme="dark"` the ground and board turn warm dark brown, text turns kraft cream, and EVA foam keeps its colors with ink text, so the parent's dark-mode switch still works. The teacher area (every screen under the `(professor)` route group) and the admin area (every screen under the `(admin)` route group) mount the same `.rotina.rotina-app` scope with the same night variant. The older purple-and-mint token set in `src/styles/tokens.css` is now only the base the app scope maps over; it is not the target system. Shared components (recados, notifications, the stepper) read world values through fallbacks such as `var(--r-sun, …)` or `--bubble-mine-*`.

Density is generous on persuasion surfaces (one idea per section, long measure capped at 46 to 60ch) and compact inside objects (cards, sheets and chips pack real data tightly). Composition is asymmetric and hand-placed: objects tilt a degree or two as if pinned by hand, and straighten on small screens where tilt costs space.

The logo (`src/components/Logo/aquarela-logo.png`) is binding. Its paint splashes in yellow, purple and sky blue are the origin of the sun, lilac and sky foam colors; it is never recolored, redrawn or placed on a foam card.

**Key Characteristics:**
- Kraft-cream wall, white board, ink outline (3px) on every object that is meant to be touched or read as a thing.
- EVA foam cards in four colors with a darker same-hue foam edge; the foam edge is the material, not a decoration.
- Tomato appears only on the one primary action of a view.
- Care information is a red band with icon, border and text, never color alone.
- Fredoka for cut-foam display letters, Atkinson Hyperlegible Next for every sentence a parent reads, Caveat only for the educator's handwriting.
- Example content is always labeled "exemplo"; no invented numbers, testimonials or photos.

## Colors

A warm paper-and-ink base with five saturated foam colors, each paired with its own darker edge; one of them is held back for action and one red is held back for care.

### Primary
- **Tomato Foam** (tomato): the primary action and nothing else. "Agendar uma visita" and every form submit ("Entrar", "Definir senha e entrar", recovery submit). White text on it. Pressed and resting edges use **Tomato Edge** (tomato-edge).

### Secondary
- **Sun Foam** (sun): the warm highlight of the world. The cut strip under "ficha por ficha", the hover fill of quiet buttons and outline buttons, the "Agenda do dia" tag, the whole "Venha conhecer a escola" band, the nav underline, text selection, and the input focus halo (at 45%). Its edge, **Sun Edge** (sun-edge), is also the resting underline color of inline links.

### Tertiary
- **Sky Foam** (sky), **Grass Foam** (grass), **Lilac Foam** (lilac): routine-card colors, assigned per moment in `momentos.ts`, and plan header bands (sun, sky, grass, lilac in rotation). Each has its edge: **Sky Edge** (sky-edge), **Grass Edge** (grass-edge), **Lilac Edge** (lilac-edge). Grass Edge also colors check marks in plan lists and the border of positive notices.
- **Leaf Ink** (grass-ink): text on pale-grass fills (detail chips, success notice, PIX row). It is the readable dark of grass, never a fill.

### Care
- **Care Red** (care) on **Care Blush** (care-soft): allergies, medication, incidents, and form errors. Always as a bordered band or pill with an icon and words, plus a visually hidden "Cuidado:" prefix in the routine tray.

### Neutral
- **Classroom Ink** (ink): all text, all outlines, the time stamp fill, the numbered pins, the footer ground, focus outlines.
- **Faded Ink** (ink-soft): leads, supporting copy, meta lines, signatures, the "exemplo" marker.
- **Pencil Rule** (rule): dashed dividers in the tray, feature list and demo area; solid hairlines between sheet rows.
- **Kraft Cream** (ground): the wall. Page background of every public surface.
- **Deep Kraft** (ground-deep): the velcro strip, card tacks, the secondary button's foam edge.
- **Painted Board** (board): boards, sheets, plan bodies, the login card, picto discs.
- **White** (white): text on tomato, input field fill.
- **Chalk** (paper-on-ink): footer text on ink.

### Named Rules
**The One Tomato Rule.** Tomato marks the single primary action of a view (CTA or form submit). It is not a card color, not a highlight, not an illustration fill. If two tomato things are visible at once, they must be the same action.

**The Care Is Spoken Rule.** Care Red appears only for care information or errors, and only with an icon, a 2px Care Red border and text. A red tint without words is a defect.

**The Same-Hue Edge Rule.** A foam color never takes a black or grey edge. Its edge is its own darker hue (sun with sun-edge, sky with sky-edge), outlined again by ink.

## Typography

**Display Font:** Fredoka (variable, with `wdth` axis), fallback system-ui
**Body Font:** Atkinson Hyperlegible Next, fallback system-ui
**Handwriting Font:** Caveat (600, 700), fallback Segoe Script, cursive

**Character:** Fredoka reads like letters cut from foam: round, sturdy, set at weight 600 and tightened at large sizes. Atkinson Hyperlegible Next is chosen for parents reading on a phone after work; it carries every sentence. Caveat is the educator's hand, and only the educator's.

### Hierarchy
- **Display** (600, clamp(44px, 6vw, 88px), 0.98): the one page headline; the login greeting uses the same voice at clamp(48px, 5.6vw, 84px).
- **Headline** (600, clamp(34px, 4.4vw, 60px), 1.02): section headings.
- **Title** (600, 23px, 1.2): feature titles and step titles; 28px for plan names and the child's name on the sample sheet; 40px for the login form title.
- **Board Title** (600, 22px, uppercase, 0.08em, `wdth` 112): the title painted on the routine board ("Nossa rotina"). It is the board's own heading, not a label above another heading.
- **Card Label** (600, 19px): the name on an EVA card; 26px on the large login card.
- **Figure** (600, clamp(40px, 4vw, 54px), tabular figures): prices. Times use Fredoka 600 with tabular figures at 16 to 17px.
- **Body Lead** (400, 19px, 1.5, max 46 to 60ch): section leads and the tray note.
- **Body** (400, 16 to 17px, 1.5, max 56ch): running copy, list items, sheet rows.
- **Label** (700, 14 to 15px): nav links, quiet buttons, chips, notices, field labels.
- **Caption** (400, 13px): the "exemplo" marker and footer base.
- **Hand** (700, 22 to 28px): educator note and signature, slightly rotated.

### Named Rules
**The Cut Foam Rule.** Fredoka is only ever weight 600. Hierarchy comes from size and the `wdth` axis, not from weight changes.

**The Teacher's Hand Rule.** Caveat is used only for words an educator would write (a note, a signature, "Recado da Equipe Aquarela Kids"). Never for headings, buttons or UI labels.

## Layout

Landing content sits in a centered container (max 1280px) with a fluid gutter (`gutter`); sections breathe with `section` vertical padding. The login page uses a 1200px container split into a flexible left aside and a 460px board column; recovery uses a single 560px column.

The hero is a two-column grid (1.15fr / 1fr) with headline left and lead plus actions right, aligned to the baseline, followed by the full-width routine board. The routine strip is one row of seven cards (min 112px each, `strip-gap` 16px) that scrolls horizontally with snap and never wraps; on phones each card is fixed at 128px and the strip bleeds to the board edges. The "Como você acompanha" section is a 1.1fr / 0.9fr split with the sample sheet sticky beside the numbered list. Plans use an auto-fit grid (min 260px). The visit band is full-bleed sun with content in two columns.

Breakpoints: 1024px collapses every two-column grid to one; 900px stacks the login aside above the board and reduces the aside to the mini strip; 860px hides section anchors, leaving logo and "Entrar"; 720px tightens the board; 520px stacks CTAs full width and removes sheet tilt. Touch targets are at least 44px everywhere; primary buttons are 56px.

**The Unbroken Strip Rule.** The day is one row. At any width the seven moments stay on a single strip in order; the strip scrolls, it never wraps into a grid.

## Elevation & Depth

Depth is physical. Two kinds of objects exist: foam pieces (cards, primary and secondary buttons, the sun tab on the recovery note) that have thickness, and paper pieces (boards, sheets, plan cards, the login board) that rest flat and cast a long soft drop. Nothing glows, nothing blurs its background.

### Shadow Vocabulary
- **Foam edge** (`box-shadow: 0 6px 0 -1px <edge>, 0 6px 0 2px #2a2320, 0 10px 18px -12px rgba(42, 35, 32, 0.45)`): the thickness of an EVA card. A zero-blur band in the card's own darker hue, a zero-blur ink line under it, then the soft drop. Buttons use the same recipe at 5px; mini cards and demo buttons at 3px without the drop.
- **Foam pressed** (`box-shadow: 0 2px 0 -1px <edge>, 0 2px 0 2px #2a2320`): the button pushed into the board, paired with `translateY(3px) scale(0.98)`.
- **Foam lifted** (`box-shadow: 0 6px 0 -1px <edge>, 0 6px 0 2px #2a2320, 0 26px 28px -16px rgba(42, 35, 32, 0.6)`): the selected routine card peeled off the velcro.
- **Soft drop** (`box-shadow: 0 10px 18px -12px rgba(42, 35, 32, 0.45)`): small foam objects (the cut strip under the headline).
- **Paper drop** (`box-shadow: 0 30px 50px -34px rgba(42, 35, 32, 0.55)`; sheets and the login board deepen to `0 34px 56px -36px rgba(42, 35, 32, 0.6)`): boards and sheets resting on the wall.

### Named Rules
**The Foam Is The Material Rule.** The zero-blur offset edge exists only because foam has thickness. It is allowed only on foam objects, only in the object's own darker hue plus ink, and always with the soft drop or the press. A flat black offset block is not this world.

**The Paper Lies Flat Rule.** Paper objects never get a foam edge. They get the long negative-spread paper drop and a 3px ink outline.

## Shapes

Every touchable or readable object has a 3px Classroom Ink outline (2 to 2.5px on small pieces and pills). Corners are soft but not bubbly: foam cards and primary buttons at `eva` (16px), bands, alerts and outline buttons at `band` (14px), sheets and plan cards at `sheet` (24px), the routine board and login board at `board` (28px, 22px on phones), small tiles at `tile` (10 to 12px), the time stamp at `stamp` (8px), and quiet buttons, chips and tags at `pill`. Picto discs and numbered pins are perfect circles.

Hand placement is part of the form: cards and sheets rotate between -4deg and +2.5deg (the selected card -2.5deg, alternating sign; the sheet 1.2deg; the stamp -2deg; the cut strip -1.8deg; visit steps -1.5, 1, -0.8deg). Rotation is removed where it would cost space on small screens. Textures are drawn, not photographed: velcro and tacks are a 5 to 6px dot grid on Deep Kraft; the recovery note is ruled in sky lines with a lilac margin rule.

Every page ground is velcro felt: the `.rotina` scope paints an 18px dot grid (`--r-velcro-dot`, ink at 16% on day, cream at 7% on night) over the kraft ground, so the boards and cards read as things pinned to the wall. It lives only on the ground layer; shells keep their `main` area transparent so it shows through, while boards, sheets and the sidebar stay solid. The texture is static and removed in print.

## Components

### Buttons
Chunky foam pieces you press into the board.
- **Shape:** soft corner (`eva`, 16px), 3px ink outline, 56px tall.
- **Primary:** Tomato Foam with white Fredoka 600 at 18px (20px on full-width form submits), icon left, foam edge in Tomato Edge.
- **Secondary:** Painted Board with ink text, foam edge in Deep Kraft. Used beside the primary ("Simular mensalidade").
- **Hover / Focus / Active:** lifts 2px on fine pointers only; presses to the foam-pressed state on active; 3px ink focus outline offset 3px. Disabled submits drop to 0.7 opacity with a progress cursor.
- **Quiet:** pill, 44px, 2.5px ink outline on Painted Board, label type; fills Sun on hover ("Entrar" in the top bar).
- **Outline:** `band` corners, 52px (46px in recovery), 2.5px ink outline, no foam edge; fills with the plan's band color or Sun on hover ("Simular este plano", "Reenviar").

### Chips
- **Detail chip:** pale grass fill with Leaf Ink label and a 16px icon; for neutral facts (presence, acceptance, photos).
- **Care flag:** Care Blush fill, 2px Care Red border, Care Red label and icon; for medication, allergy and incident.
- **Tag:** Sun pill with 2px ink outline and 13px bold label ("Agenda do dia"); the "agora" badge is an ink pill with board text on the current card.

### Cards / Containers
- **Routine board:** Painted Board, `board` corners, 3px ink outline, paper drop, `board-pad` padding; holds the board title, the velcro strip and the message tray under a dashed rule.
- **Sample sheet:** Painted Board, `sheet` corners, rotated 1.2deg, sticky beside the feature list; rows separated by hairline rules; times in tabular Fredoka; icons in 36px kraft tiles.
- **Plan card:** Painted Board body with a colored header band separated by a 3px ink rule; price in Figure type; check list in Grass Edge; outline button pinned to the bottom.
- **Recovery note:** ruled notebook paper with a sun tab, slightly rotated, signed in Caveat.

### Inputs / Fields
- **Style:** white field, 13px corners, 1.5px border at 50% ink inside the world's auth screens, 18px icon left, 16px text, 14px bold ink label above.
- **Focus:** border turns ink, 3px Sun halo at 45%.
- **Error:** border and message in Care Red; page-level errors use the care band with an alert icon.

### Navigation
- **Top bar:** logo left (112px), section anchors right in 15px bold ink with a Sun underline that grows from the left on hover (4px, 220ms), quiet "Entrar" pill at the end. Below 860px only logo and "Entrar" remain.
- **Links:** inline links are bold ink with a 3px Sun Edge underline that turns ink on hover.
- **Footer:** Classroom Ink ground, Chalk text, Sun on link hover.
- **Parent portal side rail:** Painted Board rail with a 2.5px line on the right; destinations in 18px Fredoka; the current one is a Sun foam chip (ink border, foam-lifted shadow), the rest stay flat ink-soft text. On phones the rail becomes a slide-in sheet (260ms ease-out), closed by the X, the scrim or Escape.
- **Parent portal content:** sections are Painted Board sheets (2.5px line, 24px radius, drop shadow). Each agenda entry type has one foam color (meal Grass, sleep and hygiene Sky, activity and homework Lilac, mood and attendance Sun); medication and incidents always use the care band with an icon. The teacher's daily letter is lined paper with a Sun tape, a Caveat greeting and a Caveat signature. Tomato appears only on the payment action (Pagar, PIX confirm).
- **Teacher area:** same side rail and board cards as the parent portal. Class, student and event cards are Painted Board tiles with a foam letter or avatar; agenda status is a foam pill (Sun pending, Sky registered, Grass sent). The daily agenda form gives each section a foam icon tile (Sky routine, Grass activity and mood, care red for incidents); selected chips turn Sky or Grass foam with ink text, incident chips turn care red, and the allergy and medication strip is always the care band. Lesson plans are lined paper with a Sun date pill. Tomato appears only on Salvar and on modal confirm actions.
- **Admin area:** same side rail. Lists are Painted Board tables (cream header row with a dashed rule, Fredoka names, 38px outlined icon actions). Dashboard KPIs are boards with a foam icon tile (Grass income, Sun expenses, Sky balance, care red for overdue families); the income × expenses chart keeps its validated series colors (income #2F7FCB, expenses #C7522B). The child sign-up stepper uses Sun for the current step and Grass for finished ones; health tags are Sky foam, allergy tags care red. The printable child record stays a white paper sheet in ink. Tomato marks the one primary action per screen (Adicionar, Continuar, Salvar).

### EVA Routine Card (signature)
A foam card for one moment of the day: color from the moment, 62px Painted Board picto disc with a 3px ink ring and a lucide icon at stroke 2.25, the moment name in Card Label type, and a dotted kraft tack at the top. On the board it is a tab: hover tilts it up 4px and -1deg; selection peels it 14px off the velcro with a 2.5deg alternating tilt and the foam-lifted shadow using `--r-ease-peel` (380ms); arrow keys, Home and End move selection, and the tray below crossfades the time-stamped note (280ms, 6px rise, 4px blur in). The visitor's local hour picks the starting card on school days. With reduced motion, no transform happens and the note only fades (160ms).

## Do's and Don'ts

### Do:
- **Do** scope every surface of this world under the `.rotina` class and use its `--r-*` tokens; nothing outside `.rotina` inherits them.
- **Do** keep Tomato for the single primary action per view; everything else is ink, board or a foam color.
- **Do** give every foam object its own same-hue edge plus an ink line plus the soft drop, and every paper object a 3px ink outline plus the paper drop.
- **Do** show care information as a Care Blush band or pill with a 2px Care Red border, an icon and words.
- **Do** label every sample day, name or agenda with a visible "exemplo" marker in Caption type.
- **Do** pair every lucide icon with text, at one consistent stroke (2.25 to 2.6).
- **Do** gate hover lifts behind `(hover: hover) and (pointer: fine)`, use `--r-ease-out` (cubic-bezier(0.23, 1, 0.32, 1)) for state changes at 160 to 400ms, and drop transforms under `prefers-reduced-motion`.
- **Do** keep the routine strip a single scrolling row of seven cards with a time stamp on every note.

### Don't:
- **Don't** use `--r-ease-peel` (cubic-bezier(0.34, 1.3, 0.64, 1)) for anything but the card lifting off the velcro.
- **Don't** put a kicker, eyebrow or small uppercase label above a heading.
- **Don't** invent family counts, ratings, percentages, testimonials or photos; prices come only from the API.
- **Don't** use Care Red for decoration, emphasis or the primary action, and don't signal care by color alone.
- **Don't** give a foam object a black or grey offset edge, and don't give paper objects a foam edge.
- **Don't** use Caveat for anything the educator would not write by hand.
- **Don't** recolor, redraw or place the logo on a foam card.
- **Don't** build new screens on the purple `#7c5ae6` and mint system in `src/styles/tokens.css`; it is the not-yet-migrated incumbent of the logged-in app, not the target.
- **Don't** use a split hero with a phone mockup, a stats band, a testimonial row or an icon-card grid.
