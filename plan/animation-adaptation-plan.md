# Portfolio Animation Audit & RI.Studio Adaptation Plan

**Target Reference:** `https://www.rikoutaku.work/` (RI.Studio)  
**Target Codebase:** `/Users/saswatranjan/saswat-workspace/projects/portfolio` (Next.js `16.3.4`, React `19.2.8`, Tailwind CSS `^4`, GSAP `^3.15.0`, Framer Motion `^13.2.0`)  
**Design System:** **Blueprint Systematic** (`#060b13` dark / `#f0f5fa` light, `#38bdf8` / `#0284c7` electric cyan accent, `24px` `.blueprint-grid-24`, `Plus Jakarta Sans` + `Outfit` + `JetBrains Mono`)

---

## 1. Whole-Project Motion Audit (What Exists Today)

### 1.1 Active Production Animations

| Area | File(s) | Current Motion Implementation | Gap / Opportunity |
| :--- | :--- | :--- | :--- |
| **Navbar & Brand** | [Navbar.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Navbar.tsx), [GooeyNav.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/GooeyNav.tsx), [SRLogoMark.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/SRLogoMark.tsx) | SVG `#liquid-gooey-filter` metaball pill (`GooeyNav`), `HoverRollText`, CSS polygon shift on `SRLogoMark` hover, `CoordinateInkButton`, `DevTerminalModal` (`framer-motion` spring) | `SRLogoMark` only reacts on direct hover rather than ambient pointer tracking; no hairline scroll-progress indicator under navbar; mobile drawer uses abrupt conditional mount |
| **Theme Switcher** | [ThemeToggle.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/ThemeToggle.tsx), [globals.css](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/app/globals.css) | View Transitions API circular `clip-path` wave ripple + `Moon`/`Sun` celestial scale-rotate morph + `.theme-transitioning` fallback | Works well; already matches high-craft interaction standards |
| **Hero Section** | [Hero.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/home/components/Hero.tsx), [ElasticHeroName.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/home/components/ElasticHeroName.tsx) | rAF pointer radial spotlight (`--hero-x`/`--hero-y`), staggered `.hero-enter` (`d1`–`d3`), 2D canvas spring-coupled typography with click shockwaves, `PrecisionDecode`, `MagneticButton` + `CoordinateInkButton` | Mobile `<h1>` uses simple fade-up rather than masked line clip-reveal; hero lacks subtle blueprint reticle/parallax telemetry response on scroll exit |
| **Tech Marquee** | [TechMarquee.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/TechMarquee.tsx) | CSS infinite dual-track marquee (`34s linear`) with `.marquee-mask` and hover-pause | Speed is constant; does not respond to scroll velocity or scroll direction |
| **Capabilities Grid** | [TechStack.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/TechStack.tsx) | Desktop `SiblingDimContainer`/`SiblingDimItem` + `SpotlightCard`; mobile 4-tab underline switcher with `.hero-enter` | Mobile tab switch lacks directional slide (`SharedAxisTabs`) and sliding active indicator bar; desktop bottom metrics (`3+ Years`) are static text |
| **Selected Work** | [WorkSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/WorkSection.tsx), [SpecSheetFlipCard.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/SpecSheetFlipCard.tsx) | Desktop (`md+`) GSAP `ScrollTrigger` pinned horizontal track (`5` projects) + `rotateY(180deg)` spec flip + `SpotlightCard` + `HoverRollText`; mobile accordion list | Desktop cards lack a cursor-following action lens / directional media veil; mobile accordion expands/collapses abruptly (`{isExpanded && ...}`) without `0fr -> 1fr` grid transition |
| **Language Strip** | [CodebaseLanguageStrip.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/CodebaseLanguageStrip.tsx) | `IntersectionObserver` + staggered `scaleX(0 -> 1)` segments + hover dimming | Clean and fast; could animate the active language readout swap |
| **Career Timeline** | [CareerSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/CareerSection.tsx), [CareerSection.css](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/CareerSection.css) | GSAP `ScrollTrigger` (`scrub: 0.8`) driving `.career-timeline` (`scaleY`) and `.career-info-box` fade-up; CSS milestone node scale | Mobile `View impact` list mounts/unmounts abruptly without height animation |
| **Contact & Footer** | [ContactSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/contact/components/ContactSection.tsx), [Footer.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Footer.tsx) | `CoordinateInkButton`, icon swap on copy, `HoverRollLink` in footer | Mobile `Send a Quick Message` toggle is instant show/hide; topic preset selection lacks sliding pill or subtle form prefill pulse; footer lacks interactive `BACK TO TOP ↑` scramble CTA |
| **Projects Catalog & Detail** | [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx), [ProjectDetailView.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectDetailView.tsx) | `ScrollReveal` + `SpotlightCard` on catalog; static editorial layout on `/projects/[slug]` | Category filter pills have no sliding indicator; filtering cards has no transition; `ProjectDetailView` has **no** scroll reveals, **no** SVG pipeline timeline animation, and **does not mount** the already-built `ProjectComparisonScrubber` |
| **About Page** | [AboutOverview.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/AboutOverview.tsx) | `SpotlightCard` on Philosophy grid + `CoordinateInkButton` | Entire page lacks `ScrollReveal`, `OdometerCounter` on metrics (`3+ YOE`, `98%`, `85%+`), and `SiblingDim` focus on skill/experience cards |
| **Playground & Companion** | [PlaygroundHub.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/playground/components/PlaygroundHub.tsx), [DeferredCompanionWidget.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/companion/components/DeferredCompanionWidget.tsx) | 10 heavy interactive canvas/WebGL/RK4 labs + MOCHI-04 floating reaction widget | Well isolated via `next/dynamic` (`ssr: false`); good boundary keeping heavy shaders off `/` |

