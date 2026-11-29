# Keystone UI

Use neutral surfaces, thin borders, and restrained coral. Use semantic tokens from `src/app/globals.css`; no raw colors or arbitrary pixel values elsewhere in `src`.

## Color and contrast

- Canvas is warm neutral; surface is white; darker canvas marks the active sidebar item. Ink is primary text and muted ink is secondary text. Use the line token for decorative dividers and the control border token for interactive boundaries.
- Keep the bright coral for the logo and small non-text indicators. Use accent-strong for primary buttons and link hover; no coral backgrounds on navigation, tabs, badges or sections, except the landing owner CTA.
- Normal text and all badge tones must meet 4.5:1. Control borders and focus indicators must meet 3:1 on surface and canvas. Keep disabled labels legible. Use an ink scrim behind text on photography.

## Shape and type

- `rounded-sm`: 8px for badges, chips and menu items. `rounded-md`: 12px for buttons, fields, dropdowns and navigation items. `rounded-lg`: 15px for cards, panels, table containers, photos, dialogs, sheets, gallery corners and the hero search and frame. No larger radii; only avatars are circular.
- No resting shadows. The floating shadow token is reserved for menus, popovers, dialogs, sheets and toasts. Sticky cards use a line border.
- Use Fraunces for public display, H1 and H2, and Inter elsewhere. Use only weights 400, 500 and 600. Body 16px, small 14px, caption 12px. Manager H1 is 24px/32px, H2 20px/28px. Use tabular numerals for counts and currency.

## Controls and focus

- Control heights: manager small 32px, default 40px, public and hero 48px. Match all control heights within a row and align vertically. Horizontal padding: 14px small, 16px default, 20px large. Button labels use 14px/500, or 16px/500 for large.
- Use a 1px control border. On field focus, use ink with a 1px inset stroke in addition to the border. No offset or outside ring. Buttons, links, tabs and menu items use a 2px ink outline with 2px offset on `:focus-visible` only. No mouse-click ring or glow.
- Primary: accent-strong, white text, darker hover, no border or shadow. Secondary: surface, control border and ink. Ghost: ink with no fill or border. Secondary and ghost hover on canvas. Destructive: outlined on surface, with danger text in menus; solid danger only for the final confirmation action.
- Field labels sit above controls in 14px/500 with 6px spacing; hints and danger error text are linked with `aria-describedby`. Focus decoration must not overlap labels. SearchField supplies a leading icon. FilterBar aligns controls and wraps on narrow screens.
- Select text reserves 40px on the right and truncates before the muted 16px chevron, which sits 12px from the right edge and ignores pointer events. Autofilled inputs use the surface token. Use native Button for actions and LinkButton for navigation. Use shared Select, Input, Textarea, Field, FilterBar, Tabs, Badge, StatusBadge, Chip and Card styling rather than recreating it in screens.

## Navigation and surfaces

- Tabs and URL filters: 44px high, 24px gaps, inactive muted, hover ink, active ink/500 with 2px ink underline. No radius or fill; show counts as muted text after the label.
- Sidebar: 40px items, canvas hover, darker canvas/ink/600 for the active item, 12px radius and `aria-current`.
- Chips: 8px radius, 1px border; selected chips use ink border and canvas fill. Status badges always include a visible text label in dark ink on a tint. Demo data uses a neutral line border and muted text.
- Cards and panels: surface, 1px line and 15px radius. Public property cards use a 4:3 photo at 15px with no outer card border, and location, title and price underneath. Use `next/image` and descriptive alt text. Empty property photos use a neutral 4:3 placeholder with “Photos coming soon.”
- Tables: 52px rows, sticky surface header, canvas row hover and line dividers. Sticky first cells inherit the row fill and leave enough room beside thumbnails for property names to wrap at word boundaries. Actions use a fixed-width right-aligned cell with Edit and More. Right-align currency; contain horizontal scrolling. Keep empty, skeleton and error states. Skeletons match final shapes.
- Dialogs and sheets have scrollable content; destructive confirmations name the target and consequences. Toasts include text, even when they show a status icon.

## Layout and motion

- Use the 8px layout grid and standard responsive breakpoints. Public max width 1200px with 24px gutters (32px at large widths); header 64px desktop and 104px mobile. Manager content max width 1280px with 16/32px padding and a 248px sidebar or mobile Sheet.
- From `md` up, place the manager login photo to the left of the sign-in card. Below `md`, put the card above the photo. Keep toast announcements outside the grid.
- Use a thin native scrollbar for the Featured homes rail and keep horizontal scroll snap and keyboard access.
- Use a dedicated local apartment exterior image for the landing hero. Keep the building recognizable in the mobile crop and retain the ink scrim behind the headline.
- Keep the pinned landing hero and scroll effects using transforms and opacity only. Respect reduced motion throughout, including drag overlays, scroll reveals and count-ups. Keep scroll-linked motion off manager pages.
- List filters apply immediately, text search debounces for 300ms, and pending results dim without shifting. Public discovery includes a mobile filter Sheet. Stack hero controls on narrow screens. Gallery uses one large and four small images on desktop, scroll snap on mobile. Sticky inquiry card becomes a fixed bottom bar with a Sheet on mobile.
- Manager PageHeader actions wrap beneath the title on narrow screens. Use surface KPI and chart containers; use restrained coral for revenue, muted axis labels and a readable data summary.
- Uploads use a dashed control border and show per-file progress. Keep the manager shell visible while loading.
- Kanban: snap-scrolling mobile columns, three on desktop, title and count per column. Whole-card pointer, touch and keyboard drag; interactive children keep their own action. Use a subtle source placeholder and an ink border on the drop target. Keep the Move to fallback.
- Use INR via `Intl.NumberFormat('en-IN')`, no decimals and `/mo` for monthly rent. Dates use day, abbreviated month and year.
- Use a keyboard-visible skip link and a single H1. Announce optimistic changes and errors. Error and not-found views provide a direct recovery action.
- Use licensed photography and Lucide icons. No gradients except photo scrims, decorative effects, or emoji icons.
