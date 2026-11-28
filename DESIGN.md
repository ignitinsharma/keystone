# Keystone UI

Use semantic utilities throughout the manager workspace, including dialogs, menus, toasts, and tables; the public site shares the palette and fonts and may use large photos and landing-page scroll motion.

## Color roles

| Role | Value | Utility role |
| --- | --- | --- |
| Canvas | `#FBF7F2` | `background` |
| Surface | `#FFFFFF` | `card`, `popover`, `sidebar` |
| Ink / primary text | `#1F1A17` | `foreground`, `primary-foreground` |
| Muted / secondary text | `#6B6259` | `muted-foreground` |
| Line / borders | `#E9E1D8` | `border` |
| Accent / coral | `#FF5A4F` | `primary` |
| Accent hover | `#EB5147` | `primary-hover` |
| Accent soft | `#FFE9E6` | `accent` |
| Success | `#2F9E6B` | `success` |
| Warning | `#BC791F` | `warning` |
| Danger | `#D64545` | `destructive` |
| Disabled text | `#756B61` | `disabled-foreground` |
| Focus ring | `#6B6259` | `ring` |

## Status and controls

- Pair status color with a label: Paid, Pending, Overdue, Open, In progress, Done. Use ink over success at 15%, warning at 20%, and danger at 15% for badges or 10% for inline errors.
- Use a 1px `input` border (muted) on inputs and switch tracks; use a 2px `ring` outline with 4px offset on keyboard focus. Use `disabled-foreground` for disabled text.
- Use ink on coral buttons and the `input` boundary on outlined controls; use outline or ghost for secondary actions. Secondary filled hover blends line with 5% ink. Use an ink-at-10% `overlay` for modal backdrops.

## Type

Load Fraunces and Inter via `next/font/google`. Use Fraunces only for public display, H1, and H2; use Inter everywhere else.

| Role | Size / line height / weight |
| --- | --- |
| Display | `clamp(48px, 8vw, 80px)` / 1.02 / 400 |
| H1 | Public: `clamp(36px, 5vw, 48px)` / 1.10 / 400; manager: 24px / 32px / 600 |
| H2 | Public: `clamp(28px, 4vw, 36px)` / 1.15 / 400; manager: 20px / 28px / 600 |
| H3 | 16px / 24px / 600 |
| Body | 16px / 24px / 400 |
| Small | 14px / 20px / 400 |
| Caption | 12px / 16px / 500; eyebrows: 600, uppercase, 0.14em tracking |

## Shape and motion

- Use 20px cards (`rounded-xl`), 12px buttons and inputs (`rounded-lg`), and 9999px chips (`rounded-full`).
- Use `shadow-keystone`: ink at 4% (0 1px 2px) + 6% (0 8px 24px). For interactive card hover use `shadow-keystone-hover`: ink at 6% (0 2px 4px) + 8% (0 12px 32px).
- Animate only transform and opacity with `cubic-bezier(0.22, 1, 0.36, 1)`: UI 200–300ms, scroll reveals 600–900ms, stagger 60–80ms.
- With `prefers-reduced-motion: reduce`, disable animation, transitions, and smooth scrolling. Limit scroll-linked motion to the public landing page; never use it in manager tables or forms.

## Layout

- Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px. Use the 8px spacing grid for layout.
- Public: 1200px outer max width, 24px side gutters (32px at `lg`), 96px vertical section padding (128px at `lg`), left-aligned copy.
- Manager: 248px sidebar at `lg`, Sheet below `lg`; center a 1280px max-width content area with 16px padding (32px at `sm`). Use 52px table rows.
- Keep the manager shell visible while loading; use an 128×32px top-bar skeleton and 192×32px plus 96px-tall main-content skeletons.

## Components

- **Property card:** 4:3 photo via `next/image` with descriptive alt text, then location, title, and price; 24px body padding.
- **Stat card:** Surface and line border, 16px padding, small muted label, and 24px/32px semibold value with tabular numerals.
- **Data table:** Surface, 52px rows and line dividers; right-align currency with tabular numerals; provide empty, skeleton, and error states.
- **Status badge:** Pill, 12px/16px medium text, ink foreground on a status tint, visible status label.
- **Kanban card:** Surface and line border, 20px radius, 16px padding; order content as title, status badge, then metadata.
- **Form field:** Visible label above the 12px-radius control; helper or error below, linked with `aria-describedby`.
- **Toast:** Surface, line border, 12px radius, soft shadow; apply status colors to icons and include a text label.

