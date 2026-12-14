# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Prospective parents (primary for public pages).** Families in the school's region (Paraíba, DDD 83) researching a berçário/hotelzinho for children 1–8 years. They decide on trust: who cares for the child, how they will know how the day went, how much it costs. Persona "Fernando, pai interessado" in docs/00-Visao-Produto-PRD.md.
- **Current families (responsáveis).** Working parents who check the child's day on their phone and pay the monthly fee via PIX.
- **Educators (professores).** Register the daily agenda per child on phone/tablet, many times a day.
- **Administration (diretora).** Runs the school: registrations, classes, finances, pricing.

Public surfaces (landing, simulador, login, redefinir senha) serve prospective parents first; login and password recovery serve all three logged-in roles.

## Product Purpose

Aquarela Kids is a berçário/hotelzinho and the web platform that runs it. The platform replaces the paper caderno de recados and loose spreadsheets: educators log each child's day (meals and acceptance, naps, activities, mood, diapers, medication, intercorrências, presence, homework, attachments), parents follow it live, receive recados and photo murals, and pay monthly fees via PIX inside the app. Admin manages cadastros, turmas, finances, and the prices that feed the public simulator.

Success on the public landing: a prospective parent understands what a day at Aquarela looks like and how they will follow it, then schedules a visit (WhatsApp) or simulates the monthly fee.

## Positioning

The family sees the real day as it happens, written by the educator who cared for the child: what they ate and how much, when they slept, how they felt, any medication or incident highlighted, plus photos and recados. Payment is PIX in the same app. A school without its own platform cannot show this.

## Operating Context

- Contact: WhatsApp +55 83 98749-8532, Instagram @bercarioquarelakids, aquarela.kidshappy@gmail.com.
- Prices are live from `GET /config/precos/planos` (public); the landing and `/simulador` must never hardcode or invent prices or discounts.
- Auth via AWS Cognito (Amplify v6). Login redirects by role. First access may require setting a new password. Password recovery sends an e-mail link valid 1 hour, single use.
- Health and safety data (alergias, medicações, intercorrências) always highlighted with icon + text.

## Capabilities and Constraints

- Next.js 16 App Router, React 19, CSS Modules, lucide-react icons, react-hook-form + yup. Theme light/dark via ThemeContext.
- LGPD: children's sensitive data; no PII in URLs, logs, or localStorage. Photos of children require consentimentoImagem.
- Pricing, discounts, and plan list come only from the API.

## Brand Commitments

- Name: Aquarela Kids. Voice: Brazilian Portuguese, warm, plain, "a gente", no jargon.
- Logo is binding: `src/components/Logo/aquarela-logo.png` (paint splashes in yellow, purple, sky blue; "AQUARELA" in white blocky letters, "KiDS" hand-lettered in red/yellow/blue/purple). Everything else about the visual identity may be replaced.

## Evidence on Hand

- Real: product capabilities above, contact channels, live plan prices from the API, the app screens themselves.
- Absent, must not be fabricated: family counts, ratings, percentages, testimonials, named parents, awards. The previous landing's "+40 famílias / 12 turmas / 98% / 4,9" and three named testimonials were placeholders and are removed.
- No real photos of the school yet. Imagery must be illustration, paint material, type, or the product's own UI; stock or generated photos must be labeled as placeholders.

## Product Principles

1. Show the child's day, don't describe the app.
2. Trust is earned by honesty: real capabilities, real prices, no invented proof.
3. The next step for a family is a visit, not a signup.
4. Care information is never hidden behind color alone.
5. Speed for people who use it daily; warmth for people who are deciding.

## Accessibility & Inclusion

WCAG AA contrast, visible focus, touch targets ≥ 44px, icons always paired with text, prefers-reduced-motion respected. Mobile-first: parents and educators use phones.