### 1.2 Built-But-Unused & Orphaned Motion Assets in This Repo

Before writing new animation code from scratch, note how much is **already built** in `src/` and `dev/`:

1. **Unused in `src/components/ui/motion/`:**
   - [OdometerCounter.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/OdometerCounter.tsx) — `IntersectionObserver` vertical digit drum roll (`0–9` with `tabular-nums`), currently imported nowhere.
   - [HairlineSpotlightCard.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/HairlineSpotlightCard.tsx) — overlaps with [SpotlightCard.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/SpotlightCard.tsx) and is currently unused.
   - [CopyCommandPill.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/CopyCommandPill.tsx) — interactive terminal copy pill, currently unused.
2. **Unused in `src/components/ui/` & `src/features/projects/`:**
   - [AnimatedCounter.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/AnimatedCounter.tsx) — easeOutExpo numeric counter, currently unused.
   - [ProjectComparisonScrubber.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectComparisonScrubber.tsx) — wraps [BeforeAfterScrubber.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/BeforeAfterScrubber.tsx) with custom interactive engineering comparisons specifically for `ai-learning-platform`, `reviewsage-ai`, `orbito`, and fallback projects, yet is **never imported** in `ProjectDetailView.tsx`!
3. **Unmounted in `src/components/loaders/`:**
   - [Preloader.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/loaders/Preloader.tsx), [CurtainLoader.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/loaders/CurtainLoader.tsx), [SpotlightLoader.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/loaders/SpotlightLoader.tsx) — not mounted in `layout.tsx`.
