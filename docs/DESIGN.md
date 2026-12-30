# Design Plan — Jack Alloussi Portfolio

## Direction (premium redesign)

**Visual thesis:** A specification sheet for a backend-leaning engineer — elevated to a dark-first, senior product UI. Contrast and CTA language borrow from enterprise CSC VR design principles (solid primary button, one brand colour, AA text pairs) without adopting CSC branding.

### Colour

The same burgundy, gold and charcoal as the social posts.

**Rules**

- Primary CTA is **wine** on light and **gold** on dark (`--color-cta`).
- `--color-brand` is for links, focus rings, system labels and accent fills.
- Gold `#BA9366` is never body text on white (too faint); light mode uses bronze `#7D5F33`.
- Never place light text on light surfaces or washed glass panels; elevated surfaces are solid tokens.
- Yellow/warn fills only — never yellow body text.

**Light**

| Role | Hex | Token |
| --- | --- | --- |
| Page | `#FFFFFF` | `--color-bg` |
| Elevated | `#FAF7F3` | `--color-surface` |
| Text | `#2B262D` | `--color-text` |
| Muted | `#645A62` | `--color-text-muted` |
| CTA | `#F6F1EA` on `#540816` | `--color-cta-fg` / `--color-cta` |
| Brand | `#540816` | `--color-brand` |
| Second accent | `#7D5F33` | `--color-accent` |

**Dark (default)**

| Role | Hex | Token |
| --- | --- | --- |
| Page | `#2B262D` | `--color-bg` |
| Elevated | `#332D35` / `#3A343D` | `--color-surface` / raised |
| Text | `#F6F1EA` | `--color-text` |
| Muted | `#CBBFC0` | `--color-text-muted` |
| CTA | `#2B262D` on `#BA9366` | `--color-cta-fg` / `--color-cta` |
| Brand | `#BA9366` | `--color-brand` |
| Second accent | `#E2A3AD` | `--color-accent` |

Theme defaults to **dark** when no `localStorage` preference exists. Manual toggle persists.

### Type

| Role | Face | Use |
| --- | --- | --- |
| Display | Syne 600–700 | Hero / page titles |
| Body | IBM Plex Sans 400–500 | Prose and UI |
| Mono | IBM Plex Mono 400–500 | System labels, tags, meta |

### Layout language

- System labels: uppercase mono (`SYSTEM.*` style eyebrows)
- Hero: status pill + large display + dual CTAs + side meta panel (LOC / VISA / GRAD)
- Skills: three-column technology matrix (no proficiency ranks)
- Projects: equal-height cards, case-study footer actions
- Case studies: sticky TOC + numbered narrative blocks
- Closing CTA: large statement + email

### Signature

**Status meta panel** — machine-readable availability and work-authorisation facts above the fold.

### Atmosphere

Ambient glow + subtle grid; parallax / particle mesh only on fine pointers. All non-essential motion respects `prefers-reduced-motion`.

## Home page scroll system

The home page is one connected sequence rather than stacked static sections:

- `ScrollProgress` — hairline progress bar fixed to the top edge.
- `SectionRail` — sticky section index (desktop only, `xl:` and up), highlights the section currently in view via `IntersectionObserver`.
- `HeroVisual` — two product screenshots and two "proof" chips drift at different parallax speeds behind the status panel.
- `ClipReveal` — portrait and photo-gallery images open from a masked inset as they scroll in, with a slight inner zoom settling to 1.
- `TechRibbon` — oversized outlined tech names drifting sideways, bridging Hero/About into Skills.
- `StackedCards` / `FeaturedProjectPanel` — featured projects pin and stack as the visitor scrolls through Projects, each card scaling down slightly under the next.
- `ExperienceTimeline`'s rail now draws itself with scroll progress (`scaleY` bound to `scrollYProgress`).
- `WordReveal` — the closing statement rises in word by word (never letter by letter, so Arabic joining survives).

All of the above animate `transform`/`opacity`/`clip-path` only, run through `useRichMotionCapability()` (fine pointer + hover + reduced-motion off + spare CPU cores) where the effect is more than a one-shot reveal, and degrade to the plain, fully-visible content under `prefers-reduced-motion` — the server-rendered markup never differs from the reduced-motion client render, only inline styles are conditionally applied, to avoid hydration mismatches.

RTL (`dir="rtl"`, Arabic): parallax, ribbon drift and the progress bar's transform-origin all flip via `rtl:` variants or the `useInlineSign()` hook, rather than per-language branching in each component.
