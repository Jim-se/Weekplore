# Temporary Christmas theme

Temporary visual changes for the Christmas period. Restore the original colors by reverting the values below.

## Snowfall

- `components/Snowfall.tsx` renders 28 large falling snowflakes on desktop and mobile, on every public page. The admin page stays snow-free through the condition in `App.tsx`.
- Snowflakes are now visible regardless of the visitor's reduced-motion preference, as requested.

## Gold-to-red color map

- The shared Tailwind `brand-gold` color was `#c0934d`. It is now `#d71920` in the Tailwind configuration inside `index.html`. This recolors all `text-brand-gold`, `bg-brand-gold`, `border-brand-gold`, `ring-brand-gold`, focus, hover, and opacity variants throughout the app, including event labels and metadata, form accents, reviews/stars, newsletter sections, booking flows, and private-event highlights.
- The rich-text editor's focus border and outline were `#c0934d`; they are now `#d71920` in `index.html`.
- The rich-text editor's active control text was `#9b6c27`; it is now `#d71920` in `index.html`.
- The Christmas tree star by “Upcoming Events” was `#d5a83b`; it is now `#d71920` in `pages/Events.tsx`.
- Prominent public CTA hover states (See Events, Join Newsletter, Book, and the navigation booking button) use `#d71920`, while their resting background remains the original brown `brand-text` color (`#4a3b2e`).
- Admin warning/pending accents that used Tailwind `amber-*` classes now use the matching `red-*` shade in `pages/Admin.tsx`.
- Reviewer names/initials on the dark testimonial cards use the quote's warm cream text color. Filled testimonial and review-form rating stars intentionally remain gold (`#d5a83b`) per request.

## Restore later

1. In `index.html`, change the Tailwind `brand.gold` value back to `#c0934d`.
2. In `index.html`, change the rich-text editor focus border/outline back to `#c0934d`, and its active control text back to `#9b6c27`.
3. In `pages/Events.tsx`, change the Christmas tree star fill back to `#d5a83b`.
4. Change the explicit `#d71920` hover colors in `pages/Home.tsx`, `components/EventCard.tsx`, and `components/SiteNavbar.tsx` back to `brand-gold` if the original gold hover is desired.
5. In `pages/Admin.tsx`, change the temporary `red-*` status classes back to their original `amber-*` classes.
