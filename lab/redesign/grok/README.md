# Grok redesign concepts

Three homepage directions for [pmsorhaindo.com](https://pmsorhaindo.com). Preview-only (`noindex`), self-contained under this folder.

| Path | Name | Idea |
|------|------|------|
| [`a/`](./a/) | **Schematic** | Stark monochrome blueprint: control drawings, coordinate ticks, and a live probe readout that tracks pointer and keyboard focus. |
| [`b/`](./b/) | **Telemetry** | Instrument-panel calm: a status bus and channel strip that update as you move through the page. |
| [`c/`](./c/) | **Closed Loop** | Editorial layout with a persistent feedback-loop diagram that advances with scroll. |

## Signature interactions

- **A · Schematic** — Crosshair + coordinate readout follows the pointer (fine pointers) and snaps to the focused node on keyboard focus. Number keys `1–4` jump sections.
- **B · Telemetry** — Sticky status bus shows active channel, Amsterdam clock, and a light signal sparkline. Channel buttons + scroll intersection update the bus. Keys `0–4` select channels.
- **C · Closed Loop** — Side-rail control loop: path progress and stage labels track scroll position; stages are keyboard-activatable and scroll to the matching section. Respects `prefers-reduced-motion`.

## Facts used

Drawn from the current site / repo (homepage, CV, projects write-ups, contact):

- Senior Software Engineer at Elsevier (Utrecht); SciVal; AI-facing work noted on current homepage
- Prior: Ex Machina (React mobile for EA, Twitch); Brandwatch (JavaScript); Ash Gaming (localisation → mobile/HTML5)
- Education: BSc CS, Brighton (First); MSc, Sussex
- Stack listed on site: TypeScript, Python, Java
- Music as MyyQii; church organ; rig listed on current homepage
- Public projects / links already on the site (GitHub, LinkedIn, SoundCloud, myyqii.com, Modwerk)

## Placeholders / confirm with Michael

No invented employers, titles, or metrics were added. Please confirm or supply:

1. **[EMAIL]** — Contact page still shows `pmsorhaindo@gmail.com` (obfuscated). Confirm whether to surface an email on these concepts.
2. **[PROJECT OUTCOME]** — Public project blurbs describe what each repo *is*, not measured outcomes. Add one-line outcomes if you want stronger claims.
3. **LinkedIn** — Could not fetch LinkedIn during this run; career facts follow the current homepage / CV in-repo. Confirm nothing is stale (especially Elsevier title/scope and Ex Machina client names).
4. **Principles** — “How I work” lines are inferred from craft emphasis (structure, accessibility, restraint), not quoted from you. Edit freely.