4. **Already Prototyped in `dev/` (Ready to Promote to `src/components/ui/motion/`):**
   - From [portfolio_ui_motion_kit.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/dev/portfolio_ui_motion_kit.tsx): `MaskedLineReveal`, `DirectionalCurtainCard`, `ScrollWordReveal`, `ClipPathFrameUnveil`, `MeasuredSegmentedTabs`, `GridAccordionItem`.
   - From [portfolio_ui_motion_kit_vol_2.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/dev/portfolio_ui_motion_kit_vol_2.tsx): `LouverWord`, `FloatingPreviewIndex`, `ScrubbablePreviewCard`, `ScrollSvgTimeline`, `VelocityMarquee`, `InsetScaleReveal`, `SharedAxisTabs`, `MorphingStatusPill`, `InkSweepLink`.
   - From [next_js_motion_studies_vol_3.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/dev/next_js_motion_studies_vol_3.tsx): `MonographShelfStudy`, `MagneticDetentDialStudy`, `FlipLayoutMorphStudy`, `SlitScanKineticTypeStudy`.

---

## 2. What to Adapt from `rikoutaku.work` (RI.Studio) — and What to Skip

### 2.1 Skip (Wrong Fit or Performance Cost for This Portfolio)

| RI.Studio Pattern | Why Skip / Do Not Copy Directly | What to Do Instead |
| :--- | :--- | :--- |
| **Full-viewport Three.js `.glb` 3D room (`1.87 MB` + Draco WASM)** on `/` | RI.Studio sells 3D/spatial art direction; Saswat's portfolio sells **Full-Stack Systems, Applied AI & Production Engineering**. Loading Three.js on `/` would bloat JS, hurt mobile LCP/battery, and compete with `ElasticHeroName` + `.blueprint-grid-24`. | Keep GPU/WebGL showcases inside `/playground` (`Radiance2D`, `SolarMonoliths`, `LiquidInk`) and use lightweight SVG + CSS/GSAP spatial choreography on `/`. |
| **Blocking full-screen splash loaders** (`CurtainLoader` / `SpotlightLoader`) | Even RI.Studio avoided an opaque blocking splash overlay (achieving `553 ms` LCP by animating the stage live). Blocking `body` with `opacity-0` for `2.2s` hurts perceived speed and Core Web Vitals. | Keep `Preloader` unmounted. Use non-blocking masked line/grid entrance (`MaskedLineReveal` + `.blueprint-grid-24` pulse) that paints immediately at `t = 0`. |
| **Unresponsive `4760×2748` thumbnail images** | RI.Studio shipped raw `1.81 MB` JPEGs into `646px` cards. | Keep `next/image` with `formats: ["image/avif", "image/webp"]` and tight `sizes` props already configured in [next.config.ts](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/next.config.ts). |

### 2.2 Adapt (High-Value Animations Adapted to Blueprint Systematic)

