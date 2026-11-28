# Keystone design system

## Principles

- Make the public site warm, calm, and premium: cream canvas, coral actions, generous space, and large, natural property photography. Take inspiration from Airbnb’s editorial warmth without copying its logo, assets, or layout.
- Make the manager workspace quieter: smaller Inter type, denser spacing, white surfaces on cream, and minimal motion.
- Make the next action obvious. Use clear labels, visible keyboard focus, and plain language.

## Color

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#FBF7F2` | Page background |
| Surface | `#FFFFFF` | Cards, controls, sidebar |
| Ink | `#1F1A17` | Headlines and body; text on coral |
| Muted | `#6B6259` | Supporting copy |
| Line | `#E9E1D8` | Dividers and subtle boundaries |
| Accent | `#FF5A4F` | Primary actions |
| Accent hover | `#E8443A` | Primary hover |
| Accent soft | `#FFE9E6` | Selected or highlighted surfaces |
| Success | `#2F9E6B` | Confirmed or paid |
| Warning | `#E8A33D` | Pending or needs attention |
| Danger | `#D64545` | Errors and destructive actions |

Use CSS semantic roles instead of hardcoded colors. Use ink on filled coral actions; white text does not meet normal-text contrast there. Status colors supplement text labels, never replace them.

## Typography scale

Load Fraunces (display headings) and Inter (UI/body) via `next/font/google`.

| Role | Size / line height | Face |
| --- | --- | --- |
| Display | 48–80px / 1.02 | Fraunces |
| Page title | 36–48px / 1.1 | Fraunces |
| Section title | 28–36px / 1.15 | Fraunces |
| Manager title | 24px / 32px | Inter semibold |
| Body | 16px / 24px | Inter |
| UI / table | 14px / 20px | Inter |
| Caption | 12px / 16px | Inter |

## Spacing

Use an 8px base grid: 8, 16, 24, 32, 48, 64, 96, 128. Use 96–128px vertical padding for public sections; use 16–32px for manager content and 8–16px for related controls.

## Radius and shadows

Cards: 20px. Buttons and inputs: 12px. Pills: 9999px. Prefer a line border and a soft two-layer shadow at low opacity. Use neither heavy drop shadows nor gradients, except for readability overlays on photos.

## Components

- **Button:** Coral for the primary action; outline or ghost for secondary actions. Use pills for prominent public CTAs. Reserve destructive styling for irreversible changes.
- **Card:** White surface, 20px corners, a line border, and 24px interior spacing (16px in dense areas). Keep shadows subtle.
- **Property card:** Lead with a large 4:3 photo via `next/image`; follow with a location, listing title, and price. Use useful alt text. Avoid badges over busy photos.
- **Input:** Keep a visible label above each 12px-radius control. Put help and validation below the field and make focus obvious.
- **Badge:** Use short, readable pill labels such as “Rent paid”, “Due soon”, or “Overdue”.
- **Table:** Use a white surface, text headers, subtle row dividers, and right-aligned tabular numerals for currency. Provide empty, skeleton, and error states.
- **Sidebar:** Use a white surface with clear icon-and-label navigation, a soft coral active state, and a mobile Sheet.

## Motion

Animate only transform and opacity. Use ease-out cubic `[0.22, 1, 0.36, 1]`, 200–300ms UI transitions, 600–900ms scroll reveals, and 60–80ms staggering. Respect `prefers-reduced-motion` everywhere: disable smooth scroll, reveals, and other nonessential motion. Keep scroll-linked animation on the public landing page only, never in dashboard tables or forms.

## Layout

Keep public content left-aligned in a shared 1152px container with 24–32px gutters. Use a sticky header and let photos occupy a meaningful share of the layout when available. Use a fixed-width desktop sidebar next to a flexible workspace with a top bar. Below the desktop breakpoint, move navigation to the Sheet and keep the content full-width.

## Do and Don't

- Do use original or appropriately licensed photography, with room for it to breathe. Don’t borrow brand assets.
- Do provide useful empty states and visible focus. Don’t communicate state with color alone.
- Do prioritize one main action per section. Don’t give every link the same visual weight.

## Anti-slop

Use real copy, not lorem ipsum or generic stock hero text. Use readable, left-aligned compositions instead of centering everything. Use Lucide icons instead of emoji. Avoid purple gradients, glassmorphism, and multiple accents; coral is the only accent and status colors are functional.
