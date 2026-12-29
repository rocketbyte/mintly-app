# restore-friendly-design

**Depends on** `raise-production-quality`: this change keeps its foundation and changes how it looks.
Archive that change first: it creates the `insights-experience` and `app-quality` specs that this one modifies.

## Why
`raise-production-quality` fixed how the app works, but its redesign lost what people liked:
- The category donut, the suggestions and the colours of the categories in the budget bar are gone
  from the dashboard. Mintly's note moved to the very end.
- The projected, daily average and fixed figures lost their place on the phone, and the
  explanations that opened from them are gone.
- Home on a phone can only show this month.
- Cards, Analysis and the theme are one tap away on desktop, but hidden inside other screens on
  a phone.
- A month over budget turns most of the screen red. The result is correct, but cold.

## What changes
- `theming-and-layout`: the soft mint look returns, with rules that keep it calm and personal. The
  phone gets every destination of the desktop menu, with Cards in the bottom bar.
- `insights-experience`: the dashboard gets back the donut, Mintly's note, the suggestions, the period
  and the three explained figures. It keeps what the redesign added: safe to spend, coming up and
  what changed.
- `budget-management`: limits are adjusted in place again, with sliders, and saved together.
- `chat-experience`: Mintly greets with questions about the user's own month, and can be asked about
  its note.

## What stays from `raise-production-quality`
Everything that is not looks: the API client, money and dates, filters, forms, error and loading
states, confirmation before saving, accessibility, speed, security headers, tokens, primitives,
lint and checks. Do not go back to the old code to restore a look; build it from the current blocks.

## Impacted capabilities
- `theming-and-layout`, `insights-experience` (MODIFIED and ADDED)
- `budget-management`, `chat-experience` (ADDED)
- `app-quality` (MODIFIED): Home shows its figures after one request; the blocks brought back may need one each

## Out of scope
- Any change to the server. Every figure here already comes from the current API.
- Store icons, splash image and the name.
- New features: voice, push notifications, exports, goals.
