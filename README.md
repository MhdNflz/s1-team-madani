# s1-team-madani · Section 1 · Group 09

Live: [https://s1-team-madani.web.app](https://s1-team-madani.web.app)

| Matric | Role | Shop | Feature | Branch | Folder |
|---|---|---|---|---|---|
| 2415143 | Setup lead | Republic of Ayam Gepuk | Favourites | feature-favourites | src/features/favourites |
| 2415493 | Member | Ian Bistro | Filter | feature-filter | src/features/filter |
| 2411467 | Member | Nyetz | Order note | feature-notes | src/features/notes |
| 2412093 | Member | Warung Farish | Ratings & Reviews | feature-ratings | src/features/ratings |
| 2413257 | Member | John Eats | Group orders | feature-group-orders | src/features/group-orders |

## Offline behaviour (v1.1)

| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead |
| Page URLs (/shop/:id, /orders) | navigateFallback | index.html | Setup lead |
| /__/auth/ (Google sign-in) | Denylist | Network only | Setup lead |
| Menu photos | menu-images | CacheFirst | Setup lead |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead |
| Order note presets | order-notes-data | StaleWhileRevalidate | 2411467 |
| Orders & cart notes screen | Firestore cache | Saved copy, orders & notes queued | 2411467 |
<!-- Each member adds 2 rows: their route, and their screen. -->