| # | RI.Studio Technique | Adapted Concept for Saswat's Portfolio | Target Route / Component | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **`.ri-lens` circular cursor badge** (`112×112px` difference-blend circle + image scale + `VIEW PROJECT ↗` pill on work hover) | **`BlueprintCursorLens`**: Fine-pointer (`(hover: hover) and (pointer: fine)`) damped rAF cursor lens showing `INSPECT ↗` / `CASE STUDY ↗` with subtle cyan hairline ring + `mix-blend-difference` accent over project thumbnails, synced with image `scale(1.05)` and arrow rotation. | [WorkSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/WorkSection.tsx), [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx) | **P0** |
| **2** | **`data-fx="media" data-variant="block"`** (solid cobalt block wipe reveal across frames & titles) | **`BlueprintCurtainReveal`** (new variant on [ScrollReveal.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/ScrollReveal.tsx) + `MaskedLineReveal` + `ClipPathFrameUnveil`): Sweeps a `--color-accent` wipe bar across media thumbnails & display `<h2>` headers instead of generic `opacity + translateY(14px)`. | Section headers on `/`, [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx), [ProjectDetailView.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectDetailView.tsx) | **P0** |
| **3** | **Sticky 3-stage scroll choreography (`01 SPACE → 02 IDEA → 03 BUSINESS`)** with `role="progressbar"` & synchronized SVG/canvas state | **`ArchitectureFlowStage`** (or `ProjectDetailView` animated pipeline): A lightweight `240vh` sticky scroll-scrubbed 3-stage blueprint diagram (`01 — INGEST & EMBED` → `02 — AGENTIC ORCHESTRATION` → `03 — PRODUCTION TELEMETRY`) with live `01 — 03` progress bar + `ScrollWordReveal` + `ScrollSvgTimeline`. | New section on `/` (between `TechStack` and `WorkSection`, or in `AboutOverview`) + [ProjectDetailView.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectDetailView.tsx) | **P1** |
| **4** | **Cursor-tracking SVG monogram (`#c2-svg` / `#c2n-think-svg`)** | **Pointer-Reactive `SRLogoMark` & Blueprint Reticle**: Extend [SRLogoMark.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/SRLogoMark.tsx) with optional `trackPointer` prop so the accent slash/wedge subtly leans toward the cursor (`±3px` / `±4deg` via rAF), plus a large decorative `folded`/`stencil` mark in `AboutOverview` or `ContactSection`. | [Navbar.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Navbar.tsx), [AboutOverview.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/AboutOverview.tsx) | **P1** |
| **5** | **Scroll-reactive motion & `BACK TO TOP ↑` type scramble** (`data-fx="type"`) | **`VelocityMarquee`** on [TechMarquee.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/TechMarquee.tsx) (scroll speed boosts & flips direction smoothly) + **`PrecisionDecode` `BACK TO TOP ↑`** control in [Footer.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Footer.tsx). | [TechMarquee.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/TechMarquee.tsx), [Footer.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Footer.tsx) | **P1** |
| **6** | **Smooth navigation drawer & section transitions** (`#c2n-navigation-index` + crisp micro-interactions) | **Smooth CSS Grid Accordions (`0fr -> 1fr`)**, **Measured Sliding Filter Pills**, **Floating Preview Index** (optional compact/list view on `/projects`), and **Progressive View Transitions** / blueprint `loading.tsx`. | [WorkSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/WorkSection.tsx), [CareerSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/CareerSection.tsx), [ContactSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/contact/components/ContactSection.tsx), [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx) | **P0–P2** |

---

## 3. Concrete Adaptation Blueprint (How to Implement Cleanly)

All shared primitives belong in `src/components/ui/motion/` (`AGENTS.md`), domain logic stays in `src/features/*`, and every animation must adhere to:
- **GPU-composited properties only** (`transform`, `opacity`, `clip-path`, `grid-template-rows`) — avoid `width`/`height`/`top`/`left` frame animations where `transform` or `0fr -> 1fr` works.
- **Strict `prefers-reduced-motion: reduce` support** — instant static state with zero lingering loops.
- **Fine-pointer guards** (`@media (hover: hover) and (pointer: fine)` / `e.pointerType !== "touch"`) — never trap touch devices in hover lenses or cursor followers.
- **Zero new npm dependencies** — build with React 19, CSS/View Transitions, and existing GSAP `ScrollTrigger` where scroll pinning/scrubbing is needed.

### Phase 1 — Wire Existing Unused Primitives & Fix Abrupt State Changes (Quick Wins)

1. **Mount `ProjectComparisonScrubber` inside `ProjectDetailView.tsx`**
   - **File:** [ProjectDetailView.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectDetailView.tsx)
   - **How:** Import `ProjectComparisonScrubber` right below the `Overview` section (or conditionally between `Overview` and `Execution Pipeline`), wrapped in `ClipPathFrameUnveil` / `ScrollReveal`. This immediately brings interactive `Before / After` dragging to `/projects/orbito`, `/projects/ai-learning-platform`, `/projects/reviewsage-ai`, and all other slugs using code that already exists.
