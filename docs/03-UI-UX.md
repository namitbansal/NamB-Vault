# UI / UX Design System

## Inspiration

Apple · Linear · Notion · Raycast · 1Password — calm, minimal, premium. No cluttered dashboards, heavy gradients, or flashy motion.

## Tokens

- Spacing: 8px grid
- Radius: 12px
- Motion: ~200ms ease
- Font: Inter (system fallback)
- Icons: Lucide (inline SVG sprites / lucide CDN or self-hosted paths)

## Themes

CSS variables for light and dark. Respect `data-theme` on `:root` and system preference as default until user overrides.

## Layout

- Welcome / Unlock / Create: centered single composition
- App shell: sidebar (collections) + main list + detail panel (collapse on mobile)
- Dashboard: search, quick actions, recent, favorites, status chips

## Copy tone

Friendly and reassuring. Prefer “We couldn't unlock your Digital Memory” over “Authentication failed.”
