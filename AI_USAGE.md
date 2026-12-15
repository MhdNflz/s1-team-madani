## 2415493 - category filter

- **AI Tool Used:** ChatGPT
- **What I Asked:** guide and explain step by step to me how to implement a category filter for the vendor menu in my application
- **What AI Suggested:** create a reusable CategoryFilter component, manage the selected category using React useState and filter menu items based on their category
- **What I Changed:** created 'src/features/category-filter/CategoryFilter.jsx', updated 'VendorPage.jsx' to display and manage the category filter and added CSS styling in 'src/index.css'.
- **My Contribution:** integrated the component into the existing vendor page and tested the category filtering functionality

## 2415143 - favourites
- **AI Tool Used:** Gemini
- **What I Asked:** check if there any error or fix needed for feature favourites
- **What AI Suggested:** there are 4 functional bugs (including runtime crashes) and 2 minor UI/cleanup issues
- **What I Changed:** add favourite state and toggleFav(function) in CartProvider and include in value, import useCart and read favourite and toggleFav inside MenuItemCard, add NavLink to Favourites page in Header.jsx
- **My Contribution:** integrated the favourite feature into existing menu item card and tested the add to favourite functionality

## 2412093 - ratings and reviews
- **AI Tool Used:** Antigravity (Gemini)
- **What I Asked:** implement the Ratings and Reviews feature (screen, Firestore CRUD + real-time listener, security rules, and offline cache fallback) plus Warung Farish shop data
- **What AI Suggested:** create a modular feature folder `src/features/ratings/` with `useReviews.js` (`onSnapshot` + `localStorage` cache fallback), `RatingStars.jsx`, `ReviewForm.jsx`, `ReviewList.jsx`, `VendorReviews.jsx`, and `ReviewsPage.jsx`, and lock down `/reviews/{reviewId}` in `firestore.rules`
- **What I Changed:** added `2412093-warung-farish` to `public/api/vendors.json` and `README.md` on `shop-2412093`, built `src/features/ratings/*`, integrated into `VendorPage.jsx`, `App.jsx`, `Header.jsx`, `src/index.css`, and added the `reviews` rule block to `firestore.rules`
- **My Contribution:** reviewed the generated components and Firestore rules, verified `oxlint` and `vite build`, and prepared PRs for teammate review