2. **Wire `OdometerCounter` to Key Metrics**
   - **File:** [OdometerCounter.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/OdometerCounter.tsx)
   - **Where:**
     - [page.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/app/page.tsx) mobile impact grid (`3`, `60`, `100`).
     - [TechStack.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/TechStack.tsx) desktop bottom metrics bar (`3+ Years`).
     - [AboutOverview.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/AboutOverview.tsx) resume stats row (`3+ YOE`, `98%`, `85%+`).
   - **Adjustment:** Update `OdometerCounter` to honor `prefers-reduced-motion: reduce` at mount (`useState` / CSS `motion-reduce:transition-none`) and render numeric SSR initial state cleanly.
3. **Replace Abrupt Conditional Accordion Mounts with `GridAccordion` (`0fr -> 1fr`)**
   - **New Primitive:** `src/components/ui/motion/GridAccordion.tsx` (promoted from `GridAccordionItem` in `dev/portfolio_ui_motion_kit.tsx`).
   - **How:** Use CSS `grid-template-rows: open ? '1fr' : '0fr'` + inner `overflow-hidden` + `opacity` transition (`260ms cubic-bezier(0.22, 1, 0.36, 1)`) in:
     - [WorkSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/WorkSection.tsx) mobile project rows (`expandedMobileSlug`)
     - [CareerSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/CareerSection.tsx) mobile `View impact` breakdown (`expandedMobile`)
     - [ContactSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/contact/components/ContactSection.tsx) mobile `Send a Quick Message` composer (`draftOpenMobile`)
4. **Wire `CopyCommandPill` & `SiblingDim` Across Secondary Pages**
   - Use `CopyCommandPill` in [ProjectDetailView.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectDetailView.tsx) for `oryn-ui` (`npm i oryn-ui` when `project.npm_link` exists) and in [ContactSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/contact/components/ContactSection.tsx) for one-click email copy.
   - Wrap [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx) grid and [AboutOverview.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/AboutOverview.tsx) skill cards in `SiblingDimContainer` / `SiblingDimItem` (`dimOpacity={0.58}`).

---

### Phase 2 — Signature RI.Studio Adaptations (Visual Polish & Tactile Feel)

1. **`BlueprintCursorLens` (`src/components/ui/motion/BlueprintCursorLens.tsx`)**
   - **Inspiration:** RI.Studio's `.ri-lens` circular cursor badge on `.c2n-work` project cards.
   - **Implementation:**
     - Container tracks pointer (`onPointerEnter`, `onPointerMove`, `onPointerLeave`) only when `e.pointerType !== "touch"`.
     - Single damped `requestAnimationFrame` loop (`x += (tx - x) * 0.18`) moves a fixed/absolute `88×88px` circular badge via `translate3d(x, y, 0) scale(visible ? 1 : 0.6)` inside the card bounds (`overflow-hidden`) or a portal.
     - Styled to match Blueprint Systematic: crisp `border-theme-accent/60`, translucent obsidian/cobalt surface (`backdrop-blur-md`) or subtle `mix-blend-difference` text (`CASE STUDY ↗` / `INSPECT ↗`).
     - Integrate into desktop cards in [WorkSection.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/WorkSection.tsx) (front face only; disabled when card is flipped to specs) and [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx) cover images.