## Public discovery

- **Pinned hero:** 200vh scroll container, sticky 100vh inner, photo inset 24px scaling to full bleed, headline translateY 0 to −48px and opacity 1 to 0 over the first 60% of scroll; transform and opacity only; reduced motion uses an unpinned full-bleed hero.
- **Count-up:** Run once at 60% visibility for 1200ms; use tabular numerals and show the final value immediately with reduced motion.
- **Filter bar:** Sticky under the public header; 64px tall at 768px and above, with a Sheet below 768px; debounce text input 300ms.
- **Gallery:** At 768px and above use 1 large + 4 small tiles with 20px outer corners; below 768px use a scroll-snap carousel with a position count.
- **Inquiry:** 360px sticky card at top 96px at 1024px and above; below 1024px use a fixed 72px bottom bar opening a Sheet.
- **Currency:** Format INR with `Intl.NumberFormat('en-IN')`, zero decimals, then append `/mo` for monthly rent (`₹32,000/mo`).
- **Public navigation:** 64px header at 768px and above; below 768px use 2 rows totaling 104px so the filter bar clears the header.
- **Search pill:** Stack labeled native selects and the submit button below 640px; at 640px use one 64px row; keep keyboard focus visible.
- **Discovery cards:** Featured rail uses 288px snap cards, 320px at 640px, with 24px gaps; city tiles use 4:3 crops and scale the photo to 1.03 on hover over 250ms.
- **Landing typography and CTA:** Use 48px/48px numerals for steps and totals; set the owner CTA on coral with ink text and 48px vertical padding.

## Manager workspace

- **Page header:** 24px/32px Inter semibold title, 14px muted description and right-aligned actions that wrap below the title on narrow screens.
- **Data table:** 52px rows, sticky surface header, canvas hover, 1px line dividers, right-aligned tabular numbers and a scroll container up to 480px high.
- **KPI:** Surface with a line border and 16px padding; muted 14px label, 24px/32px tabular value and 12px supporting text.
- **Chart:** 256px-high bar chart, coral for revenue and muted axis text; no gridlines; provide a text summary and monthly values to screen readers.
- **Form field:** Label above the 12px-radius control and danger-tinted error below, paired with text and connected by `aria-describedby`.
- **Upload:** Dashed 1px input border, 24px padding, click or drop JPEG/PNG/WebP; show each filename and its upload state, at most 8 photos.
- **Badges:** Property Draft and Fully occupied use line, Available success/15%, Partially occupied warning/20%; inquiry New accent soft, Contacted warning/20%, Closed line; always use ink and a text label.
- **Manager dialogs and Sheets:** Use the surface, line border, 20px radius for dialogs, and a scrollable body; destructive confirmations name the item and the records affected.
- **Kanban board:** Three columns on desktop, horizontal snap scrolling on mobile; show headings with counts and cards with title, property/unit, priority label, and age; animate no card properties except drag transform.
- **Tabs:** Use wrapping URL links with a visible selected state and counts when filtering by status.
- **Dates:** Format as en-IN, day abbreviated-month year (28 Nov 2026).
- **Summary stat strip:** Use a responsive row of KPI cards with tabular values and supporting counts.
- **Destructive confirmation:** Use the manager Dialog with a named target, consequences, Cancel, and a labeled destructive action.
- **Mobile controls:** Keep touch targets at least 44px, stack form fields on narrow screens, and keep dialogs and Sheets scrollable inside the viewport.
- **Mobile tables:** Scroll inside the table region, keep the first column readable, and leave the page itself free of horizontal scrolling.
- **Accessibility:** Place a keyboard-visible skip link before navigation, use one page H1, and announce optimistic changes and action errors in a live region.
- **Contrast:** Body text meets 4.5:1; large text, control outlines and focus indicators meet 3:1. Use an ink scrim behind hero text; subtle decorative dividers do not define an interactive boundary.
- **Recovery:** Use a short plain-language error, a Try again button, and clear navigation links on not-found pages.
- **Social preview:** Use the Keystone mark and name on canvas, with ink text and a coral accent.
- **Demo indicator:** Use a small, text-labeled accent badge in the manager top bar.

## Don't

- No gradients (including purple or blue) except photo overlays; no glassmorphism or emoji icons. Use Lucide icons.
- No second accent, unlisted colors, or hardcoded hex or arbitrary pixel values in components.
- No lorem ipsum, borrowed brand assets, or generic hero copy; use original or licensed photos and specific copy.