2. **Accent Block Curtain & Masked Line Reveals (`BlueprintCurtainReveal` + `MaskedLineReveal`)**
   - **Inspiration:** RI.Studio's cobalt wipe block (`data-fx="media" data-variant="block"`) and crisp masked line rises (`data-fx="rise"`).
   - **Implementation:**
     - Upgrade [ScrollReveal.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/ScrollReveal.tsx) with an optional `variant?: "fade" | "curtain" | "clip-unveil"` prop (preserving `"fade"` as default so existing call sites don't break).
     - In `"curtain"` mode, an absolute overlay bar (`bg-theme-accent`) translates or expands across `clip-path: inset(0 0 0 0)` → `inset(0 0 0 100%)` over `520ms cubic-bezier(0.76, 0, 0.24, 1)` while revealing the underlying image/content with a subtle `scale(1.06 -> 1)` settle.
     - Promote `MaskedLineReveal` from `dev/portfolio_ui_motion_kit.tsx` into `src/components/ui/motion/MaskedLineReveal.tsx` for section `<h2>` headlines and the mobile Hero `<h1>`.
3. **Scroll-Velocity-Coupled `TechMarquee`**
   - **Inspiration:** RI.Studio's scroll-reactive speed modulation; adapted directly from `VelocityMarquee` in `dev/portfolio_ui_motion_kit_vol_2.tsx`.
   - **Implementation:**
     - Replace pure static CSS infinite animation in [TechMarquee.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/TechMarquee.tsx) with an `IntersectionObserver`-gated `rAF` loop (only runs while marquee is in viewport!) that reads `window.scrollY` delta, decays smoothly (`Math.exp(-dt * 7)`), adjusts Track 1 / Track 2 speed & direction gently, pauses on hover, and falls back to static wrap/layout under `prefers-reduced-motion`.
4. **Pointer-Reactive `SRLogoMark` & Footer Scramble CTA**
   - **Inspiration:** RI.Studio's mouse-tracking `RI` eyes (`#c2-svg`) and `data-fx="type"` `BACK TO TOP ↑`.
   - **Implementation:**
     - Add an optional `trackPointer?: boolean` prop (or small hook `usePointerVector` in `src/hooks/`) to [SRLogoMark.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/SRLogoMark.tsx) so the accent diagonal polygon in `monolith` / `slash` subtly shifts within `±3px` toward the pointer on desktop.
     - Update [Footer.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Footer.tsx) to include a `Back to top ↑` button using `PrecisionDecode` (`triggerOnHover`, `triggerOnMount={false}`) paired with `window.scrollTo({ top: 0, behavior: "smooth" })`.

---

### Phase 3 — Scroll Narrative, Filtering Polish & Case-Study Motion

1. **Animated Execution Pipeline Spine in `ProjectDetailView.tsx`**
   - **Inspiration:** RI.Studio Section 04 scroll-progress storytelling + `ScrollSvgTimeline` from `dev/portfolio_ui_motion_kit_vol_2.tsx`.
   - **Implementation:**
     - In [ProjectDetailView.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectDetailView.tsx), render a left vertical SVG rail alongside `project.pipeline` steps whose `strokeDashoffset` draws from `0% -> 100%` as the section scrolls through the viewport, lighting up each step index (`01`, `02`, `03`...) as it passes threshold.
     - Wrap `ProjectDetailView` hero cover in `InsetScaleReveal` / `clip-unveil` and stagger `Overview`, `Architecture`, and `Key Results` with `ScrollReveal`.
2. **Optional Sticky 3-Stage Blueprint Narrative (`From Prompt → System → Scale`)**
   - **Inspiration:** RI.Studio's `#c2-motion` (`01 SPACE → 02 IDEA → 03 BUSINESS`) without 3D `.glb` overhead.
   - **Implementation:**
     - Create `src/features/home/components/EngineeringStagesSection.tsx` using a `min-h-[220vh]` desktop sticky runway (`sticky top-20`) + `ScrollTrigger` (or passive `rAF` scroll progress) that transitions an interactive SVG system-architecture schematic across 3 steps:
       - `01 — INGEST & INDEX` (Documents → Chunks → `pgvector` HNSW)
       - `02 — AGENTIC EXECUTION` (AWS Bedrock → Zod Tool Graph → Streaming SSE)
       - `03 — PRODUCTION TELEMETRY` (`<120ms` Jitter · `98%` Action Success · `0` CLS)
     - Include a `role="progressbar"` + `01 — 03` telemetry indicator matching the Blueprint aesthetic, collapsing cleanly into a 3-step stacked list on mobile (`< md`) so mobile scroll stays snappy.
3. **Measured Sliding Tabs & Shared-Axis Transitions**
   - **Inspiration:** `MeasuredSegmentedTabs` & `SharedAxisTabs` from `dev/`.
   - **Where:**
     - [ProjectsCatalog.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/projects/components/ProjectsCatalog.tsx): Add a measured sliding accent pill behind category filter tabs (`All Projects`, `Applied AI`, `Agentic AI`, `Full Stack`, `Mobile`, `Design Systems`) and subtle staggered entrance on filtered cards.
     - [TechStack.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/about/components/TechStack.tsx): Upgrade mobile 4-tab underline to a sliding accent hairline + directional horizontal entry (`axisInLeft` / `axisInRight`).
4. **Blueprint HUD Scroll Progress + Branded `loading.tsx` + `MorphingStatusPill`**
   - Add a `1.5px` top hairline scroll progress indicator inside [Navbar.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/layout/Navbar.tsx) (`transform: scaleX(...)`, `transform-origin: left`).
   - Replace the generic blur spinner in [loading.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/app/loading.tsx) with an instant Blueprint hairline pulse (`SRLogoMark` `monolith` + thin progress bar).
   - Optionally add a `MorphingStatusPill` in `Hero` or `ContactSection` (`Available for Roles & Projects` pill morphing smoothly on click into quick availability + direct actions).

---

## 4. Consolidation & Cleanup Recommendations

1. **Deduplicate Overlapping UI Primitives:**
   - Choose one spotlight card primitive: keep [SpotlightCard.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/SpotlightCard.tsx) (which uses theme CSS variables `--color-accent-glow` and `requestAnimationFrame`) and merge the `1px` border-mask technique from [HairlineSpotlightCard.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/HairlineSpotlightCard.tsx) into it, then remove the unused duplicate.
   - Standardize counters on [OdometerCounter.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/motion/OdometerCounter.tsx) and deprecate/remove unused [AnimatedCounter.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/ui/AnimatedCounter.tsx) (or keep only one).
2. **Decide on `framer-motion` Bundle Footprint:**
   - Currently `framer-motion` (`^13.2.0`) is only mounted in [DevTerminalModal.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/features/playground/components/DevTerminalModal.tsx) (and unused [CurtainLoader.tsx](file:///Users/saswatranjan/saswat-workspace/projects/portfolio/src/components/loaders/CurtainLoader.tsx)).
   - Either leverage `framer-motion` purposefully for shared layout/filter transitions (`ProjectsCatalog` `layoutId` pills + `AnimatePresence` cards), OR replace the `DevTerminalModal` fade/scale with pure CSS/WAAPI and remove `framer-motion` + unused `src/components/loaders/*` to trim client bundle weight.
3. **Architecture Guardrails (`AGENTS.md`):**
   - Put reusable animation primitives (`BlueprintCursorLens`, `GridAccordion`, `MaskedLineReveal`, `ScrollSvgTimeline`, `VelocityMarquee`, `MeasuredSegmentedTabs`) under `src/components/ui/motion/` and re-export from `src/components/ui/motion/index.ts`.
   - Keep feature-specific compositions (`EngineeringStagesSection`, `ProjectComparisonScrubber`, `WorkSection`) in `src/features/*`.
   - Keep `src/app/*` routes thin Server Components importing feature views.

---

## 5. Verification Checklist After Implementing Each Phase

- [ ] `npm run lint` passes with zero warnings/errors.
- [ ] `npm run build` compiles cleanly with zero TypeScript or Next.js build errors.
- [ ] Desktop (`1440×900`) and Mobile (`390×844`) verified in browser: zero horizontal overflow (`scrollWidth === innerWidth`), no stuck pinned `ScrollTrigger` spacing on resize, and touch devices never trap hover lenses.
- [ ] `prefers-reduced-motion: reduce` verified: marquees, cursor lenses, odometer drums, curtain wipes, and canvas loops settle cleanly without motion sickness triggers.
- [ ] Core Web Vitals remain clean (`0.00` CLS, no blocking preloaders delaying LCP).
